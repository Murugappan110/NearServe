import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { CITIES, MOCK_PROVIDERS, SERVICE_CATEGORIES } from '../data/mockData';
import type { CityName, ServiceCategory } from '../types';
import { formatINR } from '../utils/formatters';
import { ProviderCard } from '../components/common/ProviderCard';

type SortOption = 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'distance';

const PINCODE_CITY_PREFIXES: { prefix: string; city: CityName }[] = [
  { prefix: '600', city: 'Chennai' },
  { prefix: '560', city: 'Bengaluru' },
  { prefix: '500', city: 'Hyderabad' },
  { prefix: '641', city: 'Coimbatore' },
];

function matchLocationFilter(
  provider: (typeof MOCK_PROVIDERS)[number],
  rawLocation: string
): boolean {
  const loc = rawLocation.trim().toLowerCase();
  if (!loc || loc === 'all') return true;
  if (/^\d{3,6}$/.test(loc)) {
    const matchedCity = PINCODE_CITY_PREFIXES.find((p) => loc.startsWith(p.prefix));
    if (matchedCity) {
      return provider.city === matchedCity.city;
    }
  }
  return (
    provider.city.toLowerCase().includes(loc) ||
    provider.neighborhood.toLowerCase().includes(loc) ||
    provider.location.toLowerCase().includes(loc)
  );
}

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const category: ServiceCategory | 'All' =
    (searchParams.get('category') as ServiceCategory | null) || 'All';
  const rawLocation = searchParams.get('location') ?? '';
  const matchedPresetCity = CITIES.find(
    (c) => c.toLowerCase() === rawLocation.trim().toLowerCase()
  );
  const city: CityName | 'All' = matchedPresetCity ?? 'All';
  const hasFreeTextLocation = Boolean(rawLocation.trim()) && !matchedPresetCity;
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateUrlParams = (next: {
    q?: string;
    category?: string;
    location?: string;
  }) => {
    const params = new URLSearchParams();
    const finalQ = next.q !== undefined ? next.q : query;
    const finalCat = next.category !== undefined ? next.category : category;
    const finalLoc = next.location !== undefined ? next.location : rawLocation;
    if (finalQ.trim()) params.set('q', finalQ.trim());
    if (finalCat !== 'All') params.set('category', finalCat);
    if (finalLoc && finalLoc !== 'All') params.set('location', finalLoc);
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    setMinRating(0);
    setMaxPrice(1500);
    setSortBy('popular');
    setSearchParams({}, { replace: true });
  };

  const filteredProviders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_PROVIDERS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (rawLocation.trim() && !matchLocationFilter(p, rawLocation)) return false;
      if (p.rating < minRating) return false;
      if (p.startingPrice > maxPrice) return false;
      if (q) {
        const haystack = [
          p.name,
          p.title,
          p.category,
          p.location,
          p.description,
          ...p.skills,
          ...p.services.map((s) => s.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
        case 'price-asc':
          return a.startingPrice - b.startingPrice;
        case 'price-desc':
          return b.startingPrice - a.startingPrice;
        case 'distance':
          return a.distanceKm - b.distanceKm;
        case 'popular':
        default:
          return b.reviewsCount - a.reviewsCount;
      }
    });
  }, [query, category, rawLocation, minRating, maxPrice, sortBy]);

  const activeFiltersCount =
    (category !== 'All' ? 1 : 0) +
    (rawLocation.trim() && rawLocation !== 'All' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxPrice < 1500 ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => updateUrlParams({ category: 'All' })}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
              category === 'All'
                ? 'bg-[#3157D5] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>All Services</span>
            <span className="text-xs opacity-75">{MOCK_PROVIDERS.length}</span>
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => updateUrlParams({ category: cat.name })}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${
                category === cat.name
                  ? 'bg-[#3157D5] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-75">
                {MOCK_PROVIDERS.filter((p) => p.category === cat.name).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="pt-5 border-t border-slate-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          City / Location
        </h3>
        <select
          aria-label="Filter by city"
          value={city}
          onChange={(e) => {
            updateUrlParams({ location: e.target.value });
          }}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#3157D5]"
        >
          <option value="All">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {hasFreeTextLocation && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-[#3157D5]">
            <span className="truncate">Area / Pin: {rawLocation}</span>
            <button
              type="button"
              onClick={() => updateUrlParams({ location: 'All' })}
              aria-label="Clear area filter"
              className="hover:text-rose-600 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Minimum Rating */}
      <div className="pt-5 border-t border-slate-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Minimum Rating
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Any', value: 0 },
            { label: '4.7+', value: 4.7 },
            { label: '4.9+', value: 4.9 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMinRating(opt.value)}
              className={`py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center justify-center gap-1 ${
                minRating === opt.value
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {opt.value > 0 && (
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              )}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Max Starting Price
          </h3>
          <span className="text-xs font-bold text-[#3157D5]">
            {maxPrice >= 1500 ? 'Any' : formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={300}
          max={1500}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#3157D5] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 mt-1">
          <span>₹300</span>
          <span>₹900</span>
          <span>₹1,500+</span>
        </div>
      </div>

      {activeFiltersCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900">
              Explore Local Services
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Discover verified technicians, tutors, and home specialists across Indian cities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => updateUrlParams({ q: e.target.value })}
                placeholder="Search service, skill, or pro..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#3157D5] shadow-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateUrlParams({ q: '' })}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <Link
              to="/map"
              className="px-4 py-2.5 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 hover:bg-cyan-100 text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              Map View
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm sticky top-24">
            {FilterPanel}
          </aside>

          {/* Main Results Area */}
          <div className="lg:col-span-9">
            {/* Toolbar */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#3157D5] text-white text-[10px]">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>
                <p className="text-sm text-slate-600">
                  Showing{' '}
                  <span className="font-bold text-slate-900">
                    {filteredProviders.length}
                  </span>{' '}
                  {filteredProviders.length === 1 ? 'professional' : 'professionals'}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <select
                  aria-label="Sort professionals"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#3157D5]"
                >
                  <option value="popular">Sort: Most Popular</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="price-asc">Sort: Price Low to High</option>
                  <option value="price-desc">Sort: Price High to Low</option>
                  <option value="distance">Sort: Nearest First</option>
                </select>

                <div className="hidden sm:flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-white text-[#3157D5] shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-lg transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white text-[#3157D5] shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Filters Drawer */}
            {mobileFiltersOpen && (
              <div className="lg:hidden rounded-2xl bg-white border border-slate-200 p-5 mb-5 shadow-sm">
                {FilterPanel}
              </div>
            )}

            {/* Results Grid / List or Empty State */}
            {filteredProviders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#3157D5] flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  No matching professionals found
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Try widening your price range, clearing the search text, or checking another city.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold hover:bg-[#2545B5] transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'
                    : 'flex flex-col gap-4'
                }
              >
                {filteredProviders.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    variant={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
