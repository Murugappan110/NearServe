import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Clock,
  IndianRupee,
  MapPin,
  MessageSquareText,
  Quote,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  CITIES,
  MOCK_PROVIDERS,
  SERVICE_CATEGORIES,
  TESTIMONIALS,
} from '../data/mockData';
import { formatINR } from '../utils/formatters';
import { Avatar } from '../components/common/Avatar';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { ProviderCard } from '../components/common/ProviderCard';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [locationQuery, setLocationQuery] = useState<string>('');
  const [serviceQuery, setServiceQuery] = useState<string>('');

  const popularCategories = SERVICE_CATEGORIES.filter((c) => c.popular);
  const topRatedProviders = [...MOCK_PROVIDERS]
    .sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
    .slice(0, 6);

  const locationSuggestions = Array.from(
    new Set([
      ...CITIES,
      ...MOCK_PROVIDERS.map((p) => p.neighborhood),
      '600020 (Adyar, Chennai)',
      '560038 (Indiranagar, Bengaluru)',
      '500081 (Madhapur, Hyderabad)',
      '641002 (RS Puram, Coimbatore)',
    ])
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceQuery.trim()) params.set('q', serviceQuery.trim());
    const cleanedLoc = locationQuery.trim().replace(/\s*\(.*\)$/, '');
    if (cleanedLoc) params.set('location', cleanedLoc);
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F8FAFC] to-[#F8FAFC] pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-200/70">
        {/* Decorative Blurs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#3157D5]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-12 right-0 w-80 h-80 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy & Search */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 border border-cyan-200/80 px-3.5 py-1.5 text-xs font-semibold text-cyan-800 mb-5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
                <span>Trusted across Chennai, Bengaluru, Hyderabad & Coimbatore</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Find Trusted Professionals{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3157D5] to-cyan-500">
                  Near You.
                </span>
              </h1>

              <p className="mt-5 text-lg sm:text-xl text-slate-600 max-w-xl leading-relaxed">
                Quality local services, just around the corner. Compare ratings,
                upfront INR pricing, and book verified experts in under 60 seconds.
              </p>

              {/* Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 p-2 rounded-2xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/70 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 sm:w-56 border-b sm:border-b-0 sm:border-r border-slate-100">
                  <MapPin className="w-5 h-5 text-[#3157D5] shrink-0" />
                  <input
                    type="text"
                    list="nearserve-location-suggestions"
                    aria-label="Location, neighborhood, city, or pincode"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="City, area, or pincode"
                    className="w-full bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                  <datalist id="nearserve-location-suggestions">
                    {locationSuggestions.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>
                </div>

                <div className="flex items-center gap-2.5 px-3.5 py-2.5 flex-1">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={serviceQuery}
                    onChange={(e) => setServiceQuery(e.target.value)}
                    placeholder="Search electrician, AC repair, tutor, cleaning..."
                    className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold shadow-md shadow-[#3157D5]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Suggestions */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-600">Popular:</span>
                {['AC Repair', 'Electrician', 'Home Cleaning', 'Plumber', 'Tutor'].map(
                  (tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        navigate(`/explore?category=${encodeURIComponent(tag)}`)
                      }
                      className="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-[#3157D5] hover:text-[#3157D5] transition-colors font-medium"
                    >
                      {tag}
                    </button>
                  )
                )}
                <Link
                  to="/map"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 hover:bg-cyan-100 transition-colors font-semibold"
                >
                  <MapPin className="w-3 h-3" />
                  Explore Map
                </Link>
              </div>

              {/* Trust Stats */}
              <div className="mt-9 pt-7 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-display text-2xl font-extrabold text-slate-900">
                    1,200+
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Verified Experts</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-slate-900">
                    4.85 ★
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Avg. Service Rating</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-slate-900">
                    45 min
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Avg. Arrival Time</p>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5 relative"
            >
              <div className="relative rounded-3xl bg-gradient-to-br from-[#3157D5] via-[#2B4EC6] to-cyan-600 p-6 sm:p-8 text-white shadow-2xl shadow-[#3157D5]/25 overflow-hidden">
                <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
                <div className="absolute -left-10 -bottom-12 w-44 h-44 rounded-full bg-cyan-300/20 blur-2xl" />

                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-cyan-200">
                      Live Availability
                    </span>
                    <h3 className="font-display text-xl font-bold mt-1">
                      Pros Ready Today
                    </h3>
                  </div>
                  <div className="px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Online Now
                  </div>
                </div>

                {/* Featured Mini Provider Cards */}
                <div className="relative z-10 mt-6 space-y-3">
                  {topRatedProviders.slice(0, 3).map((pro) => (
                    <Link
                      key={pro.id}
                      to={`/providers/${pro.id}`}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/95 text-slate-900 shadow-lg hover:scale-[1.02] transition-transform"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          src={pro.profileImage}
                          name={pro.name}
                          online={pro.online}
                          className="w-11 h-11 rounded-xl"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="text-sm font-bold truncate">{pro.name}</p>
                            <BadgeCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 truncate">
                            {pro.category} · {pro.neighborhood}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {pro.rating}
                        </span>
                        <p className="text-xs font-bold text-[#3157D5] mt-0.5">
                          {formatINR(pro.startingPrice)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Floating Guarantee Strip */}
                <div className="relative z-10 mt-6 p-3.5 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/15 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-300" />
                    <span>30-Day NearServe Service Warranty</span>
                  </div>
                  <span className="font-semibold text-cyan-200">100% Verified</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#3157D5]">
              Service Categories
            </span>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1.5">
              Popular Local Services
            </h2>
            <p className="text-slate-600 mt-1 text-sm sm:text-base">
              Pick a category to compare top-rated nearby specialists.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3157D5] hover:text-[#2545B5]"
          >
            View all 8 categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {popularCategories.map((cat, idx) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="group block h-full rounded-2xl bg-white border border-slate-200/80 p-5 hover:border-[#3157D5]/50 hover:shadow-lg hover:shadow-slate-200/60 transition-all"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${cat.bgClass} ${cat.colorClass} flex items-center justify-center group-hover:scale-110 transition-transform`}
                >
                  <CategoryIcon category={cat.name} className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-display font-bold text-slate-900 group-hover:text-[#3157D5] transition-colors">
                  {cat.shortLabel}
                </h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                  {cat.tagline}
                </p>
                <p className="mt-3 text-xs font-semibold text-slate-700">
                  From {formatINR(cat.avgPrice)}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Top-Rated Professionals */}
      <section className="py-16 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-600">
                Top Rated Near You
              </span>
              <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1.5">
                Highest-Rated Professionals
              </h2>
              <p className="text-slate-600 mt-1 text-sm sm:text-base">
                Handpicked specialists with consistently stellar customer feedback.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/map"
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#3157D5] hover:text-[#3157D5] transition-colors inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                View on Map
              </Link>
              <Link
                to="/explore"
                className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold hover:bg-[#2545B5] transition-colors inline-flex items-center gap-1.5"
              >
                Explore All
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topRatedProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                showBookNow={false}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How NearServe Works */}
      <section
        id="how-it-works"
        className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3157D5]">
            Simple 3-Step Flow
          </span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            How NearServe Works
          </h2>
          <p className="text-slate-600 mt-2">
            Skip unreliable phone referrals. Discover, compare, and schedule vetted local pros effortlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Search,
              title: 'Search a Service',
              desc: 'Tell us what you need and pick your neighborhood in Chennai, Bengaluru, Hyderabad, or Coimbatore.',
              accent: 'bg-indigo-50 text-[#3157D5]',
            },
            {
              step: '02',
              icon: SlidersHorizontal,
              title: 'Compare Professionals',
              desc: 'Check verified badges, transparent INR prices, customer reviews, and message pros directly before booking.',
              accent: 'bg-cyan-50 text-cyan-600',
            },
            {
              step: '03',
              icon: CalendarCheck,
              title: 'Book Your Service',
              desc: 'Choose a convenient date and time slot, confirm your booking in seconds, and track it in your dashboard.',
              accent: 'bg-emerald-50 text-emerald-600',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative rounded-2xl bg-white border border-slate-200/80 p-7 shadow-sm hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between mb-5">
                <div
                  className={`w-12 h-12 rounded-2xl ${item.accent} flex items-center justify-center`}
                >
                  <item.icon className="w-6 h-6" />
                </div>
                <span className="font-display text-3xl font-extrabold text-slate-100">
                  {item.step}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Choose NearServe */}
      <section className="py-16 bg-gradient-to-br from-slate-900 via-[#1E2B58] to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                The NearServe Standard
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold mt-2 leading-tight">
                Why Households Choose NearServe
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Built from the ground up for reliability, clear upfront pricing, and direct communication with skilled neighborhood pros.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/explore"
                  className="px-5 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold transition-colors"
                >
                  Browse Professionals
                </Link>
                <Link
                  to="/become-provider"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-semibold transition-colors"
                >
                  Join as a Pro
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Verified Professionals',
                  desc: 'Every listed technician undergoes ID, skill, and address verification before going live.',
                },
                {
                  icon: IndianRupee,
                  title: 'Transparent Pricing',
                  desc: 'Upfront ₹ service rates with clear breakdowns—no surprise surge fees after the job.',
                },
                {
                  icon: MessageSquareText,
                  title: 'Customer Reviews',
                  desc: 'Read authentic neighborhood feedback and star ratings from verified completed bookings.',
                },
                {
                  icon: Clock,
                  title: 'Easy Booking',
                  desc: 'Pick exact time slots, message your pro in-app, and reschedule or cancel anytime.',
                },
              ].map((perk) => (
                <div
                  key={perk.title}
                  className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-sm hover:bg-white/10 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-cyan-400/15 text-cyan-300 flex items-center justify-center mb-4">
                    <perk.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {perk.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                    {perk.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#3157D5]">
            Customer Stories
          </span>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-2">
            Loved by Local Families
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-slate-200" />
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  “{t.quote}”
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${t.avatarBg} font-bold text-xs flex items-center justify-center`}
                >
                  {t.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.serviceUsed} · {t.city}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
