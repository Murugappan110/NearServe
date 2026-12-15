import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  Compass,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Star,
} from 'lucide-react';
import type { CityName, Provider } from '../../types';
import { formatINR } from '../../utils/formatters';
import { Avatar } from './Avatar';
import { CategoryIcon } from './CategoryIcon';

export interface GoogleMapsAdapterProps {
  providers: Provider[];
  selectedProviderId: string | null;
  onSelectProvider: (providerId: string) => void;
  activeCity: CityName | 'All';
  /** Optional Google Maps API key for live Google Maps JS SDK loading */
  googleMapsApiKey?: string;
}

type GoogleMapStatus = 'mock' | 'loading' | 'loaded' | 'error';

interface GoogleMapsInstance {
  panTo: (pos: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
}

interface GoogleMapsMarker {
  setMap: (map: GoogleMapsInstance | null) => void;
  addListener: (event: string, handler: () => void) => void;
}

interface GoogleMapsNamespace {
  maps?: {
    Map: new (
      el: HTMLElement,
      opts: {
        center: { lat: number; lng: number };
        zoom: number;
        disableDefaultUI?: boolean;
        zoomControl?: boolean;
      }
    ) => GoogleMapsInstance;
    Marker: new (opts: {
      position: { lat: number; lng: number };
      map: GoogleMapsInstance;
      title: string;
      label?: string;
    }) => GoogleMapsMarker;
  };
}

declare global {
  interface Window {
    google?: GoogleMapsNamespace;
    gm_authFailure?: () => void;
  }
}

const CITY_LANDMARKS: Record<CityName | 'All', string[]> = {
  All: ['Adyar River', 'MG Road', 'HITEC City', 'Avinashi Rd'],
  Chennai: ['Adyar', 'Anna Nagar', 'Mylapore', 'T. Nagar', 'Velachery'],
  Bengaluru: ['Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield', 'Jayanagar'],
  Hyderabad: ['Madhapur', 'Banjara Hills', 'Gachibowli', 'Kondapur', 'Secunderabad'],
  Coimbatore: ['RS Puram', 'Peelamedu', 'Gandhipuram', 'Race Course'],
};

const CITY_CENTERS: Record<CityName | 'All', { lat: number; lng: number }> = {
  All: { lat: 13.0012, lng: 80.2565 },
  Chennai: { lat: 13.028, lng: 80.237 },
  Bengaluru: { lat: 12.956, lng: 77.641 },
  Hyderabad: { lat: 17.441, lng: 78.404 },
  Coimbatore: { lat: 11.021, lng: 76.975 },
};

function loadGoogleMapsScript(apiKey: string): Promise<void> {
  if (window.google?.maps) {
    return Promise.resolve();
  }
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-nearserve-gmaps="true"]'
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Google Maps load error')), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.nearserveGmaps = 'true';
    script.onload = () => {
      if (window.google?.maps) {
        resolve();
      } else {
        reject(new Error('Google Maps SDK unavailable after load'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });
}

export const MapView: React.FC<GoogleMapsAdapterProps> = ({
  providers,
  selectedProviderId,
  onSelectProvider,
  activeCity,
  googleMapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim(),
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const googleMapContainerRef = useRef<HTMLDivElement | null>(null);
  const googleMapInstanceRef = useRef<GoogleMapsInstance | null>(null);
  const markersRef = useRef<GoogleMapsMarker[]>([]);

  const mapStatus: GoogleMapStatus = !googleMapsApiKey
    ? 'mock'
    : failedKey === googleMapsApiKey
    ? 'error'
    : loadedKey === googleMapsApiKey
    ? 'loaded'
    : 'loading';

  const selectedProvider =
    providers.find((p) => p.id === selectedProviderId) ?? null;

  const landmarks = CITY_LANDMARKS[activeCity] ?? CITY_LANDMARKS.All;

  // Load Google Maps JavaScript API only when a non-empty API key is configured
  useEffect(() => {
    if (!googleMapsApiKey) {
      return;
    }

    let cancelled = false;

    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!cancelled) {
        setFailedKey(googleMapsApiKey);
      }
    };

    loadGoogleMapsScript(googleMapsApiKey)
      .then(() => {
        if (cancelled || !googleMapContainerRef.current || !window.google?.maps) {
          return;
        }
        const center = CITY_CENTERS[activeCity] ?? CITY_CENTERS.All;
        const instance = new window.google.maps.Map(googleMapContainerRef.current, {
          center,
          zoom: activeCity === 'All' ? 6 : 12,
          disableDefaultUI: false,
          zoomControl: true,
        });
        googleMapInstanceRef.current = instance;
        setLoadedKey(googleMapsApiKey);
      })
      .catch(() => {
        if (!cancelled) {
          setFailedKey(googleMapsApiKey);
        }
      });

    return () => {
      cancelled = true;
      window.gm_authFailure = prevAuthFailure;
    };
  }, [googleMapsApiKey, activeCity]);

  // Sync Google Maps markers when live map is loaded
  useEffect(() => {
    if (
      mapStatus !== 'loaded' ||
      !googleMapInstanceRef.current ||
      !window.google?.maps
    ) {
      return;
    }

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    const map = googleMapInstanceRef.current;
    markersRef.current = providers.map((provider) => {
      const marker = new window.google!.maps!.Marker({
        position: {
          lat: provider.coordinates.lat,
          lng: provider.coordinates.lng,
        },
        map,
        title: `${provider.name} (${formatINR(provider.startingPrice)})`,
        label: provider.id === selectedProviderId ? '★' : undefined,
      });
      marker.addListener('click', () => onSelectProvider(provider.id));
      return marker;
    });

    if (selectedProvider) {
      map.panTo({
        lat: selectedProvider.coordinates.lat,
        lng: selectedProvider.coordinates.lng,
      });
    }
  }, [mapStatus, providers, selectedProviderId, selectedProvider, onSelectProvider]);

  const showLiveGoogleMap = mapStatus === 'loaded';

  const statusLabel =
    mapStatus === 'loaded'
      ? 'Google Maps Live'
      : mapStatus === 'loading'
      ? 'Loading Google Maps...'
      : 'Interactive Map Preview';

  return (
    <div className="relative w-full h-full min-h-[460px] rounded-2xl overflow-hidden border border-slate-200 bg-[#EEF3F9] select-none shadow-inner">
      {/* Real Google Maps Container (rendered when API key is configured) */}
      {googleMapsApiKey && (
        <div
          ref={googleMapContainerRef}
          className={`absolute inset-0 w-full h-full ${
            showLiveGoogleMap ? 'block z-10' : 'hidden'
          }`}
        />
      )}

      {/* Mock Interactive Map Fallback (used when no key, loading, or load fails) */}
      {!showLiveGoogleMap && (
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out origin-center"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* Subtle Parks / Green Zones */}
          <div className="absolute top-[10%] left-[8%] w-36 h-24 rounded-3xl bg-emerald-100/70 border border-emerald-200/50" />
          <div className="absolute bottom-[14%] right-[10%] w-44 h-28 rounded-3xl bg-emerald-100/60 border border-emerald-200/50" />
          <div className="absolute top-[45%] left-[42%] w-28 h-20 rounded-full bg-cyan-100/50 blur-[1px]" />

          {/* Stylized River / Canal */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 800 600"
            preserveAspectRatio="none"
          >
            <path
              d="M -20 420 Q 220 350, 410 390 T 830 310"
              fill="none"
              stroke="#BAE6FD"
              strokeWidth="26"
              strokeLinecap="round"
            />
            {/* Arterial Roads */}
            <path
              d="M 0 160 L 800 205"
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 0 340 L 800 300"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 210 0 L 245 600"
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M 520 0 L 485 600"
              stroke="#FFFFFF"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path
              d="M 80 60 L 720 530"
              stroke="#F8FAFC"
              strokeWidth="7"
              strokeDasharray="10 6"
            />
            {/* Secondary Blocks */}
            <g stroke="#DCE5F2" strokeWidth="1.5">
              <line x1="0" y1="80" x2="800" y2="80" />
              <line x1="0" y1="255" x2="800" y2="255" />
              <line x1="0" y1="490" x2="800" y2="490" />
              <line x1="110" y1="0" x2="110" y2="600" />
              <line x1="365" y1="0" x2="365" y2="600" />
              <line x1="650" y1="0" x2="650" y2="600" />
            </g>
          </svg>

          {/* Neighborhood Labels */}
          {landmarks.map((label, idx) => {
            const positions = [
              'top-[16%] left-[18%]',
              'top-[24%] right-[22%]',
              'top-[52%] left-[14%]',
              'bottom-[20%] left-[44%]',
              'bottom-[16%] right-[18%]',
            ];
            return (
              <span
                key={label}
                className={`absolute ${positions[idx % positions.length]} text-[11px] font-semibold uppercase tracking-widest text-slate-400/90 pointer-events-none`}
              >
                {label}
              </span>
            );
          })}

          {/* User Current Location Pulse Marker */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none"
            title="Your approximate location"
          >
            <span className="w-10 h-10 rounded-full bg-[#3157D5]/20 animate-ping absolute" />
            <div className="relative w-4 h-4 rounded-full bg-[#3157D5] border-2 border-white shadow-md" />
            <span className="mt-1 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-semibold backdrop-blur-sm">
              You
            </span>
          </div>

          {/* Provider Markers */}
          {providers.map((provider) => {
            const isSelected = provider.id === selectedProviderId;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => onSelectProvider(provider.id)}
                style={{
                  left: `${provider.coordinates.mapX}%`,
                  top: `${provider.coordinates.mapY}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 cursor-pointer ${
                  isSelected ? 'z-30 scale-110' : 'z-20 hover:z-30 hover:scale-105'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-md border text-xs font-bold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#3157D5] text-white border-[#2545B5] shadow-[#3157D5]/35'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-[#3157D5]'
                  }`}
                >
                  <CategoryIcon
                    category={provider.category}
                    className={`w-3.5 h-3.5 ${
                      isSelected ? 'text-cyan-300' : 'text-[#3157D5]'
                    }`}
                  />
                  <span>{formatINR(provider.startingPrice)}</span>
                </div>
                <div
                  className={`w-2.5 h-2.5 rotate-45 mx-auto -mt-1.5 border-r border-b ${
                    isSelected
                      ? 'bg-[#3157D5] border-[#2545B5]'
                      : 'bg-white border-slate-200'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Top Map Status Pill */}
      <div className="absolute top-3.5 left-3.5 z-30 flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-md px-3 py-2 border border-slate-200/90 shadow-sm text-xs">
        <Compass className="w-4 h-4 text-[#3157D5]" />
        <span className="font-semibold text-slate-800">
          {providers.length} pros nearby
        </span>
        <span className="text-slate-300">|</span>
        <span className="text-slate-500">{statusLabel}</span>
      </div>

      {/* Zoom & Recenter Controls (Mock Map) */}
      {!showLiveGoogleMap && (
        <div className="absolute top-3.5 right-3.5 z-30 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-[#3157D5] transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-[#3157D5] transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom"
            title="Recenter map"
            className="w-9 h-9 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-[#3157D5] transition-colors"
          >
            <Navigation className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selected Provider Floating Card */}
      <AnimatePresence mode="wait">
        {selectedProvider && (
          <motion.div
            key={selectedProvider.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-3.5 left-3.5 right-3.5 sm:left-auto sm:right-3.5 sm:w-[360px] z-30 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl p-4"
          >
            <div className="flex items-start gap-3">
              <Avatar
                src={selectedProvider.profileImage}
                name={selectedProvider.name}
                online={selectedProvider.online}
                className="w-12 h-12 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-slate-900 text-sm truncate">
                    {selectedProvider.name}
                  </h4>
                  {selectedProvider.verified && (
                    <BadgeCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-[#3157D5] font-medium">
                  {selectedProvider.category}
                </p>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {selectedProvider.rating.toFixed(1)} ({selectedProvider.reviewsCount})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {selectedProvider.distanceKm} km away
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Starts at
                </span>
                <span className="text-sm font-extrabold text-slate-900">
                  {formatINR(selectedProvider.startingPrice)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/providers/${selectedProvider.id}`}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  View Profile
                </Link>
                <Link
                  to={`/book/${selectedProvider.id}`}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#3157D5] text-white hover:bg-[#2545B5] transition-colors"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
