import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  Product,
  Store,
  PriceOffer,
  Category,
  User,
  AffiliateClick,
  ProductWithPrices,
  UserRole,
  PriceAlert,
  ProductDraft,
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_STORES,
  INITIAL_CATEGORIES,
  INITIAL_PRICE_OFFERS,
  INITIAL_USERS,
  INITIAL_PRICE_HISTORY,
} from '../data/mockData';

const STORAGE_KEYS = {
  PRODUCTS: 'findora_products_v1',
  STORES: 'findora_stores_v1',
  OFFERS: 'findora_offers_v1',
  CATEGORIES: 'findora_categories_v1',
  USERS: 'findora_users_v1',
  CURRENT_USER: 'findora_current_user_v1',
  WISHLIST: 'findora_wishlist_v1',
  COMPARE: 'findora_compare_v1',
  CLICKS: 'findora_clicks_v1',
};

// Event bus for reactivity across components
const EVENT_NAME = 'findora_store_change';
let storeVersion = 0;
function notifyChange() {
  storeVersion++;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}

// Storage helpers
function getFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
  }
}

// Store singleton class
// Firestore rejects any write containing `undefined` values. The admin
// edit modal spreads ProductWithPrices objects, which carry derived fields
// (lowestPrice / highestPrice / maxDiscountPercent / bestStore / offers) —
// maxDiscountPercent is explicitly `undefined` when a product has no
// discount, lowestPrice/bestStore when it has no in-stock offer. Passing
// those to updateDoc rejected the whole write while the old fire-and-
// forget catch hid the failure, so Admin showed "Published" and the public
// site never changed. Strip them (and any undefined value) before every
// product write. Same bug class as PR #11 (offers).
const DERIVED_PRODUCT_KEYS = new Set([
  'offers',
  'lowestPrice',
  'highestPrice',
  'maxDiscountPercent',
  'bestStore',
]);

function cleanProductWrite<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (DERIVED_PRODUCT_KEYS.has(k)) continue;
    out[k] = v;
  }
  return out as T;
}

class FindoraStore {
  // --- DRAFTS ---
  async getDrafts(): Promise<any[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'productDrafts'), orderBy('updatedAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.error("Error fetching drafts:", e);
      return [];
    }
  }

  async getDraft(draftId: string): Promise<any | null> {
    if (typeof window === 'undefined') return null;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, getDoc } = await import('firebase/firestore');
      const docRef = doc(db, 'productDrafts', draftId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } catch (e) {
      console.error("Error fetching draft:", e);
      return null;
    }
  }

  async saveDraft(draft: any): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'productDrafts', draft.id), draft, { merge: true });
      return true;
    } catch (e) {
      console.error("Error saving draft:", e);
      return false;
    }
  }

  async deleteDraft(draftId: string): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'productDrafts', draftId));
      return true;
    } catch (e) {
      console.error("Error deleting draft:", e);
      return false;
    }
  }

  async duplicateProductToDraft(productId: string): Promise<ProductDraft | null> {
    const orig = this.getProductById(productId);
    if (!orig) return null;

    const primaryOffer = this.offers.find(o => o.productId === productId);
    const now = new Date().toISOString();
    const newDraftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanTitle = orig.name.startsWith('Copy of ') ? orig.name : `Copy of ${orig.name}`;

    const newDraft: ProductDraft = {
      id: newDraftId,
      title: cleanTitle,
      brand: orig.brand || '',
      category: orig.category || '',
      productUrl: primaryOffer?.productUrl || '',
      affiliateUrl: '', // Do NOT blindly copy affiliate link; require verification
      merchantId: primaryOffer?.storeId || 'store-amazon',
      merchantProductId: '', // unique merchant ID cleared
      image: (orig.images && orig.images.length > 0) ? orig.images[0] : '', // safe image reference preserved
      currentPrice: primaryOffer?.price || null,
      mrp: primaryOffer?.originalPrice || null,
      availability: primaryOffer?.availability || 'in_stock',
      badge: orig.badge || '',
      shortPitch: orig.shortDescription || '',
      whyFindora: orig.description || orig.whyFindora || '',
      pros: Array.isArray(orig.pros) ? [...orig.pros] : [],
      cons: Array.isArray(orig.cons) ? [...orig.cons] : [],
      specifications: orig.specifications ? { ...orig.specifications } : {},
      tags: Array.isArray(orig.tags) ? [...orig.tags] : [],
      published: false, // MUST start as unpublished draft
      featured: false,
      addedBy: this.currentUser?.name || 'Admin',
      addedByUserId: this.currentUser?.id || 'admin',
      draftStatus: 'incomplete',
      amazonNeedsVerification: true, // Requires verification before publishing
      duplicatedFromId: orig.id,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await this.saveDraft(newDraft);
    if (saved) {
      notifyChange();
      return newDraft;
    }
    return null;
  }

  async duplicateDraft(draftId: string): Promise<ProductDraft | null> {
    const orig = await this.getDraft(draftId);
    if (!orig) return null;

    const now = new Date().toISOString();
    const newDraftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanTitle = orig.title?.startsWith('Copy of ') ? orig.title : `Copy of ${orig.title || 'Product'}`;

    const newDraft: ProductDraft = {
      ...orig,
      id: newDraftId,
      title: cleanTitle,
      merchantProductId: '', // unique merchant identifier cleared
      affiliateUrl: '', // Do NOT blindly copy affiliate link
      amazonNeedsVerification: true, // Requires verification before publishing
      published: false, // MUST NOT be published
      draftStatus: 'incomplete',
      addedBy: this.currentUser?.name || orig.addedBy || 'Admin',
      addedByUserId: this.currentUser?.id || orig.addedByUserId || 'admin',
      duplicatedFromId: orig.id,
      createdAt: now,
      updatedAt: now,
      publishedAt: undefined,
      publishedBy: undefined,
    };

    const saved = await this.saveDraft(newDraft);
    if (saved) {
      notifyChange();
      return newDraft;
    }
    return null;
  }

  // --- BRANDS ---
  async getBrands(): Promise<any[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'brands'), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.error("Error fetching brands:", e);
      return [];
    }
  }

  async saveBrand(brand: any): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'brands', brand.id), brand, { merge: true });
      return true;
    } catch (e) {
      console.error("Error saving brand:", e);
      return false;
    }
  }

  // --- CATEGORIES ---
  async fetchCategories(): Promise<any[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'categories'), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.error("Error fetching categories:", e);
      return [];
    }
  }

  async saveCategory(category: any): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'categories', category.id), category, { merge: true });
      return true;
    } catch (e) {
      console.error("Error saving category:", e);
      return false;
    }
  }


  async getImportHistory(): Promise<any[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'importHistory'), orderBy('importedAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.error("Error fetching import history:", e);
      return [];
    }
  }

  async addImportHistory(history: any): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'importHistory', history.id), history);
    } catch (e) {
      console.error("Error adding import history:", e);
    }
  }
  private products: Product[] = [];
  private stores: Store[] = [];
  private offers: PriceOffer[] = [];
  private categories: Category[] = [];
  private users: User[] = [];
  private currentUser: User | null = null;
  private authLoading: boolean = true;
  // True once the first live Firestore products snapshot has arrived.
  // Before that, `products` may be a stale localStorage cache — UI that
  // quotes a live count must wait for this (see hasLiveProducts()).
  private productsSynced = false;
  private wishlist: string[] = []; // product IDs
  private compareIds: string[] = []; // max 4 product IDs
  private clicks: AffiliateClick[] = [];
  // Activity buckets are PER ACCOUNT, not per browser: clicks (Store Link
  // Visits on /profile) and the compare list are stored under
  // `findora_clicks_v1_<uid>` / `findora_compare_v1_<uid>` ('guest' when
  // logged out). A fresh account used to inherit the previous browser
  // session's visits and compare picks on its profile — that leak is what
  // this scoping fixes (see switchActivityOwner).
  private activityOwner: string = 'guest';

  private clicksKey(owner: string = this.activityOwner): string {
    return `${STORAGE_KEYS.CLICKS}_${owner}`;
  }

  private compareKey(owner: string = this.activityOwner): string {
    return `${STORAGE_KEYS.COMPARE}_${owner}`;
  }

  private saveClicks(): void {
    saveToStorage(this.clicksKey(), this.clicks);
  }

  private saveCompare(): void {
    saveToStorage(this.compareKey(), this.compareIds);
  }

  private switchActivityOwner(owner: string): void {
    if (owner === this.activityOwner) return;
    this.activityOwner = owner;
    // Lists are persisted to the old bucket on every mutation, so switching
    // is just a load: a fresh account starts empty, never with the previous
    // account's (or guest's) visits and compare picks.
    this.clicks = getFromStorage(this.clicksKey(), []);
    this.compareIds = getFromStorage(this.compareKey(), []);
  }
  private lastClickTimes = new Map<string, { time: number; click: AffiliateClick }>();

  constructor() {
    this.init();
  }

  private firebaseStarted = false;

  // PUBLIC CATALOGUE: loaded from the CDN-cached /api/catalog JSON
  // instead of three full-collection Firestore listeners. The old
  // listeners cost ~2,400 document reads per new visitor, so ~20 new
  // visitors/day exhausted the Spark plan's 50k reads/day quota and
  // the catalogue stopped loading. The API route reads Firestore once
  // per cache window (2h edge cache) no matter how many visitors
  // arrive. This fetch starts immediately at store init — it used to
  // wait for the Firebase SDK chunks (~900KB of JS) to download and
  // parse first, which delayed every product on the page behind code
  // shoppers do not need to see products.
  private async loadCatalogueFromApi() {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error(`catalog ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        this.products = data.products as Product[];
      }
      if (Array.isArray(data.offers)) this.offers = data.offers as PriceOffer[];
      if (Array.isArray(data.stores) && data.stores.length > 0) this.stores = data.stores as Store[];
      // First live catalogue received — the store may have started
      // from a stale localStorage cache; UI must not show cached
      // counts as live until this fires.
      this.productsSynced = true;
      notifyChange();
    } catch (e) {
      // Fallback: one-time Firestore reads (not live listeners) so
      // the site still loads if the API route is down.
      console.warn('Catalog API failed, falling back to Firestore reads:', e);
      try {
        const [{ db }, { collection, getDocs }] = await Promise.all([
          import('../lib/firebase'),
          import('firebase/firestore'),
        ]);
        const [prodSnap, offerSnap, storeSnap] = await Promise.all([
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'offers')),
          getDocs(collection(db, 'stores')),
        ]);
        const published = prodSnap.docs
          .map(d => ({ ...d.data(), id: d.id } as Product))
          .filter(p => (p as any).published === true);
        if (published.length > 0) this.products = published;
        const publishedIds = new Set(published.map(p => p.id));
        this.offers = offerSnap.docs
          .map(d => ({ ...d.data(), id: d.id } as PriceOffer))
          .filter(o => publishedIds.has(o.productId));
        if (!storeSnap.empty) this.stores = storeSnap.docs.map(d => ({ ...d.data(), id: d.id } as Store));
        this.productsSynced = true;
        notifyChange();
      } catch (e2) {
        console.error('Catalog fallback failed:', e2);
      }
    }
  }

  // Firebase (auth + Firestore SDK) is only needed for sign-in state,
  // wishlist sync and admin listeners — not to render the shop. On
  // shopper pages it loads at idle or on first interaction, whichever
  // comes first, so its ~900KB of JS stays off the critical path.
  // Account/admin routes load it immediately.
  private scheduleFirebase() {
    if (typeof window === 'undefined' || this.firebaseStarted) return;
    const path = window.location.pathname;
    const needsAuthNow =
      path.startsWith('/admin') || path === '/login' ||
      path === '/signup' || path === '/profile';
    if (needsAuthNow) {
      this.initFirebase();
      return;
    }
    const start = () => this.initFirebase();
    window.addEventListener('pointerdown', start, { once: true, passive: true });
    window.addEventListener('keydown', start, { once: true });
    const ric = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => void)
      | undefined;
    if (ric) ric(start, { timeout: 1500 });
    else window.setTimeout(start, 1200);
  }

  private initFirebase() {
    if (typeof window === 'undefined' || this.firebaseStarted) return;
    this.firebaseStarted = true;

    // Lazy imports, fetched IN PARALLEL instead of one nested chain:
    // the serial chain made auth resolve seconds later on cold loads,
    // so the navbar showed "Sign In" to logged-in users.
    Promise.all([
      import('../lib/firebase'),
      import('firebase/firestore'),
      import('firebase/auth'),
    ]).then(([{ db, auth }, { collection, onSnapshot, doc, getDoc, setDoc }, { onAuthStateChanged }]) => {

      // ADMIN LIVE LISTENERS: attached only after an admin/editor
      // sign-in (see the auth handler). Admin needs drafts + realtime
      // updates; shoppers never pay for them.
      let adminListenersAttached = false;
      const attachAdminListeners = () => {
        if (adminListenersAttached) return;
        adminListenersAttached = true;

        onSnapshot(collection(db, 'products'), (snapshot) => {
          this.products = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Product));
          this.productsSynced = true;
          notifyChange();
        });

        onSnapshot(collection(db, 'stores'), (snapshot) => {
          if (!snapshot.empty) {
            this.stores = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Store));
          } else {
            // If empty, auto-seed Amazon so they can at least add Amazon offers
            const amazon = INITIAL_STORES.find(s => s.id === 'store-amazon');
            if (amazon) {
              setDoc(doc(db, 'stores', amazon.id), amazon).catch(console.error);
              this.stores = [amazon];
            }
          }
          notifyChange();
        });

        onSnapshot(collection(db, 'offers'), (snapshot) => {
          this.offers = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as PriceOffer));
          notifyChange();
        });
      };

      // Auth state listener
      let unsubscribeWishlist: (() => void) | null = null;
      
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          // Scope this browser's activity history to this account
          // before anything else reads it (see switchActivityOwner).
          this.switchActivityOwner(user.uid);
          const emailLower = (user.email || '').toLowerCase().trim();
          // Operational admin is the Findora account (findorame@gmail.com).
          // The founder's personal Gmail stays bootstrapped, but it is not
          // used for day-to-day affiliate work.
          const isBootstrappedAdmin =
            emailLower === 'findorame@gmail.com' ||
            emailLower === 'aryasingh2366@gmail.com';
          const isBootstrappedEditor = false;
          const targetRole = isBootstrappedAdmin ? 'admin' : (isBootstrappedEditor ? 'editor' : 'shopper');

          const userRef = doc(db, 'users', user.uid);
          try {
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              const existingData = userSnap.data() as User;
              if ((isBootstrappedAdmin || isBootstrappedEditor) && existingData.role !== targetRole) {
                existingData.role = targetRole;
                setDoc(userRef, { role: targetRole, lastLogin: new Date().toISOString() }, { merge: true }).catch(console.error);
              } else {
                setDoc(userRef, { lastLogin: new Date().toISOString() }, { merge: true }).catch(console.error);
              }
              this.currentUser = { ...existingData, id: userSnap.id } as User;
            } else {
              const newUser: User = {
                id: user.uid,
                email: user.email || '',
                name: user.displayName || user.email?.split('@')[0] || 'User',
                role: targetRole,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
              };
              if (user.photoURL) {
                newUser.avatar = user.photoURL;
              }
              await setDoc(userRef, newUser);
              this.currentUser = newUser;
            }

            // Log privileged audit event for Admin / Editor login
            if (targetRole === 'admin' || targetRole === 'editor') {
              import('./audit').then(({ logAuditEvent }) => {
                logAuditEvent({
                  actorUid: user.uid,
                  actorRole: targetRole,
                  actorEmail: user.email || '',
                  action: 'LOGIN',
                  targetType: 'system',
                  targetName: 'Admin/Editor Console Session',
                  details: { provider: user.providerData?.[0]?.providerId || 'email_password' },
                }).catch(() => {});
              }).catch(() => {});
            }
          } catch (userDocErr) {
            console.error("Error reading/writing user doc:", userDocErr);
            // Fallback in memory
            this.currentUser = {
              id: user.uid,
              email: user.email || '',
              name: user.displayName || user.email?.split('@')[0] || 'User',
              role: targetRole,
              createdAt: new Date().toISOString(),
              lastLogin: new Date().toISOString(),
              avatar: user.photoURL || undefined,
            };
          }

          // Admin/editor sessions need the full live catalogue (drafts
          // included) — attach the Firestore listeners for them only.
          // Shoppers stay on the CDN-cached /api/catalog snapshot.
          if (this.currentUser && (this.currentUser.role === 'admin' || this.currentUser.role === 'editor')) {
            attachAdminListeners();
          }
          
          // Wishlist listener
          if (unsubscribeWishlist) unsubscribeWishlist();
          unsubscribeWishlist = onSnapshot(doc(db, 'wishlists', user.uid), (wSnap) => {
            let remoteWishlist: string[] = [];
            if (wSnap.exists()) {
              remoteWishlist = wSnap.data().productIds || [];
            }
            
            // Merge local wishlist if we have one and it hasn't been merged yet
            const localWishlist = getFromStorage(STORAGE_KEYS.WISHLIST, []);
            if (localWishlist.length > 0) {
              const merged = Array.from(new Set([...remoteWishlist, ...localWishlist]));
              this.wishlist = merged;
              setDoc(doc(db, 'wishlists', user.uid), { productIds: merged }, { merge: true }).catch(console.error);
              localStorage.removeItem(STORAGE_KEYS.WISHLIST);
            } else {
              this.wishlist = remoteWishlist;
            }
            notifyChange();
          });
          
        } else {

          this.currentUser = null;
          // Back to the guest activity bucket — the signed-out
          // account's visits/compare stay in its own bucket.
          this.switchActivityOwner('guest');
          // Keep the guest wishlist in localStorage — signing out must
          // not delete a shopper's saved products.
          this.wishlist = getFromStorage(STORAGE_KEYS.WISHLIST, []);
          if (unsubscribeWishlist) {

            unsubscribeWishlist();
            unsubscribeWishlist = null;
          }
        }
        this.authLoading = false;
        notifyChange();
      });
    }).catch(console.error);
  }

  private init() {
    // Keep local categories as they might be static
    this.categories = getFromStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    this.compareIds = getFromStorage(this.compareKey(), []);
    // Guest wishlist: kept in localStorage so shoppers can save products
    // without an account. It is merged into Firestore only on sign-in.
    this.wishlist = getFromStorage(STORAGE_KEYS.WISHLIST, []);
    this.clicks = getFromStorage(this.clicksKey(), []);
    
    // Temporarily load mock data so the UI isn't completely empty before Firebase loads
    this.products = getFromStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    this.stores = getFromStorage(STORAGE_KEYS.STORES, INITIAL_STORES.filter(s => s.id === 'store-amazon'));
    this.offers = getFromStorage(STORAGE_KEYS.OFFERS, INITIAL_PRICE_OFFERS.filter(o => o.storeId === 'store-amazon'));
    
    // Catalogue first (critical path), Firebase deferred (see above).
    this.loadCatalogueFromApi();
    this.scheduleFirebase();
  }

  // --- PRODUCTS ---
  getProducts(onlyPublished = false): Product[] {
    return onlyPublished
      ? this.products.filter((p) => p.published)
      : [...this.products];
  }

  getProductById(id: string): Product | undefined {
    return this.products.find((p) => p.id === id);
  }

  getProductBySlug(slug: string): Product | undefined {
    return this.products.find((p) => p.slug === slug || p.id === slug);
  }getProductWithPrices(
    idOrSlug: string,
    offersByProduct?: Map<string, PriceOffer[]>,
  ): ProductWithPrices | undefined {
    const product = this.getProductBySlug(idOrSlug) || this.getProductById(idOrSlug);
    if (!product) return undefined;
    return this.buildProductWithPrices(product, offersByProduct);
  }

  private buildProductWithPrices(
    product: Product,
    offersByProduct?: Map<string, PriceOffer[]>,
  ): ProductWithPrices {
    const allOffers = offersByProduct
      ? offersByProduct.get(product.id) ?? []
      : this.offers.filter((o) => o.productId === product.id);

    // Filter valid offers. Availability arrives in mixed case from CSV
    // imports ('InStock' vs 'in_stock'), so compare case-insensitively —
    // otherwise an in-stock offer is dropped here, lowestPrice becomes
    // undefined and the card/detail header shows "Unavailable"/"Check
    // Price" even though the offer table shows the price fine.
    const isAvailable = (a?: string) => {
      const n = (a || '').toLowerCase().replace(/[\s_]/g, '');
      return n === 'instock' || n === 'preorder' || n === 'limitedstock';
    };
    const productOffers = allOffers
      .filter((o) => isAvailable(o.availability))
      .filter(o => o.price != null && o.price > 0)
      .sort((a, b) => a.price - b.price);

    const lowestPrice = productOffers.length > 0 ? productOffers[0].price : undefined;
    const highestPrice = productOffers.length > 0 ? productOffers[productOffers.length - 1].price : undefined;
    
    let maxDiscountPercent = 0;
    productOffers.forEach((offer) => {
      if (offer.originalPrice && offer.originalPrice > offer.price) {
        const disc = Math.round(((offer.originalPrice - offer.price) / offer.originalPrice) * 100);
        if (disc > maxDiscountPercent) maxDiscountPercent = disc;
      }
    });

    const bestStore = productOffers.length > 0
      ? this.stores.find((s) => s.id === productOffers[0].storeId)
      : undefined;

    const sortedOffers = [...allOffers].sort((a, b) => {
      const rank = (o: PriceOffer) =>
        isAvailable(o.availability) && o.price != null && o.price > 0 ? 0 : 1;
      return rank(a) - rank(b) || (a.price ?? Infinity) - (b.price ?? Infinity);
    });
    return {
      ...product,
      offers: sortedOffers, // available cheapest first; offers[0] = best offer
      lowestPrice,
      highestPrice,
      maxDiscountPercent: maxDiscountPercent > 0 ? maxDiscountPercent : undefined,
      bestStore,
    };
  }

  /** True once the first live Firestore products snapshot arrived. Use it
   * before quoting a live catalogue count — the pre-sync list can be a stale
   * localStorage cache (e.g. 28 products from before the drafts publish). */
  hasLiveProducts(): boolean {
    return this.productsSynced;
  }

  private fullProductFetches = new Set<string>();

  // The public catalogue is lite (no long-form copy). Detail/compare
  // pages call this to merge the full record for one product.
  async ensureFullProduct(idOrSlug: string): Promise<void> {
    const existing = this.getProductBySlug(idOrSlug) || this.getProductById(idOrSlug);
    if (existing && (existing.whyFindora || existing.shortDescription)) return;
    if (this.fullProductFetches.has(idOrSlug)) return;
    this.fullProductFetches.add(idOrSlug);
    try {
      const res = await fetch(`/api/product/${encodeURIComponent(idOrSlug)}`);
      if (!res.ok) return;
      const data = await res.json();
      const full = data?.product as Product | undefined;
      if (!full?.id) return;
      const idx = this.products.findIndex((p) => p.id === full.id);
      if (idx >= 0) {
        const next = this.products.slice();
        next[idx] = { ...next[idx], ...full };
        this.products = next;
      } else {
        this.products = [full, ...this.products];
      }
      notifyChange();
    } catch {
      // Lite record still renders price/image/buy button; copy is
      // progressive enhancement, never a blocker.
    } finally {
      this.fullProductFetches.delete(idOrSlug);
    }
  }

  private allWithPricesCache: {
    version: number;
    products: Product[];
    offers: PriceOffer[];
    published: ProductWithPrices[] | null;
    all: ProductWithPrices[] | null;
  } | null = null;

  getAllProductsWithPrices(onlyPublished = true): ProductWithPrices[] {
    const cache = this.allWithPricesCache;
    if (
      cache &&
      cache.version === storeVersion &&
      cache.products === this.products &&
      cache.offers === this.offers
    ) {
      const hit = onlyPublished ? cache.published : cache.all;
      // Shallow copy so callers sorting/slicing can never mutate the cache.
      if (hit) return hit.slice();
    } else {
      this.allWithPricesCache = {
        version: storeVersion,
        products: this.products,
        offers: this.offers,
        published: null,
        all: null,
      };
    }
    const offersByProduct = new Map<string, PriceOffer[]>();
    for (const offer of this.offers) {
      const list = offersByProduct.get(offer.productId);
      if (list) list.push(offer);
      else offersByProduct.set(offer.productId, [offer]);
    }
    const result = this.getProducts(onlyPublished).map((p) =>
      this.buildProductWithPrices(p, offersByProduct),
    );
    if (onlyPublished) this.allWithPricesCache!.published = result;
    else this.allWithPricesCache!.all = result;
    return result.slice();
  }

  async addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const now = new Date().toISOString();
    const newProduct: Product = cleanProductWrite({
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    });
    this.products.unshift(newProduct);
    
    if (typeof window !== 'undefined') {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'products', newProduct.id), newProduct);
    }
    saveToStorage(STORAGE_KEYS.PRODUCTS, this.products);
    notifyChange();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    // Clean before writing: undefined values and derived fields would make
    // Firestore reject the whole updateDoc (see cleanProductWrite). The
    // write is awaited now — the old fire-and-forget catch swallowed
    // failures, so Admin showed success while Firestore never changed.
    const cleanUpdates = cleanProductWrite({ ...updates, updatedAt: new Date().toISOString() });
    const updated: Product = {
      ...this.products[idx],
      ...cleanUpdates,
    };
    this.products[idx] = updated;

    if (typeof window !== 'undefined') {
      const { db } = await import('../lib/firebase');
      const { doc, updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(db, 'products', id), cleanUpdates);
    }
    saveToStorage(STORAGE_KEYS.PRODUCTS, this.products);
    notifyChange();
    return updated;
  }

  deleteProduct(id: string): boolean {
    const initialLen = this.products.length;
    this.products = this.products.filter((p) => p.id !== id);
    if (this.products.length !== initialLen) {
      if (typeof window !== 'undefined') {
        import('../lib/firebase').then(({ db }) => {
          import('firebase/firestore').then(({ doc, deleteDoc }) => {
            deleteDoc(doc(db, 'products', id)).catch(console.error);
          });
        });
      }
      // also remove offers
      this.offers = this.offers.filter((o) => o.productId !== id);

      this.wishlist = this.wishlist.filter((pid) => pid !== id);
      this.compareIds = this.compareIds.filter((pid) => pid !== id);
      saveToStorage(STORAGE_KEYS.PRODUCTS, this.products);
      saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
      this.saveCompare();
      if (this.currentUser && typeof window !== 'undefined') {
        import('../lib/firebase').then(({ db }) => {
          import('firebase/firestore').then(({ doc, setDoc }) => {
            setDoc(doc(db, 'wishlists', this.currentUser!.id), {
              productIds: this.wishlist
            }, { merge: true }).catch(console.error);
          });
        });
      }

      notifyChange();
      return true;
    }
    return false;
  }

  duplicateProduct(id: string): Product | undefined {
    const orig = this.getProductById(id);
    if (!orig) return undefined;
    const now = new Date().toISOString();
    const duplicated: Product = {
      ...orig,
      id: `prod-${Date.now()}`,
      name: `${orig.name} (Copy)`,
      slug: `${orig.slug}-copy-${Date.now().toString().slice(-4)}`,
      published: false,
      createdAt: now,
      updatedAt: now,
    };
    this.products.unshift(duplicated);
    // Duplicate its offers as well
    const origOffers = this.offers.filter((o) => o.productId === id);
    origOffers.forEach((off) => {
      this.offers.push({
        ...off,
        id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: duplicated.id,
      });
    });
    saveToStorage(STORAGE_KEYS.PRODUCTS, this.products);
    saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
    notifyChange();
    return duplicated;
  }

  togglePublish(id: string): boolean {
    const product = this.getProductById(id);
    if (!product) return false;
    this.updateProduct(id, { published: !product.published }).catch(console.error);
    return true;
  }

  // --- STORES ---
  getStores(): Store[] {
    return [...this.stores];
  }

  getStoreById(id: string): Store | undefined {
    return this.stores.find((s) => s.id === id);
  }

  addStore(store: Omit<Store, 'id'>): Store {
    const newStore: Store = {
      ...store,
      id: `store-${Date.now()}`,
    };
    this.stores.push(newStore);
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, setDoc }) => {
          setDoc(doc(db, 'stores', newStore.id), newStore).catch(console.error);
        });
      });
    }
    saveToStorage(STORAGE_KEYS.STORES, this.stores);
    notifyChange();
    return newStore;
  }

  updateStore(id: string, updates: Partial<Store>): Store | undefined {
    const idx = this.stores.findIndex((s) => s.id === id);
    if (idx === -1) return undefined;
    this.stores[idx] = { ...this.stores[idx], ...updates };
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, updateDoc }) => {
          updateDoc(doc(db, 'stores', id), updates).catch(console.error);
        });
      });
    }
    saveToStorage(STORAGE_KEYS.STORES, this.stores);
    notifyChange();
    return this.stores[idx];
  }

  toggleStoreActive(id: string): boolean {
    const s = this.getStoreById(id);
    if (!s) return false;
    this.updateStore(id, { isActive: !s.isActive });
    return true;
  }

  // --- PRICE OFFERS ---
  getOffers(): PriceOffer[] {
    return [...this.offers];
  }

  getOffersForProduct(productId: string): PriceOffer[] {
    return this.offers
      .filter((o) => o.productId === productId)
      .sort((a, b) => a.price - b.price);
  }

  async addPriceOffer(offer: Omit<PriceOffer, 'id' | 'lastUpdated'>): Promise<PriceOffer> {
    const newOffer: PriceOffer = {
      ...offer,
      id: `offer-${Date.now()}`,
      lastUpdated: new Date().toISOString(),
    };
    this.offers.push(newOffer);
    if (typeof window !== 'undefined') {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      // Firestore rejects `undefined` field values: offers without an MRP
      // carry originalPrice: undefined, which made setDoc throw and the
      // whole bulk-import row count as failed. Strip undefined keys.
      const firestoreOffer = Object.fromEntries(
        Object.entries(newOffer).filter(([, v]) => v !== undefined)
      );
      await setDoc(doc(db, 'offers', newOffer.id), firestoreOffer);
      
      // Add initial price history
      await this.addPriceHistory({
        id: `ph-${Date.now()}`,
        productId: newOffer.productId,
        offerId: newOffer.id,
        merchantId: newOffer.storeId,
        price: newOffer.price,
        mrp: newOffer.originalPrice || null,
        availability: newOffer.availability,
        source: newOffer.sourceType || 'manual',
        recordedAt: newOffer.lastUpdated,
        createdAt: newOffer.lastUpdated
      });
    }
    saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
    notifyChange();
    return newOffer;
  }

  async updatePriceOffer(id: string, updates: Partial<PriceOffer>): Promise<PriceOffer | undefined> {
    const idx = this.offers.findIndex((o) => o.id === id);
    if (idx === -1) return undefined;
    
    const existingOffer = this.offers[idx];
    const now = new Date().toISOString();
    
    // Check if price or availability actually changed
    const priceChanged = updates.price !== undefined && updates.price !== existingOffer.price;
    const availabilityChanged = updates.availability !== undefined && updates.availability !== existingOffer.availability;
    
    let priceDrop = existingOffer.priceDrop;
    
    if (priceChanged) {
      if (updates.price! < existingOffer.price) {
        const dropAmount = existingOffer.price - updates.price!;
        priceDrop = {
          amount: dropAmount,
          percentage: Math.round((dropAmount / existingOffer.price) * 100),
          previousPrice: existingOffer.price,
          detectedAt: now
        };
      } else {
        // Price went up, clear the price drop
        priceDrop = undefined;
      }
    }

    const updatedOffer: PriceOffer = {
      ...existingOffer,
      ...updates,
      priceDrop,
      lastUpdated: now,
    };
    
    this.offers[idx] = updatedOffer;
    
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, updateDoc, setDoc }) => {
          const updatePayload: any = {
            ...updates,
            lastUpdated: now,
          };
          // Firestore rejects `undefined` field values (e.g. originalPrice
          // when an offer has no MRP) — strip them before updateDoc.
          for (const key of Object.keys(updatePayload)) {
            if (updatePayload[key] === undefined) delete updatePayload[key];
          }
          if (priceChanged) {
             updatePayload.priceDrop = priceDrop || null; // use null for firestore if undefined
          }
          
          
                    updateDoc(doc(db, 'offers', id), updatePayload).catch(console.error);
                    
                    // Check price alerts
                    if (priceChanged && updates.price! < existingOffer.price) {
                      import('firebase/firestore').then(async ({ collection, getDocs, query, where }) => {
                        try {
                          const alertsQuery = query(collection(db, 'priceAlerts'), 
                            where('offerId', '==', id),
                            where('isActive', '==', true)
                          );
                          const alertsSnap = await getDocs(alertsQuery);
                          alertsSnap.forEach(async (alertDoc) => {
                            const alertData = alertDoc.data();
                            if (updates.price! <= alertData.targetPrice) {
                              const { updateDoc, doc } = await import('firebase/firestore');
                              await updateDoc(doc(db, 'priceAlerts', alertDoc.id), {
                                isActive: false,
                                triggeredAt: now,
                                updatedAt: now
                              });
                              // In a real app, send email/push notification here
                              console.log(`Alert triggered for user ${alertData.userId} on offer ${id}!`);
                            }
                          });
                        } catch (e) {
                          console.error("Error processing price alerts:", e);
                        }
                      });
                    }

          
          if (priceChanged || availabilityChanged) {
             const phId = `ph-${Date.now()}`;
             setDoc(doc(db, 'priceHistory', phId), {
                id: phId,
                productId: updatedOffer.productId,
                offerId: updatedOffer.id,
                merchantId: updatedOffer.storeId,
                price: updatedOffer.price,
                mrp: updatedOffer.originalPrice || null,
                availability: updatedOffer.availability,
                source: updatedOffer.sourceType || 'manual',
                recordedAt: now,
                createdAt: now
             }).catch(console.error);
          }
        });
      });
    }
    saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
    notifyChange();
    return updatedOffer;
  }

  deletePriceOffer(id: string): boolean {
    const initialLen = this.offers.length;
    this.offers = this.offers.filter((o) => o.id !== id);
    if (this.offers.length !== initialLen) {
      if (typeof window !== 'undefined') {
        import('../lib/firebase').then(({ db }) => {
          import('firebase/firestore').then(({ doc, deleteDoc }) => {
            deleteDoc(doc(db, 'offers', id)).catch(console.error);
          });
        });
      }
      saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
      notifyChange();
      return true;
    }
    return false;
  }

  deleteOffer(id: string): boolean {
    return this.deletePriceOffer(id);
  }

  setOffer(
    productId: string,
    offerData: {
      storeId: string;
      price: number;
      originalPrice?: number;
      affiliateUrl?: string;
      inStock?: boolean;
      shippingNote?: string;
    }
  ): PriceOffer {
    const existingIdx = this.offers.findIndex(
      (o) => o.productId === productId && o.storeId === offerData.storeId
    );

    if (existingIdx !== -1) {
      this.offers[existingIdx] = {
        ...this.offers[existingIdx],
        price: offerData.price,
        originalPrice: offerData.originalPrice,
        affiliateUrl: offerData.affiliateUrl || this.offers[existingIdx].affiliateUrl,
        availability: offerData.inStock === false ? 'out_of_stock' : 'in_stock',
        shippingNote: offerData.shippingNote,
        lastUpdated: new Date().toISOString(),
      };
      if (typeof window !== 'undefined') {
        import('../lib/firebase').then(({ db }) => {
          import('firebase/firestore').then(({ doc, updateDoc }) => {
            updateDoc(doc(db, 'offers', this.offers[existingIdx].id), {
              price: offerData.price,
              originalPrice: offerData.originalPrice,
              affiliateUrl: offerData.affiliateUrl || this.offers[existingIdx].affiliateUrl,
              availability: offerData.inStock === false ? 'out_of_stock' : 'in_stock',
              shippingNote: offerData.shippingNote,
              lastUpdated: new Date().toISOString(),
            }).catch(console.error);
          });
        });
      }
      saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
      notifyChange();
      return this.offers[existingIdx];
    } else {
      const newOffer: PriceOffer = {
        id: `offer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId,
        storeId: offerData.storeId,
        price: offerData.price,
        originalPrice: offerData.originalPrice,
        currency: 'INR',
        affiliateUrl: offerData.affiliateUrl || 'https://amazon.in',
        availability: offerData.inStock === false ? 'out_of_stock' : 'in_stock',
        lastUpdated: new Date().toISOString(),
        sourceType: 'manual',
        shippingNote: offerData.shippingNote,
      };
      this.offers.push(newOffer);
      if (typeof window !== 'undefined') {
        import('../lib/firebase').then(({ db }) => {
          import('firebase/firestore').then(({ doc, setDoc }) => {
            setDoc(doc(db, 'offers', newOffer.id), newOffer).catch(console.error);
          });
        });
      }
      saveToStorage(STORAGE_KEYS.OFFERS, this.offers);
      notifyChange();
      return newOffer;
    }
  }

  // --- CATEGORIES ---
  getCategories(): Category[] {
    return [...this.categories];
  }

  getCategoryBySlug(slug: string): Category | undefined {
    return this.categories.find((c) => c.slug === slug || c.id === slug);
  }

  // --- AUTH & ROLES ---
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isAuthLoading(): boolean {
    return this.authLoading;
  }

  getUsers(): User[] {
    return [...this.users];
  }

  login(email: string): User | null {
    const user = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      this.currentUser = user;
      saveToStorage(STORAGE_KEYS.CURRENT_USER, this.currentUser);
      notifyChange();
      return user;
    }
    // Auto register if not found
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name: email.split('@')[0],
      role: 'shopper',
      createdAt: new Date().toISOString(),
    };
    this.users.push(newUser);
    this.currentUser = newUser;
    saveToStorage(STORAGE_KEYS.USERS, this.users);
    saveToStorage(STORAGE_KEYS.CURRENT_USER, this.currentUser);
    notifyChange();
    return newUser;
  }

  signup(name: string, email: string, role: UserRole = 'shopper'): User {
    const existing = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      this.currentUser = existing;
    } else {
      const newUser: User = {
        id: `user-${Date.now()}`,
        email,
        name,
        role,
        createdAt: new Date().toISOString(),
      };
      this.users.push(newUser);
      this.currentUser = newUser;
      saveToStorage(STORAGE_KEYS.USERS, this.users);
    }
    saveToStorage(STORAGE_KEYS.CURRENT_USER, this.currentUser);
    notifyChange();
    return this.currentUser;
  }

  
  async deleteAccount(): Promise<{ success: boolean; message: string; requiresReauth?: boolean }> {
    if (!this.currentUser || typeof window === 'undefined') return { success: false, message: 'Not logged in' };
    
    try {
      const { auth, db } = await import('../lib/firebase');
      const { deleteUser, getIdToken } = await import('firebase/auth');
      const { collection, query, where, getDocs, deleteDoc, doc, writeBatch } = await import('firebase/firestore');
      
      const user = auth.currentUser;
      if (!user) return { success: false, message: 'Authentication session lost' };

      const uid = user.uid;
      
      // 1. Delete price alerts (Client allowed by rules)
      try {
        const alertsQuery = query(collection(db, 'priceAlerts'), where('userId', '==', uid));
        const alertsSnapshot = await getDocs(alertsQuery);
        const batch = writeBatch(db);
        alertsSnapshot.docs.forEach(d => batch.delete(d.ref));
        await batch.commit();
      } catch (e) {
        console.error("Failed to delete price alerts:", e);
      }
      
      // 2. Delete wishlist (Client allowed by rules)
      try {
        await deleteDoc(doc(db, 'wishlists', uid));
      } catch (e) {
        console.error("Failed to delete wishlist:", e);
      }

      // 3. Trigger backend cleanup for immutable data (users profile and securityEvents)
      try {
        const idToken = await getIdToken(user, true);
        await fetch('/api/delete-account-cleanup', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${idToken}`
          }
        });
      } catch (e) {
        console.error("Backend cleanup failed, continuing to auth deletion", e);
      }

      // 4. Finally, delete the Auth account itself
      try {
        await deleteUser(user);
        this.currentUser = null;
        notifyChange();
        return { success: true, message: 'Account deleted successfully' };
      } catch (e: any) {
        if (e.code === 'auth/requires-recent-login') {
          return { success: false, message: 'Please re-authenticate to confirm deletion.', requiresReauth: true };
        }
        throw e;
      }
      
    } catch (e: any) {
      console.error("Delete Account Error:", e);
      return { success: false, message: e.message || 'Failed to delete account' };
    }
  }

  logout(): void {
    if (this.currentUser && (this.currentUser.role === 'admin' || this.currentUser.role === 'editor')) {
      const userToLog = this.currentUser;
      import('./audit').then(({ logAuditEvent }) => {
        logAuditEvent({
          actorUid: userToLog.id,
          actorRole: userToLog.role as 'admin' | 'editor',
          actorEmail: userToLog.email,
          action: 'LOGOUT',
          targetType: 'system',
          targetName: 'Admin/Editor Console Session',
        }).catch(() => {});
      }).catch(() => {});
    }
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ auth }) => {
        import('firebase/auth').then(({ signOut }) => {
          signOut(auth).catch(console.error);
        });
      });
    }
    this.currentUser = null;
    notifyChange();
  }

  updateUserRole(userId: string, newRole: UserRole): boolean {
    const idx = this.users.findIndex((u) => u.id === userId);
    if (idx === -1) return false;
    this.users[idx] = { ...this.users[idx], role: newRole };
    if (this.currentUser && this.currentUser.id === userId) {
      this.currentUser.role = newRole;
      saveToStorage(STORAGE_KEYS.CURRENT_USER, this.currentUser);
    }
    
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, updateDoc }) => {
          updateDoc(doc(db, 'users', userId), { role: newRole }).catch(console.error);
        });
      });
    }

    saveToStorage(STORAGE_KEYS.USERS, this.users);
    notifyChange();
    return true;
  }

  // --- WISHLIST ---
  getWishlist(): ProductWithPrices[] {
    return this.wishlist
      .map((id) => this.getProductWithPrices(id))
      .filter((p): p is ProductWithPrices => p !== undefined);
  }

  isInWishlist(productId: string): boolean {
    return this.wishlist.includes(productId);
  }
  toggleWishlist(productId: string): boolean {
    // Guests can wishlist too — it lives in localStorage until sign-in,
    // when the auth listener merges it into the Firestore wishlist.
    const isAlreadyWishlisted = this.wishlist.includes(productId);
    if (isAlreadyWishlisted) {
      this.wishlist = this.wishlist.filter((id) => id !== productId);
    } else {
      this.wishlist.push(productId);
      const prod = this.getProductWithPrices(productId);
      if (prod) {
        import('./analytics').then(({ analytics }) => {
          analytics.trackAddToWishlist({
            id: prod.id,
            name: prod.name,
            category: prod.category,
            price: prod.lowestPrice || prod.offers?.[0]?.price,
          });
        }).catch(() => {});
      }
    }

    // Always persist locally; sync to Firestore only when signed in.
    saveToStorage(STORAGE_KEYS.WISHLIST, this.wishlist);
    if (typeof window !== 'undefined' && this.currentUser) {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, setDoc }) => {
          setDoc(doc(db, 'wishlists', this.currentUser!.id), {
            productIds: this.wishlist
          }, { merge: true }).catch(console.error);
        });
      });
    }

    notifyChange();
    return this.isInWishlist(productId);
  }


  // --- COMPARE (Max 4) ---
  getCompareList(): ProductWithPrices[] {
    return this.compareIds
      .map((id) => this.getProductWithPrices(id))
      .filter((p): p is ProductWithPrices => p !== undefined);
  }

  isInCompare(productId: string): boolean {
    return this.compareIds.includes(productId);
  }

  addToCompare(productId: string): boolean {
    if (this.compareIds.includes(productId)) return true;
    if (this.compareIds.length >= 4) {
      return false; // Full
    }
    this.compareIds.push(productId);
    const prod = this.getProductWithPrices(productId);
    if (prod) {
      import('./analytics').then(({ analytics }) => {
        analytics.trackAddToCompare({
          id: prod.id,
          name: prod.name,
          category: prod.category,
          price: prod.lowestPrice || prod.offers?.[0]?.price,
        });
      }).catch(() => {});
    }
    this.saveCompare();
    notifyChange();
    return true;
  }

  removeFromCompare(productId: string): void {
    this.compareIds = this.compareIds.filter((id) => id !== productId);
    this.saveCompare();
    notifyChange();
  }

  clearCompare(): void {
    this.compareIds = [];
    this.saveCompare();
    notifyChange();
  }

  // --- AFFILIATE CLICK TRACKING ---
  trackAffiliateClick(
    productId: string,
    storeId: string,
    price: number,
    affiliateUrl: string,
    context?: { pageLocation?: string; campaign?: string }
  ): AffiliateClick {
    // 1. Prevent duplicate click events within 1500ms window (e.g. rapid double-clicking)
    const dedupKey = `${productId}:${storeId}:${affiliateUrl}`;
    const nowMs = Date.now();
    const existingRecent = this.lastClickTimes.get(dedupKey);
    if (existingRecent && nowMs - existingRecent.time < 1500) {
      return existingRecent.click;
    }

    const product = this.getProductById(productId);
    const store = this.getStoreById(storeId);
    const nowIso = new Date().toISOString();

    // Determine device safely
    let device = 'Desktop';
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent || '';
      if (/tablet|ipad|playbook|silk/i.test(ua)) {
        device = 'Tablet';
      } else if (/mobile|iphone|ipod|android|blackberry|mini|windows\sce|palm/i.test(ua)) {
        device = 'Mobile';
      }
    }

    // Determine safe traffic source from referrer
    let trafficSource = 'Direct';
    if (typeof document !== 'undefined' && document.referrer) {
      try {
        trafficSource = new URL(document.referrer).hostname.replace(/^www\./, '') || 'Direct';
      } catch {
        trafficSource = 'Direct';
      }
    }

    // Safe page location (no tokens or credentials)
    let pageLocation = context?.pageLocation || '';
    if (!pageLocation && typeof window !== 'undefined') {
      pageLocation = window.location.pathname || '/';
    }

    const click: AffiliateClick = {
      id: `click-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
      productId,
      productName: product ? product.name : 'Unknown Product',
      storeId,
      storeName: store ? store.name : (storeId.replace('store-', '').toUpperCase()),
      category: product?.category || 'General',
      price: Number(price) || 0,
      affiliateUrl,
      pageLocation,
      timestamp: nowIso,
      trafficSource,
      campaign: context?.campaign,
      device,
    };

    if (this.currentUser) {
      click.userId = this.currentUser.id;
    }

    // Cache to prevent duplicate events on double click
    this.lastClickTimes.set(dedupKey, { time: nowMs, click });

    // Local state and persistence
    this.clicks.unshift(click);
    if (this.clicks.length > 500) this.clicks = this.clicks.slice(0, 500);

    // Non-blocking asynchronous sync to Firestore and GA4
    if (typeof window !== 'undefined') {
      import('../lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ doc, setDoc }) => {
          setDoc(doc(db, 'clicks', click.id), click).catch((err) => {
            console.warn('Firestore click tracking caught:', err);
          });
        }).catch(() => {});
      }).catch(() => {});

      // GA4 tracking instrumentation (reuse existing analytics architecture)
      import('./analytics').then(({ analytics }) => {
        analytics.trackAffiliateClick({
          productId,
          productName: click.productName,
          store: click.storeName,
          storeId: click.storeId,
          category: click.category,
          price: click.price,
          affiliateUrl: click.affiliateUrl,
          pageLocation: click.pageLocation,
          device: click.device,
          trafficSource: click.trafficSource,
          campaign: click.campaign,
        });
      }).catch(() => {});
    }

    try {
      this.saveClicks();
    } catch (e) {
      console.warn('Storage save caught:', e);
    }

    notifyChange();
    return click;
  }

  getAffiliateClicks(): AffiliateClick[] {
    return [...this.clicks];
  }

  // --- NEWSLETTER ---
  // The footer subscribe form used to only flip local state ("You are
  // subscribed") and save nothing anywhere. This writes the address to
  // Firestore `newsletterSubscribers` (public create is allowed by the
  // rules in firestore.rules; reads are admin-only). Returns false when
  // the write fails so the UI can say so honestly instead of faking it.
  async subscribeNewsletter(email: string): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return false;
    try {
      const { db } = await import('../lib/firebase');
      const { collection, addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, 'newsletterSubscribers'), {
        email: clean,
        subscribedAt: new Date().toISOString(),
        source: 'footer',
      });
      return true;
    } catch (e) {
      console.error('Error saving newsletter subscription:', e);
      return false;
    }
  }

  // --- CONTACT FORM ---
  // The contact form used to only flip local state ("Message Delivered")
  // and save nothing anywhere. This writes the message to Firestore
  // `contactMessages` (public create is allowed by the rules in
  // firestore.rules; reads are admin-only). Returns false when the write
  // fails so the UI can say so honestly instead of faking it.
  async submitContactMessage(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const name = data.name.trim();
    const email = data.email.trim().toLowerCase();
    const subject = data.subject.trim();
    const message = data.message.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) return false;
    try {
      const { db } = await import('../lib/firebase');
      const { collection, addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, 'contactMessages'), {
        name,
        email,
        subject,
        message,
        createdAt: new Date().toISOString(),
        source: 'contact',
      });
      return true;
    } catch (e) {
      console.error('Error saving contact message:', e);
      return false;
    }
  }

  // --- PRICE HISTORY ---
  async getPriceHistory(productId: string): Promise<any[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, where, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'priceHistory'), where('productId', '==', productId), orderBy('recordedAt', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.error("Error fetching price history:", e);
      return [];
    }
  }

  async addPriceHistory(history: any): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'priceHistory', history.id), history);
    } catch (e) {
      console.error("Error adding price history:", e);
    }
  }

  // --- RESET TO DEFAULTS ---
  resetToDefaults(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
      localStorage.removeItem(STORAGE_KEYS.STORES);
      localStorage.removeItem(STORAGE_KEYS.OFFERS);
      localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
      localStorage.removeItem(STORAGE_KEYS.USERS);
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      localStorage.removeItem(STORAGE_KEYS.WISHLIST);
      localStorage.removeItem(STORAGE_KEYS.COMPARE);
      localStorage.removeItem(STORAGE_KEYS.CLICKS);
      // Per-account activity buckets (this account's + guest's).
      localStorage.removeItem(this.compareKey());
      localStorage.removeItem(this.clicksKey());
      localStorage.removeItem(this.compareKey('guest'));
      localStorage.removeItem(this.clicksKey('guest'));
    }
    this.init();
    notifyChange();
  }



  // --- SECURITY EVENTS ---
  async logSecurityEvent(userId: string, eventType: 'login' | 'logout' | 'password_reset' | 'account_creation' | 'failed_login', details?: any) {
    if (typeof window === 'undefined') return;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      const eventId = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, 'securityEvents', eventId), {
        id: eventId,
        userId,
        eventType,
        details: details || null,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.error("Failed to log security event", e);
    }
  }

  // --- PRICE ALERTS ---
  async getPriceAlerts(userId: string): Promise<PriceAlert[]> {
    if (typeof window === 'undefined') return [];
    try {
      const { db } = await import('../lib/firebase');
      const { collection, getDocs, query, where, orderBy } = await import('firebase/firestore');
      const q = query(collection(db, 'priceAlerts'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => doc.data() as PriceAlert);
    } catch (e) {
      console.error("Error fetching price alerts:", e);
      return [];
    }
  }

  async addPriceAlert(alert: Omit<PriceAlert, 'id' | 'createdAt' | 'updatedAt'>): Promise<PriceAlert | undefined> {
    if (typeof window === 'undefined') return undefined;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, setDoc } = await import('firebase/firestore');
      
      const now = new Date().toISOString();
      const newAlert: PriceAlert = {
        ...alert,
        id: `alert-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
      };
      
      await setDoc(doc(db, 'priceAlerts', newAlert.id), newAlert);
      return newAlert;
    } catch (e) {
      console.error("Error adding price alert:", e);
      return undefined;
    }
  }

  async updatePriceAlert(id: string, updates: Partial<PriceAlert>): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, updateDoc } = await import('firebase/firestore');
      
      const updatePayload = {
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      await updateDoc(doc(db, 'priceAlerts', id), updatePayload);
      return true;
    } catch (e) {
      console.error("Error updating price alert:", e);
      return false;
    }
  }

  async deletePriceAlert(id: string): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      const { db } = await import('../lib/firebase');
      const { doc, deleteDoc } = await import('firebase/firestore');
      
      await deleteDoc(doc(db, 'priceAlerts', id));
      return true;
    } catch (e) {
      console.error("Error deleting price alert:", e);
      return false;
    }
  }

}

export const findoraStore = new FindoraStore();

// React hook for observing changes to the store
export function useFindoraStore() {
  useSyncExternalStore(
    (listener) => {
      window.addEventListener(EVENT_NAME, listener);
      return () => window.removeEventListener(EVENT_NAME, listener);
    },
    () => storeVersion
  );
  return findoraStore;
}
