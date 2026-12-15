import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { MOCK_PROVIDERS } from '../data/mockData';
import { useApp } from '../context/useApp';
import { formatINR } from '../utils/formatters';
import { Avatar } from '../components/common/Avatar';
import { CategoryIcon } from '../components/common/CategoryIcon';

export const ProviderProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useApp();

  const provider = MOCK_PROVIDERS.find((p) => p.id === id);

  if (!provider) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Professional not found
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          The profile you are looking for may have moved or been removed.
        </p>
        <Link
          to="/explore"
          className="mt-5 px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Back to Explore Services
        </Link>
      </div>
    );
  }

  const favored = isFavorite(provider.id);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#3157D5] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to results
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Left Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Hero Profile Card */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <Avatar
                    src={provider.profileImage}
                    name={provider.name}
                    online={provider.online}
                    className="w-24 h-24 rounded-3xl"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                        {provider.name}
                      </h1>
                      {provider.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 text-xs font-semibold text-cyan-700">
                          <BadgeCheck className="w-4 h-4 text-cyan-600" />
                          Verified Pro
                        </span>
                      )}
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 mt-1 font-medium">
                      {provider.title}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 font-semibold text-[#3157D5]">
                        <CategoryIcon category={provider.category} className="w-3.5 h-3.5" />
                        {provider.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        {provider.rating.toFixed(1)}
                        <span className="font-normal text-slate-500">
                          ({provider.reviewsCount} reviews)
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {provider.location}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(provider.id)}
                  className={`self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    favored
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-rose-200 hover:text-rose-600'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favored ? 'fill-rose-500' : ''}`} />
                  {favored ? 'Saved' : 'Save'}
                </button>
              </div>

              {/* Quick Stats Strip */}
              <div className="mt-7 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <span className="text-xs text-slate-500 block">Experience</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 inline-flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-[#3157D5]" />
                    {provider.experienceYears} Years
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <span className="text-xs text-slate-500 block">Completed Jobs</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {provider.completedJobs}+
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <span className="text-xs text-slate-500 block">Distance</span>
                  <span className="text-base font-bold text-slate-900 mt-0.5 block">
                    {provider.distanceKm} km away
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <span className="text-xs text-slate-500 block">Response</span>
                  <span className="text-base font-bold text-emerald-700 mt-0.5 block">
                    {provider.online ? 'Active Now' : 'Within 1 hr'}
                  </span>
                </div>
              </div>
            </div>

            {/* Biography & Skills */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-xl font-bold text-slate-900">
                About {provider.name.split(' ')[0]}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {provider.description}
              </p>

              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mt-6 mb-3">
                Skills & Expertise
              </h3>
              <div className="flex flex-wrap gap-2">
                {provider.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3157D5]" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Services Offered & Pricing */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Services & Transparent Pricing
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select any service to book directly with {provider.name.split(' ')[0]}.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {provider.services.map((srv) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl border border-slate-200/80 hover:border-[#3157D5]/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {srv.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        {srv.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-2 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        Est. duration: {srv.duration}
                      </span>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="text-lg font-extrabold text-slate-900">
                        {formatINR(srv.price)}
                      </span>
                      <Link
                        to={`/book/${provider.id}?service=${srv.id}`}
                        className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-[#3157D5] text-[#3157D5] hover:text-white text-xs font-semibold transition-colors"
                      >
                        Select Service
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Availability */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
                Availability Schedule
              </h2>
              <div className="space-y-3">
                {provider.availability.map((av) => (
                  <div
                    key={av.day}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span className="text-sm font-bold text-slate-800 min-w-[110px]">
                      {av.day}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {av.slots.map((slot) => (
                        <span
                          key={slot}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-600"
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Customer Reviews ({provider.reviewsCount})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verified ratings from local customers in {provider.city}
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 border border-amber-200/70">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="font-display text-lg font-extrabold text-amber-900">
                    {provider.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-amber-700">/ 5.0</span>
                </div>
              </div>

              <div className="space-y-4">
                {provider.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-slate-50/80 border border-slate-100 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {rev.authorName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {rev.authorLocation} · {rev.serviceBooked}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 border border-slate-200 text-xs font-bold text-slate-800">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating.toFixed(1)}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{rev.date}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-lg shadow-slate-200/50">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs font-medium text-slate-500">
                    Starting price
                  </span>
                  <p className="font-display text-3xl font-extrabold text-slate-900">
                    {formatINR(provider.startingPrice)}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  Available Today
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">{provider.responseTime}</p>

              <div className="mt-6 space-y-3">
                <Link
                  to={`/book/${provider.id}`}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold shadow-md shadow-[#3157D5]/25 transition-all flex items-center justify-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Book Appointment
                </Link>

                <Link
                  to={`/messages/${provider.id}`}
                  className="w-full py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#3157D5]" />
                  Chat with Provider
                </Link>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span>Background & ID verified by NearServe</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Free cancellation up to 2 hours prior</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#3157D5] shrink-0" />
                  <span>Pay securely after service inspection</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
