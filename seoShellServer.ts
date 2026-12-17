// Server-injected SEO shell for SPA routes.
//
// Product, category and public static routes are React pages; crawlers
// that do not run JS used to see the homepage <title>/meta for all of
// them (2,387 product URLs sharing one title). These routes now fetch
// the built index.html shell once (in-memory cache), inject per-page
// title/meta/canonical/OG/JSON-LD plus crawler-visible body content
// inside #root, and serve that. React mounts over #root as before, so
// shoppers see the normal app; crawlers and link previews see the real
// page. No SSR rewrite, no extra Firestore reads: product/category data
// comes from the edge-cached /api/catalog payload.
import { collectionPages, guidePages } from './src/data/growthPages';

const BASE = 'https://findora-one.vercel.app';
const INTERNAL_NOTE =
  /Admin must verify|UNVERIFIED|Source tracker|Supports:|Sub-type:|pricehistory|two-source|image HEAD|variant trap/i;

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 20 ? cut.lastIndexOf(' ') : max - 1).trim()}…`;
}

let shellCache: { html: string; at: number } | null = null;
async function getShell(): Promise<string | null> {
  if (shellCache && Date.now() - shellCache.at < 10 * 60 * 1000) return shellCache.html;
  try {
    const res = await fetch(`${BASE}/index.html`, { headers: { 'user-agent': 'FindoraSEO/1.0' } });
    if (!res.ok) return shellCache?.html ?? null;
    const html = await res.text();
    if (!html.includes('id="root"')) return shellCache?.html ?? null;
    shellCache = { html, at: Date.now() };
    return html;
  } catch {
    return shellCache?.html ?? null;
  }
}

let catalogCache: { data: any; at: number } | null = null;
async function getCatalog(): Promise<any | null> {
  if (catalogCache && Date.now() - catalogCache.at < 30 * 60 * 1000) return catalogCache.data;
  try {
    const res = await fetch(`${BASE}/api/catalog`, { headers: { 'user-agent': 'FindoraSEO/1.0' } });
    if (!res.ok) return catalogCache?.data ?? null;
    const data = await res.json();
    catalogCache = { data, at: Date.now() };
    return data;
  } catch {
    return catalogCache?.data ?? null;
  }
}

interface SeoPage {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: string;
  noIndex?: boolean;
  jsonLd?: unknown[];
  bodyHtml: string;
}

function injectSeo(shell: string, page: SeoPage): string {
  const canonical = `${BASE}${page.path}`;
  const image = page.image || `${BASE}/og-image.png`;
  const head = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta name="robots" content="${page.noIndex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />`,
    `<meta property="og:type" content="${page.type || 'website'}" />`,
    `<meta property="og:site_name" content="Findora" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(page.jsonLd || []).map(
      (item) =>
        `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`
    ),
  ].join('\n    ');
  // Drop the shell's generic SEO tags so each page carries exactly one
  // title/description/canonical set.
  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta name="description"[^>]*>/i, '')
    .replace(/<link rel="canonical"[^>]*>/i, '')
    .replace(/<meta name="robots"[^>]*>/i, '')
    .replace(/<meta property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta name="twitter:[^"]*"[^>]*>/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${page.bodyHtml}</div>`);
  return html;
}

function breadcrumb(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${BASE}${item.path}`,
    })),
  };
}

const growthLinksHtml = `
  <nav aria-label="Findora collections and guides">
    <h2>Budget collections under ₹499</h2>
    <ul>${collectionPages.map((c) => `<li><a href="/collections/${c.slug}">${esc(c.title)}</a></li>`).join('')}</ul>
    <h2>Buying guides</h2>
    <ul>${guidePages.map((g) => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul>
  </nav>`;

const STATIC_PAGES: Record<string, { title: string; description: string; h1: string; intro: string; noIndex?: boolean }> = {
  '/products': {
    title: 'Budget Products Under ₹999 in India | Findora',
    description:
      'Browse Findora budget products for students and smart shoppers in India: desk setup, hostel essentials, kitchen, gifts and more. Stored prices — confirm on Amazon.',
    h1: 'Budget products in India',
    intro: 'Shortlisted budget products across desk setup, hostel essentials, kitchen organisation, gifts, fashion and home decor. Prices are stored snapshots; confirm the current price on Amazon before buying.',
  },
  '/deals': {
    title: 'Amazon India Deals Under ₹499 & ₹999 | Findora',
    description:
      'Current Findora deal shortlists under ₹499 and ₹999 on Amazon India. Discounts can be misleading — check the payable price and exact variant before ordering.',
    h1: 'Deals under ₹499 and ₹999',
    intro: 'Deal shortlists where the payable price matters more than the discount badge. Confirm price, variant, delivery and return terms on Amazon before buying.',
  },
  '/categories': {
    title: 'Product Categories: Budget Tech & College Essentials | Findora',
    description:
      'Browse Findora categories: earbuds, desk setup, hostel essentials, kitchen, home decor, jewellery, ethnic fashion and gifts — budget picks for Indian students.',
    h1: 'Browse categories',
    intro: 'Budget tech and college essentials, organised by category so you can compare shortlists instead of scrolling endless listings.',
  },
  '/blog': {
    title: 'Buying Guides & Budget Shopping Tips | Findora',
    description:
      'Findora buying guides: hostel essentials, college desk setup, budget earbuds, power banks, fake Amazon discounts and seasonal gift lists under ₹499.',
    h1: 'Buying guides and shopping tips',
    intro: 'Practical guides that explain what to check before buying budget products on Amazon India — watts, sizes, variants, delivery dates and fake discounts.',
  },
  '/faq': {
    title: 'Frequently Asked Questions | Findora',
    description: 'How Findora works: stored price snapshots, Amazon affiliate links, delivery, returns and why prices can differ from Amazon.',
    h1: 'Frequently asked questions',
    intro: 'Findora lists budget products with stored price snapshots and links to Amazon India. The current price, delivery and returns are always confirmed on Amazon.',
  },
  '/about': {
    title: 'About Findora: We Search. You Shop. | Findora',
    description: 'Findora is a budget product-discovery site for Indian students and smart shoppers: curated shortlists, buying guides and honest price-snapshot notes.',
    h1: 'About Findora',
    intro: 'Findora helps students and budget shoppers in India shortlist useful products under ₹499 and ₹999, with buying guides that explain what to check before ordering.',
  },
  '/contact': {
    title: 'Contact Findora | Findora',
    description: 'Contact Findora about product listings, corrections and partnerships.',
    h1: 'Contact Findora',
    intro: 'Questions about a listing, a correction, or a partnership? Reach the Findora team from this page.',
  },
  '/privacy': {
    title: 'Privacy Policy | Findora',
    description: 'Findora privacy policy: what data is collected, analytics, cookies and affiliate-link tracking.',
    h1: 'Privacy policy',
    intro: 'How Findora handles visitor data, analytics and cookies.',
  },
  '/terms': {
    title: 'Terms of Use | Findora',
    description: 'Findora terms of use for browsing budget product shortlists and Amazon India affiliate links.',
    h1: 'Terms of use',
    intro: 'The terms that apply when you use Findora shortlists and follow links to Amazon India.',
  },
  '/affiliate-disclosure': {
    title: 'Affiliate Disclosure | Findora',
    description: 'Findora earns a commission from qualifying Amazon India purchases at no extra cost to you. Stored prices are snapshots — confirm on Amazon.',
    h1: 'Affiliate disclosure',
    intro: 'Findora may earn a commission from qualifying purchases made through Amazon India links on this site, at no extra cost to you.',
  },
  '/cookie-disclosure': {
    title: 'Cookie Disclosure | Findora',
    description: 'Findora cookie disclosure: analytics and affiliate-attribution cookies explained.',
    h1: 'Cookie disclosure',
    intro: 'Which cookies Findora uses and why.',
  },
  '/search': {
    title: 'Search Budget Products | Findora',
    description: 'Search Findora budget products under ₹499 and ₹999.',
    h1: 'Search Findora',
    intro: 'Search budget products, collections and buying guides.',
    noIndex: true,
  },
};

function slugifyCategory(label: string): string {
  return label.toLowerCase().trim().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function registerSeoShellRoutes(app: any) {
  const send = async (res: any, page: SeoPage, status = 200) => {
    const shell = await getShell();
    res.setHeader('Cache-Control', status === 200 ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' : 'no-store');
    if (!shell) {
      // Never break the app for SEO: fall back to a plain redirect home
      // only if the shell cannot be fetched at all.
      return res.redirect(302, '/');
    }
    return res.status(status).type('html').send(injectSeo(shell, page));
  };

  app.get('/product/:slug', async (req: any, res: any) => {
    const slug = String(req.params.slug);
    const catalog = await getCatalog();
    if (!catalog?.products?.length) {
      // Catalogue backend down (e.g. Firestore daily quota): 503 tells
      // crawlers to retry later instead of deindexing a live product.
      res.setHeader('Retry-After', '3600');
      return send(res, {
        title: 'Findora: Budget Finds Under ₹499 & ₹999 in India',
        description: 'Budget finds under ₹499 and ₹999 in India: hostel essentials, desk setup, earbuds, gifts and home decor shortlists.',
        path: `/product/${slug}`,
        bodyHtml: `<main><h1>Findora</h1><p>We search. You shop.</p>${growthLinksHtml}</main>`,
      }, 503);
    }
    const product = catalog.products.find((p: any) => p.slug === slug || p.id === slug);
    if (!product) {
      return send(res, {
        title: 'Product Not Found | Findora',
        description: 'This product is no longer listed on Findora. Browse budget collections and buying guides instead.',
        path: `/product/${slug}`,
        noIndex: true,
        bodyHtml: `<main><h1>Product not found</h1><p>This listing is no longer available.</p>${growthLinksHtml}</main>`,
      }, 404);
    }
    const offers = (catalog.offers || [])
      .filter((o: any) => o.productId === product.id && Number(o.price) > 0)
      .sort((a: any, b: any) => Number(a.price) - Number(b.price));
    const price = offers.length ? Math.round(Number(offers[0].price)) : null;
    const image = Array.isArray(product.images) ? product.images[0] : product.image;
    const name = String(product.name || 'Findora product');
    const titleBase = price && name.length <= 44 ? `${name} — ₹${price.toLocaleString('en-IN')}` : truncate(name, 52);
    const description = truncate(
      `${name}${product.brand ? ` by ${product.brand}` : ''}${price ? ` listed at ₹${price.toLocaleString('en-IN')} (stored snapshot)` : ''} on Findora${product.category ? ` in ${product.category}` : ''}. Confirm current price, variant, delivery and returns on Amazon India before buying.`,
      158
    );
    const categorySlug = product.category ? slugifyCategory(String(product.category)) : '';
    const jsonLd: unknown[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
        ...(product.category ? { category: product.category } : {}),
        ...(image ? { image } : {}),
        description,
        ...(price
          ? {
              offers: {
                '@type': 'Offer',
                priceCurrency: 'INR',
                price,
                url: `${BASE}/product/${product.slug || slug}`,
              },
            }
          : {}),
      },
      breadcrumb([
        { name: 'Home', path: '/' },
        ...(categorySlug ? [{ name: String(product.category), path: `/category/${categorySlug}` }] : []),
        { name: truncate(name, 60), path: `/product/${product.slug || slug}` },
      ]),
    ];
    return send(res, {
      title: `${titleBase} | Findora`,
      description,
      path: `/product/${product.slug || slug}`,
      image,
      type: 'product',
      jsonLd,
      bodyHtml: `<main>
        <p><a href="/">Findora</a>${categorySlug ? ` / <a href="/category/${categorySlug}">${esc(product.category)}</a>` : ''}</p>
        <h1>${esc(name)}</h1>
        ${image ? `<img src="${esc(image)}" alt="${esc(name)}" width="600" height="600" />` : ''}
        ${price ? `<p>Stored Findora price: ₹${price.toLocaleString('en-IN')}. Prices can change — confirm the current price, variant, delivery and return terms on Amazon India before buying.</p>` : ''}
        <p>${esc(description)}</p>
        ${growthLinksHtml}
      </main>`,
    });
  });

  app.get('/category/:slug', async (req: any, res: any) => {
    const slug = String(req.params.slug);
    const catalog = await getCatalog();
    if (!catalog?.products?.length) {
      res.setHeader('Retry-After', '3600');
      return send(res, {
        title: 'Findora: Budget Finds Under ₹499 & ₹999 in India',
        description: 'Budget finds under ₹499 and ₹999 in India: hostel essentials, desk setup, earbuds, gifts and home decor shortlists.',
        path: `/category/${slug}`,
        bodyHtml: `<main><h1>Findora</h1><p>We search. You shop.</p>${growthLinksHtml}</main>`,
      }, 503);
    }
    const products = catalog.products.filter(
      (p: any) => p.category && slugifyCategory(String(p.category)) === slug
    );
    if (!products.length) {
      return send(res, {
        title: 'Category Not Found | Findora',
        description: 'This category is not available on Findora. Browse budget collections and buying guides instead.',
        path: `/category/${slug}`,
        noIndex: true,
        bodyHtml: `<main><h1>Category not found</h1>${growthLinksHtml}</main>`,
      }, 404);
    }
    const label = String(products[0].category);
    const offersByProduct = new Map<string, number>();
    for (const offer of catalog.offers || []) {
      const price = Number(offer.price);
      if (offer.productId && price > 0 && (!offersByProduct.has(offer.productId) || price < offersByProduct.get(offer.productId)!)) {
        offersByProduct.set(offer.productId, price);
      }
    }
    const listed = products.slice(0, 48);
    return send(res, {
      title: truncate(`${label} Under Budget in India`, 52) + ' | Findora',
      description: truncate(
        `Browse ${products.length} ${label.toLowerCase()} picks on Findora for Indian students and budget shoppers. Stored price snapshots — confirm current price and variant on Amazon India.`,
        158
      ),
      path: `/category/${slug}`,
      image: Array.isArray(listed[0]?.images) ? listed[0].images[0] : undefined,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${label} | Findora`,
          url: `${BASE}/category/${slug}`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: products.length,
            itemListElement: listed.slice(0, 20).map((p: any, i: number) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.name,
              url: `${BASE}/product/${p.slug || p.id}`,
            })),
          },
        },
        breadcrumb([
          { name: 'Home', path: '/' },
          { name: 'Categories', path: '/categories' },
          { name: label, path: `/category/${slug}` },
        ]),
      ],
      bodyHtml: `<main>
        <p><a href="/">Findora</a> / <a href="/categories">Categories</a></p>
        <h1>${esc(label)} — budget picks in India</h1>
        <p>${products.length} shortlisted products. Stored prices can change; confirm on Amazon India before buying.</p>
        <ul>${listed.map((p: any) => `<li><a href="/product/${esc(p.slug || p.id)}">${esc(p.name)}</a>${offersByProduct.has(p.id) ? ` — ₹${Math.round(offersByProduct.get(p.id)!).toLocaleString('en-IN')} (stored snapshot)` : ''}</li>`).join('')}</ul>
        ${growthLinksHtml}
      </main>`,
    });
  });

  for (const [path, page] of Object.entries(STATIC_PAGES)) {
    app.get(path, async (_req: any, res: any) => {
      return send(res, {
        title: page.title,
        description: page.description,
        path,
        noIndex: page.noIndex,
        jsonLd: [breadcrumb([{ name: 'Home', path: '/' }, { name: page.h1, path }])],
        bodyHtml: `<main><h1>${esc(page.h1)}</h1><p>${esc(page.intro)}</p>${growthLinksHtml}</main>`,
      });
    });
  }
}
