import React from 'react';
import { SEOHead } from '../../components/common/SEOHead';
import { HeroSection } from '../../components/public/HeroSection';
import { CategoryShowcase } from '../../components/public/CategoryShowcase';
import { TrendingProducts } from '../../components/public/TrendingProducts';
import { StoreBannerStrip } from '../../components/public/StoreBannerStrip';
import { BestDealsSection } from '../../components/public/BestDealsSection';
import { EditorialBanners } from '../../components/public/EditorialBanners';
import { WhyFindoraSection } from '../../components/public/WhyFindoraSection';
import { ComparisonHighlight } from '../../components/public/ComparisonHighlight';
import { RecentlyAdded } from '../../components/public/RecentlyAdded';
import { collectionPages } from '../../data/growthPages';

interface HomePageProps {
  onNavigate: (route: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div>
      {/* Sections carry their own vertical padding. */}
      <SEOHead
        title="Findora — We Search. You Shop."
        description="Budget product lists, buying guides and Amazon India deals for students and smart shoppers. Prices can change, so check before buying."
        canonicalPath="/"
        isHomePage={true}
      />
      <HeroSection onNavigate={onNavigate} />
      {/* Big categories sit right below the hero now (Amazon-style cards
          with real products inside). The Spotlight carousel (LiveEngine)
          and the small PopularCategories chip row were removed — the
          homepage stays clean and the categories carry the top. */}
      <CategoryShowcase onNavigate={onNavigate} />
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-slate-500">
          Start with a list
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4 mt-3 mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Useful collections, not endless scrolling
          </h2>
          <a href="/collections" className="font-bold underline underline-offset-4">
            View all collections
          </a>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collectionPages.map((collection) => (
            <a
              key={collection.slug}
              href={`/collections/${collection.slug}`}
              className="block border border-slate-200 bg-slate-900/[0.03] p-5 hover:border-black/60 transition-colors"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500">
                {collection.eyebrow}
              </p>
              <h3 className="text-lg font-bold text-slate-900 mt-2 mb-2">{collection.title}</h3>
              <p className="text-sm text-slate-600">{collection.description}</p>
            </a>
          ))}
        </div>
      </section>
      <TrendingProducts onNavigate={onNavigate} />
      <StoreBannerStrip onNavigate={onNavigate} />
      <BestDealsSection onNavigate={onNavigate} />
      <EditorialBanners onNavigate={onNavigate} />
      <ComparisonHighlight onNavigate={onNavigate} />
      <RecentlyAdded onNavigate={onNavigate} />
      <WhyFindoraSection />
    </div>
  );
};
