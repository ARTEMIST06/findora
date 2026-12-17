// Shared in-memory catalogue cache for every server route that needs
// the full published catalogue (/api/catalog, collection/guide pages,
// sitemap, Pinterest feed).
//
// Why: one full read is ~2,387 products + ~2,387 offers ≈ 4,800
// Firestore document reads, and the free-tier daily quota is 50,000 —
// roughly ten full reads per day, total. Before this module each route
// did its own full read on every edge-cache miss, so a deploy (which
// purges the edge cache) followed by verification crawls of the
// collection/guide pages + sitemap + catalog burned the whole day's
// quota within ~2 hours of the midnight-Pacific reset (2026-12-17:
// reset 13:30 IST, exhausted again by ~15:30 IST, empty shortlists).
//
// Now all routes share one read per warm serverless instance per TTL
// window, concurrent requests dedupe onto a single in-flight read, a
// failed refresh serves the stale copy instead of an error, and after
// a failure (e.g. quota 429) no new full read is attempted for the
// backoff window. Edge Cache-Control headers on each route remain the
// first line of defence; this is the second.
export interface RawDoc {
  id: string;
  data: any;
}

export interface RawCatalog {
  products: RawDoc[];
  offers: RawDoc[];
  stores: RawDoc[];
  at: number;
}

const TTL_MS = 6 * 60 * 60 * 1000; // 6h — catalogue changes are batch imports, not realtime
const FAIL_BACKOFF_MS = 10 * 60 * 1000;

let cache: RawCatalog | null = null;
let inflight: Promise<RawCatalog> | null = null;
let lastFailAt = 0;
let lastError: unknown = null;

export async function loadRawCatalog(
  getFeedDb: () => Promise<any>
): Promise<RawCatalog> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache;
  if (inflight) return inflight;
  if (Date.now() - lastFailAt < FAIL_BACKOFF_MS) {
    if (cache) return cache; // stale beats error
    throw lastError ?? new Error('Catalog unavailable');
  }
  inflight = (async () => {
    const db = await getFeedDb();
    if (!db) throw new Error('Catalog unavailable');
    const { collection, getDocs, query, where } = await import('firebase/firestore');
    const [prodSnap, offerSnap, storeSnap] = await Promise.all([
      getDocs(query(collection(db, 'products'), where('published', '==', true))),
      getDocs(collection(db, 'offers')),
      getDocs(collection(db, 'stores')),
    ]);
    const toRaw = (snap: any): RawDoc[] =>
      snap.docs.map((d: any) => ({ id: d.id, data: d.data() }));
    cache = {
      products: toRaw(prodSnap),
      offers: toRaw(offerSnap),
      stores: toRaw(storeSnap),
      at: Date.now(),
    };
    return cache;
  })()
    .catch((e) => {
      lastFailAt = Date.now();
      lastError = e;
      if (cache) return cache; // stale beats error
      throw e;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
