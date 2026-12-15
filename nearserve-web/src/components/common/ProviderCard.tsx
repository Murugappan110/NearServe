import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Briefcase,
  Heart,
  MapPin,
  Star,
} from 'lucide-react';
import type { Provider } from '../../types';
import { useApp } from '../../context/useApp';
import { formatINR } from '../../utils/formatters';
import { Avatar } from './Avatar';
import { CategoryIcon } from './CategoryIcon';

interface ProviderCardProps {
  provider: Provider;
  variant?: 'grid' | 'list';
  showBookNow?: boolean;
  highlighted?: boolean;
  onSelect?: () => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  variant = 'grid',
  showBookNow = true,
  highlighted = false,
  onSelect,
}) => {
  const { isFavorite, toggleFavorite } = useApp();
  const favored = isFavorite(provider.id);

  if (variant === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onSelect}
        className={`group rounded-2xl bg-white border transition-all duration-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${
          highlighted
            ? 'border-[#3157D5] ring-2 ring-[#3157D5]/20 shadow-md'
            : 'border-slate-200/80 hover:border-[#3157D5]/40 hover:shadow-lg hover:shadow-slate-200/60'
        }`}
      >
        <div className="flex items-start gap-4 min-w-0">
          <Avatar
            src={provider.profileImage}
            name={provider.name}
            online={provider.online}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/providers/${provider.id}`}
                className="text-base sm:text-lg font-bold text-slate-900 hover:text-[#3157D5] transition-colors truncate"
              >
                {provider.name}
              </Link>
              {provider.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-semibold text-cyan-700 border border-cyan-200/60">
                  <BadgeCheck className="w-3.5 h-3.5 text-cyan-600" />
                  Verified
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-[#3157D5]">
                <CategoryIcon category={provider.category} className="w-3.5 h-3.5" />
                {provider.category}
              </span>
            </div>

            <p className="text-sm text-slate-600 mt-1 line-clamp-1">{provider.title}</p>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {provider.rating.toFixed(1)}
                <span className="font-normal text-slate-500">
                  ({provider.reviewsCount} reviews)
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {provider.location} · {provider.distanceKm} km away
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                {provider.experienceYears} yrs exp
              </span>
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="text-left sm:text-right">
              <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Starting from
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatINR(provider.startingPrice)}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(provider.id);
              }}
              aria-label={favored ? 'Remove from favorites' : 'Save provider'}
              className={`p-2 rounded-xl border transition-colors ${
                favored
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${favored ? 'fill-rose-500' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/providers/${provider.id}`}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors"
            >
              View Profile
            </Link>
            {showBookNow && (
              <Link
                to={`/book/${provider.id}`}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#3157D5] hover:bg-[#2545B5] shadow-sm shadow-[#3157D5]/25 transition-all"
              >
                Book Now
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      onClick={onSelect}
      className={`group rounded-2xl bg-white border p-5 flex flex-col justify-between transition-all duration-200 ${
        highlighted
          ? 'border-[#3157D5] ring-2 ring-[#3157D5]/20 shadow-lg'
          : 'border-slate-200/80 shadow-sm hover:border-[#3157D5]/40 hover:shadow-xl hover:shadow-slate-200/60'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <Avatar
              src={provider.profileImage}
              name={provider.name}
              online={provider.online}
              className="w-14 h-14 rounded-2xl"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Link
                  to={`/providers/${provider.id}`}
                  className="font-bold text-slate-900 group-hover:text-[#3157D5] transition-colors truncate"
                >
                  {provider.name}
                </Link>
                {provider.verified && (
                  <BadgeCheck
                    className="w-4 h-4 text-cyan-600 shrink-0"
                    aria-label="Verified Professional"
                  />
                )}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#3157D5]">
                <CategoryIcon category={provider.category} className="w-3 h-3" />
                {provider.category}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(provider.id);
            }}
            aria-label={favored ? 'Remove from favorites' : 'Save provider'}
            className={`p-2 rounded-xl border transition-colors shrink-0 ${
              favored
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-slate-50 border-slate-200/80 text-slate-400 hover:text-rose-500 hover:border-rose-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${favored ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {provider.title}
        </p>

        <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {provider.rating.toFixed(1)}
            <span className="font-normal text-amber-700/80">
              ({provider.reviewsCount})
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {provider.location}
          </span>
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-500">
          <span>{provider.experienceYears} yrs experience</span>
          <span>•</span>
          <span>{provider.distanceKm} km away</span>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] text-slate-400">Starts at</span>
          <span className="text-base font-extrabold text-slate-900">
            {formatINR(provider.startingPrice)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/providers/${provider.id}`}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors"
          >
            View Profile
          </Link>
          {showBookNow && (
            <Link
              to={`/book/${provider.id}`}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#3157D5] hover:bg-[#2545B5] shadow-sm shadow-[#3157D5]/25 transition-all"
            >
              Book Now
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
};
