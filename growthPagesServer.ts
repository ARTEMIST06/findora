import {
  collectionBySlug,
  collectionPages,
  guideBySlug,
  guidePages,
  type CollectionPage,
  type GuidePage,
} from './src/data/growthPages';

const GA_MEASUREMENT_ID = 'G-Z5NJ9TQMC6';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function baseUrl(_req: any): string {
  // Fixed canonical origin until a custom domain is decided; the
  // Host header must not poison canonical/share URLs in cache.
  return 'https://findora-one.vercel.app';
}

function shareUrl(base: string, path: string, campaign: string, source: string): string {
  const url = new URL(path, base);
  url.searchParams.set('utm_source', source);
  url.searchParams.set('utm_medium', 'share');
  url.searchParams.set('utm_campaign', campaign);
  return url.toString();
}

function shareLinks(base: string, path: string, title: string, campaign: string): string {
  const whatsappUrl = shareUrl(base, path, campaign, 'whatsapp');
  const telegramUrl = shareUrl(base, path, campaign, 'telegram');
  const pinterestUrl = shareUrl(base, path, campaign, 'pinterest');
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title}\n${whatsappUrl}`)}`;
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(telegramUrl)}&text=${encodeURIComponent(title)}`;
  const pinterest = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(pinterestUrl)}&description=${encodeURIComponent(title)}`;
  return `
    <div class="share" aria-label="Share this page">
      <span>Share:</span>
      <a href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="${escapeHtml(telegram)}" target="_blank" rel="noopener noreferrer">Telegram</a>
      <a href="${escapeHtml(pinterest)}" target="_blank" rel="noopener noreferrer">Pinterest</a>
      <button type="button" data-copy-link="${escapeHtml(shareUrl(base, path, campaign, 'copy_link'))}">Copy link</button>
    </div>`;
}

function pageShell(options: {
  base: string;
  title: string;
  description: string;
  path: string;
  type?: 'article' | 'website';
  image?: string;
  body: string;
  jsonLd?: unknown[];
  noIndex?: boolean;
}): string {
  const canonical = `${options.base}${options.path}`;
  const image = options.image || `${options.base}/og-image.png`;
  const jsonLd = (options.jsonLd || [])
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`)
    .join('\n');
  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(options.title)} | Findora</title>
  <meta name="description" content="${escapeHtml(options.description)}" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
  <meta name="robots" content="${options.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}" />
  <meta property="og:type" content="${options.type || 'website'}" />
  <meta property="og:site_name" content="Findora" />
  <meta property="og:title" content="${escapeHtml(options.title)} | Findora" />
  <meta property="og:description" content="${escapeHtml(options.description)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:image" content="${escapeHtml(image)}" />
  <meta property="og:locale" content="en_IN" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(options.title)} | Findora" />
  <meta name="twitter:description" content="${escapeHtml(options.description)}" />
  <meta name="twitter:image" content="${escapeHtml(image)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  ${jsonLd}
  <style>
    :root{color-scheme:light;--ink:#111827;--muted:#5b6472;--line:#e5e7eb;--soft:#f7f7f5;--accent:#111827}
    *{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--ink);background:#fff;line-height:1.65}
    a{color:inherit}.wrap{width:min(1120px,calc(100% - 32px));margin:0 auto}
    header{border-bottom:1px solid var(--line);background:#fff;position:sticky;top:0;z-index:5}
    .nav{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:16px 0}.brand{font-weight:900;letter-spacing:.08em;text-decoration:none;font-size:22px}
    .navlinks{display:flex;gap:18px;flex-wrap:wrap;font-size:14px;font-weight:650}.navlinks a{text-decoration:none;color:#374151}
    main{padding:44px 0 64px}.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:12px;font-weight:800;color:#6b7280}
    h1{font-size:clamp(34px,6vw,62px);line-height:1.02;letter-spacing:-.04em;margin:12px 0 18px;max-width:900px}
    h2{font-size:28px;line-height:1.2;letter-spacing:-.02em;margin:38px 0 12px}h3{font-size:19px;line-height:1.3;margin:0 0 8px}
    .intro{font-size:19px;color:#374151;max-width:820px}.notice{background:var(--soft);border:1px solid var(--line);padding:16px 18px;margin:28px 0;color:#374151}
    .crumbs{font-size:13px;color:var(--muted);margin-bottom:18px}.crumbs a{text-decoration:none}.share{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:26px 0}.share a,.share button{border:1px solid #111827;background:#fff;color:#111827;padding:8px 13px;text-decoration:none;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
    .share a:hover,.share button:hover{background:#111827;color:#fff}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin:28px 0}
    .card{border:1px solid var(--line);background:#fff;text-decoration:none;display:flex;flex-direction:column;overflow:hidden}.card:hover{border-color:#111827}
    .card img{width:100%;aspect-ratio:1/1;object-fit:contain;background:#fafafa;padding:18px}.card-body{padding:16px;display:flex;flex-direction:column;gap:8px;flex:1}
    .meta{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:#6b7280;font-weight:750}.price{font-size:22px;font-weight:850}.mrp{color:#6b7280;text-decoration:line-through;font-size:15px;margin-left:8px}
    .cta{margin-top:auto;background:#111827;color:#fff;text-align:center;padding:11px 14px;font-weight:800}.small{font-size:13px;color:var(--muted)}
    .links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:24px 0}.link-card{border:1px solid var(--line);padding:18px;text-decoration:none}.link-card:hover{border-color:#111827}
    ul{padding-left:22px}li{margin:7px 0}.faq{border-top:1px solid var(--line);padding:18px 0}.faq p{color:#374151;margin:6px 0 0}
    footer{background:#050505;color:#d1d5db;padding:34px 0;margin-top:20px}footer a{color:#fff}.footer-grid{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}
    @media(max-width:820px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.links{grid-template-columns:1fr}.nav{align-items:flex-start;flex-direction:column}}
    @media(max-width:540px){.grid{grid-template-columns:1fr}main{padding-top:30px}.navlinks{gap:12px}}
  </style>
  <script>
    (function () {
      try {
        var params = new URLSearchParams(window.location.search);
        var utm = {};
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (key) {
          var value = params.get(key);
          if (value) utm[key] = value.trim().slice(0, 100);
        });
        if (Object.keys(utm).length) {
          utm.capturedAt = new Date().toISOString();
          window.sessionStorage.setItem('findora_utm_session_v1', JSON.stringify(utm));
        }
      } catch (e) {}
      var internal = false;
      try {
        var raw = window.localStorage.getItem('findora_current_user_v1');
        if (raw) {
          var user = JSON.parse(raw);
          var internalEmails = ['findorame@gmail.com', 'aryasingh2366@gmail.com', 'admin@findora.com', 'editor@findora.com', 'jarvis-test-shopper@findora.in'];
          internal = user.role === 'admin' || user.role === 'editor' || internalEmails.indexOf(String(user.email || '').toLowerCase().trim()) !== -1;
        }
      } catch (e) {}
      if (!internal) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', '${GA_MEASUREMENT_ID}');
        var script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
        document.head.appendChild(script);
      }
    })();
  </script>
</head>
<body>
  <header><div class="wrap nav"><a class="brand" href="/">FINDORA</a><nav class="navlinks" aria-label="Main navigation"><a href="/collections">Collections</a><a href="/guides">Buying guides</a><a href="/deals">Deals</a><a href="/categories">Categories</a><a href="/products">All products</a></nav></div></header>
  <main><div class="wrap">${options.body}</div></main>
  <footer><div class="wrap footer-grid"><div><strong>Findora</strong><div>We search. You shop.</div></div><div><a href="/collections">Collections</a> · <a href="/guides">Buying guides</a> · <a href="/affiliate-disclosure">Affiliate disclosure</a> · <a href="/about">About</a> · <a href="/contact">Contact</a></div></div></footer>
  <script>
    document.querySelectorAll('[data-copy-link]').forEach(function(button){button.addEventListener('click',function(){var link=button.getAttribute('data-copy-link');if(navigator.clipboard){navigator.clipboard.writeText(link).then(function(){button.textContent='Copied';});}});});
  </script>
</body>
</html>`;
}

function crumbsHtml(items: Array<{ name: string; path: string }>): string {
  return `<nav class="crumbs" aria-label="Breadcrumb">${items
    .map((item, i) => (i === items.length - 1 ? `<span aria-current="page">${escapeHtml(item.name)}</span>` : `<a href="${item.path}">${escapeHtml(item.name)}</a>`))
    .join(' / ')}</nav>`;
}

function breadcrumbJsonLd(base: string, items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${base}${item.path}`,
    })),
  };
}

function renderGuide(base: string, guide: GuidePage, products: CollectionProduct[] = []): string {
  const path = `/guides/${guide.slug}`;
  const relatedCollections = guide.relatedCollections
    .map((slug) => collectionBySlug.get(slug))
    .filter(Boolean) as CollectionPage[];
  const body = `
    ${crumbsHtml([{ name: 'Home', path: '/' }, { name: 'Buying guides', path: '/guides' }, { name: guide.title, path }])}
    <p class="eyebrow">${escapeHtml(guide.eyebrow)}</p>
    <h1>${escapeHtml(guide.title)}</h1>
    <p class="intro">${escapeHtml(guide.intro)}</p>
    ${shareLinks(base, path, guide.title, guide.slug)}
    <div class="notice"><strong>Price note:</strong> Findora prices are snapshots and can change. Confirm the current price, variant, delivery and return terms on Amazon before buying. Findora may earn a commission from qualifying purchases at no extra cost to you.</div>
    ${guide.sections
      .map(
        (section) => `
          <section>
            <h2>${escapeHtml(section.heading)}</h2>
            <p>${escapeHtml(section.body)}</p>
            ${section.bullets ? `<ul>${section.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>` : ''}
          </section>`
      )
      .join('')}
    ${
      products.length
        ? `<h2>Products that fit this guide</h2><p class="small">Stored Findora prices. Check the current price, variant and delivery on Amazon before buying.</p>${productCardsHtml(products)}`
        : ''
    }
    ${
      relatedCollections.length
        ? `<h2>Shop the shortlist</h2><div class="links">${relatedCollections
            .map(
              (collection) => `<a class="link-card" href="/collections/${collection.slug}"><span class="meta">${escapeHtml(collection.eyebrow)}</span><h3>${escapeHtml(collection.title)}</h3><span class="small">${escapeHtml(collection.description)}</span></a>`
            )
            .join('')}</div>`
        : ''
    }
    <h2>Related Findora pages</h2>
    <div class="links">${guide.relatedLinks
      .map((link) => `<a class="link-card" href="${escapeHtml(link.path)}"><h3>${escapeHtml(link.label)}</h3></a>`)
      .join('')}</div>
    <h2>More buying guides</h2>
    <div class="links">${guidePages
      .filter((item) => item.slug !== guide.slug)
      .slice(0, 6)
      .map((item) => `<a class="link-card" href="/guides/${item.slug}"><span class="meta">${escapeHtml(item.eyebrow)}</span><h3>${escapeHtml(item.title)}</h3></a>`)
      .join('')}</div>
    <h2>Questions</h2>
    ${guide.faqs
      .map(
        (faq) => `<div class="faq"><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></div>`
      )
      .join('')}
  `;
  return pageShell({
    base,
    title: guide.title,
    description: guide.description,
    path,
    type: 'article',
    image: products[0]?.image,
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        mainEntityOfPage: `${base}${path}`,
        inLanguage: 'en-IN',
        dateModified: '2026-12-17',
        ...(products[0]?.image ? { image: products[0].image } : {}),
        author: { '@type': 'Organization', name: 'Findora', url: base },
        publisher: { '@type': 'Organization', name: 'Findora', url: base, logo: { '@type': 'ImageObject', url: `${base}/og-image.png` } },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      breadcrumbJsonLd(base, [
        { name: 'Home', path: '/' },
        { name: 'Buying guides', path: '/guides' },
        { name: guide.title, path },
      ]),
    ],
  });
}

interface CollectionProduct {
  name: string;
  brand?: string;
  category?: string;
  slug: string;
  image: string;
  price: number;
  originalPrice?: number;
  score: number;
  discount: number;
}

async function loadCollectionProducts(
  getFeedDb: () => Promise<any>,
  collection: CollectionPage
): Promise<CollectionProduct[]> {
  const db = await getFeedDb();
  if (!db) return [];
  const { collection: firestoreCollection, getDocs, query, where } = await import('firebase/firestore');
  const [productSnap, offerSnap] = await Promise.all([
    getDocs(query(firestoreCollection(db, 'products'), where('published', '==', true))),
    getDocs(firestoreCollection(db, 'offers')),
  ]);

  const offersByProduct = new Map<string, any>();
  offerSnap.forEach((doc: any) => {
    const offer = doc.data();
    if (offer?.productId && !offersByProduct.has(offer.productId)) {
      offersByProduct.set(offer.productId, offer);
    }
  });

  const allowedCategories = new Set(collection.categories.map((category) => category.toLowerCase()));
  const products: CollectionProduct[] = [];

  productSnap.forEach((doc: any) => {
    const product = doc.data();
    const offer = offersByProduct.get(product.id || doc.id);
    const image = Array.isArray(product.images) ? product.images[0] : product.image;
    const price = typeof offer?.price === 'number' ? offer.price : Number(offer?.price);
    if (
      product.published !== true ||
      !product.slug ||
      !product.name ||
      !image ||
      typeof image !== 'string' ||
      !/^https?:\/\//.test(image) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      price > collection.maxPrice
    ) {
      return;
    }

    const titleText = `${product.name} ${product.brand || ''}`.toLowerCase();
    const categoryText = String(product.category || '').toLowerCase();
    const descriptionText = `${product.shortDescription || ''} ${product.description || ''}`.toLowerCase();
    const allText = `${titleText} ${categoryText} ${descriptionText}`;
    // Word-boundary matching: plain substring excludes misfired
    // ('men ' matched 'Women ', 'pet' matched 'carpet'/'snippet'),
    // silently dropping valid products from collections.
    const excluded = collection.excludeKeywords.some((keyword) => {
      const kw = keyword.toLowerCase().trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${kw}`).test(allText);
    });
    if (excluded) {
      return;
    }

    let score = allowedCategories.has(categoryText) ? 2 : 0;
    for (const keyword of collection.keywords) {
      const term = keyword.toLowerCase();
      if (titleText.includes(term)) score += 5;
      else if (categoryText.includes(term)) score += 2;
      else if (descriptionText.includes(term)) score += 1;
    }
    if (score < 5) return;

    const originalPrice =
      typeof offer.originalPrice === 'number' && offer.originalPrice > price
        ? offer.originalPrice
        : undefined;
    const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
    products.push({
      name: product.name,
      brand: product.brand,
      category: product.category,
      slug: product.slug,
      image,
      price,
      originalPrice,
      score,
      discount,
    });
  });

  const deduped = new Map<string, CollectionProduct>();
  for (const product of products) {
    const key = product.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const existing = deduped.get(key);
    if (
      !existing ||
      product.score > existing.score ||
      (product.score === existing.score && product.price < existing.price)
    ) {
      deduped.set(key, product);
    }
  }

  // Second pass: the same listing imported twice can carry slightly
  // different titles (so the name key above misses it) while reusing the
  // exact product image. One card per image keeps landing pages from
  // showing the same product twice at two prices.
  const byImage = new Map<string, CollectionProduct>();
  for (const product of deduped.values()) {
    const existing = byImage.get(product.image);
    if (
      !existing ||
      product.score > existing.score ||
      (product.score === existing.score && product.price < existing.price)
    ) {
      byImage.set(product.image, product);
    }
  }

  return [...byImage.values()]
    .sort((a, b) => b.score - a.score || b.discount - a.discount || a.price - b.price)
    .slice(0, 36);
}

function formatPrice(price: number): string {
  return `₹${Math.round(price).toLocaleString('en-IN')}`;
}

function productCardsHtml(products: CollectionProduct[]): string {
  return `<div class="grid">${products
    .map((product) => {
      const productPath = `/product/${product.slug}`;
      return `
            <a class="card" href="${escapeHtml(productPath)}">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
              <span class="card-body">
                <span class="meta">${escapeHtml(product.brand || product.category || 'Findora pick')}</span>
                <h3>${escapeHtml(product.name)}</h3>
                <span><span class="price">${formatPrice(product.price)}</span>${
                  product.originalPrice
                    ? `<span class="mrp">${formatPrice(product.originalPrice)}</span>`
                    : ''
                }</span>
                <span class="small">Stored Findora price. Check current price on Amazon.</span>
                <span class="cta">View product</span>
              </span>
            </a>`;
    })
    .join('')}</div>`;
}

function renderCollection(
  base: string,
  collection: CollectionPage,
  products: CollectionProduct[]
): string {
  const path = `/collections/${collection.slug}`;
  const relatedGuides = collection.relatedGuides
    .map((slug) => guideBySlug.get(slug))
    .filter(Boolean) as GuidePage[];
  const productCards = products.length
    ? productCardsHtml(products)
    : `<div class="notice">This shortlist is being refreshed. Browse <a href="/deals">current deals</a> or <a href="/categories">all categories</a> meanwhile.</div>`;

  const collectionFaqs = [
    {
      question: `Are these products really under ${formatPrice(collection.maxPrice)}?`,
      answer: `Every product on this list was stored on Findora at or under ${formatPrice(collection.maxPrice)}. Amazon prices, coupons and variants change often, so confirm the current payable price on Amazon before ordering.`,
    },
    ...collection.buyingTips.map((tip, i) => ({
      question: ['What should I check before ordering?', 'Any sizing or compatibility checks?', 'How do I avoid a wrong purchase?'][i] || 'What else should I check?',
      answer: tip,
    })),
  ];
  const body = `
    ${crumbsHtml([{ name: 'Home', path: '/' }, { name: 'Collections', path: '/collections' }, { name: collection.title, path }])}
    <p class="eyebrow">${escapeHtml(collection.eyebrow)}</p>
    <h1>${escapeHtml(collection.title)}</h1>
    <p class="intro">${escapeHtml(collection.intro)}</p>
    ${shareLinks(base, path, collection.title, collection.slug)}
    <div class="notice"><strong>How to use this list:</strong> prices below are Findora snapshots at or under ${formatPrice(collection.maxPrice)} when listed. Amazon prices, coupons, variants and availability can change, so confirm before buying. Findora may earn a commission from qualifying purchases at no extra cost to you.</div>
    <h2>Shortlist</h2>
    ${productCards}
    <h2>Before you buy</h2>
    <ul>${collection.buyingTips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>
    ${
      relatedGuides.length
        ? `<h2>Read before ordering</h2><div class="links">${relatedGuides
            .map(
              (guide) => `<a class="link-card" href="/guides/${guide.slug}"><span class="meta">${escapeHtml(guide.eyebrow)}</span><h3>${escapeHtml(guide.title)}</h3><span class="small">${escapeHtml(guide.description)}</span></a>`
            )
            .join('')}</div>`
        : ''
    }
    <h2>Questions</h2>
    ${collectionFaqs.map((faq) => `<div class="faq"><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></div>`).join('')}
    <h2>More Findora lists</h2>
    <div class="links">${collectionPages
      .filter((item) => item.slug !== collection.slug)
      .map(
        (item) => `<a class="link-card" href="/collections/${item.slug}"><span class="meta">${escapeHtml(item.eyebrow)}</span><h3>${escapeHtml(item.title)}</h3></a>`
      )
      .join('')}</div>
  `;

  return pageShell({
    base,
    title: collection.title,
    description: collection.description,
    path,
    image: products[0]?.image,
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: collection.title,
        description: collection.description,
        url: `${base}${path}`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: products.length,
          itemListElement: products.slice(0, 20).map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: product.name,
            url: `${base}/product/${product.slug}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: collectionFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      breadcrumbJsonLd(base, [
        { name: 'Home', path: '/' },
        { name: 'Collections', path: '/collections' },
        { name: collection.title, path },
      ]),
    ],
  });
}

function renderIndex(
  base: string,
  kind: 'guides' | 'collections'
): string {
  const isGuides = kind === 'guides';
  const title = isGuides ? 'Buying Guides: Budget Shopping in India' : 'Budget Collections Under ₹499 & ₹999 in India';
  const description = isGuides
    ? 'Buying guides for Indian students and budget shoppers: hostel essentials, desk setup under ₹1,000, earbuds under ₹1,000, power banks and fake Amazon discounts.'
    : 'Budget collections under ₹499 and ₹999 in India: hostel essentials, desk setup, kitchen organiser, gifts, home decor, wedding jewellery and ethnic fashion.';
  const cards = isGuides
    ? guidePages.map(
        (guide) => `<a class="link-card" href="/guides/${guide.slug}"><span class="meta">${escapeHtml(guide.eyebrow)}</span><h3>${escapeHtml(guide.title)}</h3><span class="small">${escapeHtml(guide.description)}</span></a>`
      )
    : collectionPages.map(
        (collection) => `<a class="link-card" href="/collections/${collection.slug}"><span class="meta">${escapeHtml(collection.eyebrow)}</span><h3>${escapeHtml(collection.title)}</h3><span class="small">${escapeHtml(collection.description)}</span></a>`
      );
  return pageShell({
    base,
    title,
    description,
    path: `/${kind}`,
    body: `
      <p class="eyebrow">${isGuides ? 'Buying guides' : 'Collections'}</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="intro">${escapeHtml(description)}</p>
      ${shareLinks(base, `/${kind}`, title, kind)}
      <div class="links">${cards.join('')}</div>
    `,
    jsonLd: [
      breadcrumbJsonLd(base, [
        { name: 'Home', path: '/' },
        { name: title, path: `/${kind}` },
      ]),
    ],
  });
}

function renderNotFound(base: string, path: string): string {
  return pageShell({
    base,
    title: 'Page Not Found',
    description: 'The Findora page you followed does not exist. Browse collections, buying guides and current deals instead.',
    path,
    noIndex: true,
    body: `
      <p class="eyebrow">404</p>
      <h1>Page not found</h1>
      <p class="intro">That list or guide is not available. Start with a current collection or buying guide.</p>
      <div class="links">
        <a class="link-card" href="/collections"><h3>Browse collections</h3></a>
        <a class="link-card" href="/guides"><h3>Read buying guides</h3></a>
        <a class="link-card" href="/deals"><h3>See deals</h3></a>
        <a class="link-card" href="/products"><h3>All products</h3></a>
      </div>
    `,
  });
}

export function registerGrowthPageRoutes(app: any, getFeedDb: () => Promise<any>) {
  app.get('/guides', (req: any, res: any) => {
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.type('html').send(renderIndex(baseUrl(req), 'guides'));
  });

  app.get('/guides/:slug', async (req: any, res: any) => {
    const guide = guideBySlug.get(req.params.slug);
    if (!guide) {
      return res.status(404).type('html').send(renderNotFound(baseUrl(req), req.path));
    }
    let products: CollectionProduct[] = [];
    const related = guide.relatedCollections
      .map((slug) => collectionBySlug.get(slug))
      .find(Boolean) as CollectionPage | undefined;
    if (related) {
      try {
        products = (await loadCollectionProducts(getFeedDb, related)).slice(0, 12);
      } catch (error) {
        console.error('[GUIDE PAGE PRODUCTS ERROR]', error);
      }
    }
    res.setHeader(
      'Cache-Control',
      products.length
        ? 'public, s-maxage=3600, stale-while-revalidate=86400'
        : 'public, s-maxage=300, stale-while-revalidate=3600'
    );
    return res.type('html').send(renderGuide(baseUrl(req), guide, products));
  });

  app.get('/collections', (req: any, res: any) => {
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.type('html').send(renderIndex(baseUrl(req), 'collections'));
  });

  app.get('/collections/:slug', async (req: any, res: any) => {
    const collection = collectionBySlug.get(req.params.slug);
    if (!collection) {
      return res.status(404).type('html').send(renderNotFound(baseUrl(req), req.path));
    }
    try {
      const products = await loadCollectionProducts(getFeedDb, collection);
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      return res.type('html').send(renderCollection(baseUrl(req), collection, products));
    } catch (error) {
      console.error('[COLLECTION PAGE ERROR]', error);
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
      return res.type('html').send(renderCollection(baseUrl(req), collection, []));
    }
  });
}
