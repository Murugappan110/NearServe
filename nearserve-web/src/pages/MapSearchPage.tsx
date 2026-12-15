import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Navigation, Search, Star } from 'lucide-react';
import { CITIES, MOCK_PROVIDERS, SERVICE_CATEGORIES } from '../data/mockData';
import type { CityName, ServiceCategory } from '../types';
import { formatINR } from '../utils/formatters';
import { Avatar } from '../components/common/Avatar';
import { MapView } from '../components/common/MapView';

export const MapSearchPage: React.FC = () => {
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<CityName | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(
    MOCK_PROVIDERS[0].id
  );

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const filteredProviders = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    return MOCK_PROVIDERS.filter((p) => {
      if (selectedCity !== 'All' && p.city !== selectedCity) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (q) {
        const match = `${p.location} ${p.neighborhood} ${p.city} ${p.name} ${p.category}`
          .toLowerCase()
          .includes(q);
        if (!match) return false;
      }
      return true;
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [locationQuery, selectedCity, selectedCategory]);

  const handleMarkerSelect = (providerId: string) => {
    setSelectedProviderId(providerId);
    const cardEl = cardRefs.current[providerId];
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-6 lg:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Filter Bar */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                Nearby Professionals Map
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Click any price marker on the map to highlight the matching professional.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="Search neighborhood (e.g. Adyar)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#3157D5]"
                />
              </div>

              <select
                aria-label="Filter city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value as CityName | 'All')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#3157D5]"
              >
                <option value="All">All Cities</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#3157D5] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-[#3157D5] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Split Pane: List + Interactive Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Provider List */}
          <div className="lg:col-span-5 space-y-3 lg:max-h-[640px] lg:overflow-y-auto lg:pr-1.5">
            {filteredProviders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-800">No pros in this area</p>
                <p className="text-xs text-slate-500 mt-1">
                  Try clearing your neighborhood search or selecting All Cities.
                </p>
              </div>
            ) : (
              filteredProviders.map((pro) => {
                const isSelected = pro.id === selectedProviderId;
                return (
                  <div
                    key={pro.id}
                    ref={(el) => {
                      cardRefs.current[pro.id] = el;
                    }}
                    onClick={() => setSelectedProviderId(pro.id)}
                    className={`cursor-pointer rounded-2xl bg-white border p-4 transition-all ${
                      isSelected
                        ? 'border-[#3157D5] ring-2 ring-[#3157D5]/20 shadow-md'
                        : 'border-slate-200/80 hover:border-[#3157D5]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <Avatar
                          src={pro.profileImage}
                          name={pro.name}
                          online={pro.online}
                          className="w-12 h-12 rounded-xl"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-bold text-slate-900 text-sm truncate">
                              {pro.name}
                            </h3>
                            {pro.verified && (
                              <BadgeCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#3157D5]">
                            {pro.category}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              {pro.rating.toFixed(1)} ({pro.reviewsCount})
                            </span>
                            <span className="inline-flex items-center gap-1 text-cyan-700 font-medium">
                              <Navigation className="w-3 h-3" />
                              {pro.distanceKm} km away
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-500 truncate">
                            {pro.location}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-slate-400 block">From</span>
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatINR(pro.startingPrice)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <Link
                        to={`/providers/${pro.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        Profile
                      </Link>
                      <Link
                        to={`/book/${pro.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="px-3.5 py-1.5 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-xs font-semibold transition-colors"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Map Container */}
          <div className="lg:col-span-7 h-[520px] lg:h-[640px] lg:sticky lg:top-24">
            <MapView
              providers={filteredProviders}
              selectedProviderId={selectedProviderId}
              onSelectProvider={handleMarkerSelect}
              activeCity={selectedCity}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
