import React from 'react';
import { SEOHead } from '../../components/common/SEOHead';
import { collectionPages, guidePages } from '../../data/growthPages';

export function BlogPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <SEOHead
        title="Buying Guides & Blog | Findora"
        description="Practical buying guides for budget tech, hostel essentials, desk setups and smarter Amazon India shopping."
        canonicalPath="/blog"
      />
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
        Findora guides
      </p>
      <h1 className="text-4xl font-extrabold text-slate-900 mt-3 mb-3">Buying Guides & Blog</h1>
      <p className="text-slate-600 mb-10 max-w-3xl">
        Practical guides and shortlists for students and budget shoppers. Prices can change on
        Amazon, so use these pages to decide what to check, then confirm the current price and
        variant before buying.
      </p>

      <h2 className="text-2xl font-extrabold text-slate-900 mb-4">Start with a collection</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-14">
        {collectionPages.map((collection) => (
          <a
            key={collection.slug}
            href={`/collections/${collection.slug}`}
            className="block p-5 bg-slate-900/[0.03] border border-slate-200 hover:border-black/60 transition-colors"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
              {collection.eyebrow}
            </p>
            <h3 className="text-lg font-bold text-slate-900 mt-2 mb-2">{collection.title}</h3>
            <p className="text-sm text-slate-600">{collection.description}</p>
          </a>
        ))}
      </div>

      <h2 className="text-2xl font-extrabold text-slate-900 mb-4">Buying guides</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {guidePages.map((guide) => (
          <a
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="block p-5 bg-white border border-slate-200 hover:border-black/60 transition-colors"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
              {guide.eyebrow}
            </p>
            <h3 className="text-lg font-bold text-slate-900 mt-2 mb-2">{guide.title}</h3>
            <p className="text-sm text-slate-600">{guide.description}</p>
          </a>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate('/deals')}
          className="px-5 py-3 bg-black text-white font-semibold text-sm"
        >
          See current deals
        </button>
        <button
          onClick={() => onNavigate('/categories')}
          className="px-5 py-3 border border-black font-semibold text-sm"
        >
          Browse categories
        </button>
      </div>
    </div>
  );
}
