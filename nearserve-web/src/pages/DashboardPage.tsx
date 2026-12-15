import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  UserCog,
  XCircle,
} from 'lucide-react';
import { CITIES, MOCK_PROVIDERS } from '../data/mockData';
import { useApp } from '../context/useApp';
import type { CityName } from '../types';
import { formatINR, formatReadableDate } from '../utils/formatters';
import { Avatar } from '../components/common/Avatar';
import { ProviderCard } from '../components/common/ProviderCard';

type DashboardTab = 'bookings' | 'favorites' | 'messages' | 'profile';

export const DashboardPage: React.FC = () => {
  const {
    user,
    bookings,
    favorites,
    conversations,
    unreadMessagesCount,
    loginDemoUser,
    cancelBooking,
    updateUserProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState<DashboardTab>('bookings');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Profile Edit State
  const [editName, setEditName] = useState(user?.fullName ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [editCity, setEditCity] = useState<CityName>(user?.city ?? 'Chennai');
  const [editAddress, setEditAddress] = useState(user?.address ?? '');
  const [profileError, setProfileError] = useState('');

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#3157D5] flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Sign in to view your Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Manage upcoming bookings, saved professionals, and your account details.
          </p>
          <div className="mt-6 space-y-2.5">
            <Link
              to="/login"
              className="block w-full py-3 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold transition-colors"
            >
              Login to Your Account
            </Link>
            <button
              type="button"
              onClick={loginDemoUser}
              className="w-full py-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-semibold transition-colors cursor-pointer"
            >
              Continue with Demo Customer Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const upcomingBookings = bookings.filter((b) => b.status === 'Confirmed');
  const previousBookings = bookings.filter((b) => b.status !== 'Confirmed');
  const favoriteProviders = MOCK_PROVIDERS.filter((p) => favorites.includes(p.id));

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) {
      setProfileError('Full name cannot be empty.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(editPhone.trim())) {
      setProfileError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    setProfileError('');
    updateUserProfile({
      fullName: editName.trim(),
      phone: editPhone.trim(),
      city: editCity,
      address: editAddress.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#3157D5] via-[#2B4EC6] to-cyan-600 p-6 sm:p-8 text-white shadow-xl shadow-[#3157D5]/15 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center font-display text-2xl font-extrabold">
                {user.avatarInitials}
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-cyan-200">
                  Customer Dashboard
                </span>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-0.5">
                  Welcome back, {user.fullName.split(' ')[0]}!
                </h1>
                <p className="text-xs sm:text-sm text-indigo-100 mt-1 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {user.city}
                  </span>
                  <span>•</span>
                  <span>Member since {user.joinedDate}</span>
                </p>
              </div>
            </div>

            <Link
              to="/explore"
              className="self-start md:self-center px-5 py-3 rounded-xl bg-white text-[#3157D5] hover:bg-indigo-50 text-sm font-bold shadow-md transition-colors inline-flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              Book New Service
            </Link>
          </div>

          {/* KPI Strip */}
          <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Upcoming Bookings', value: upcomingBookings.length },
              { label: 'Past Bookings', value: previousBookings.length },
              { label: 'Saved Pros', value: favoriteProviders.length },
              { label: 'Active Chats', value: conversations.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-sm"
              >
                <span className="text-xs text-indigo-100">{stat.label}</span>
                <p className="font-display text-2xl font-extrabold mt-0.5">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {[
            {
              id: 'bookings' as const,
              label: `Bookings (${bookings.length})`,
              icon: CalendarCheck,
            },
            {
              id: 'favorites' as const,
              label: `Favorites (${favoriteProviders.length})`,
              icon: Heart,
            },
            {
              id: 'messages' as const,
              label: `Messages${unreadMessagesCount > 0 ? ` (${unreadMessagesCount})` : ''}`,
              icon: MessageSquare,
            },
            { id: 'profile' as const, label: 'Edit Profile', icon: UserCog },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'profile') {
                  setEditName(user.fullName);
                  setEditPhone(user.phone);
                  setEditCity(user.city);
                  setEditAddress(user.address);
                }
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#3157D5] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab: Bookings */}
        {activeTab === 'bookings' && (
          <div className="space-y-8">
            {/* Upcoming Bookings */}
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
                Upcoming Bookings
              </h2>
              {upcomingBookings.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-slate-800">
                    No upcoming appointments
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Ready to get something fixed or cleaned?
                  </p>
                  <Link
                    to="/explore"
                    className="mt-4 inline-block px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
                  >
                    Explore Services
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {upcomingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              src={booking.providerImage}
                              name={booking.providerName}
                              className="w-12 h-12 rounded-xl"
                            />
                            <div>
                              <Link
                                to={`/providers/${booking.providerId}`}
                                className="font-bold text-slate-900 hover:text-[#3157D5]"
                              >
                                {booking.providerName}
                              </Link>
                              <p className="text-xs text-[#3157D5] font-medium">
                                {booking.providerCategory} · {booking.id}
                              </p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                            {booking.status}
                          </span>
                        </div>

                        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 space-y-1.5 text-xs text-slate-600">
                          <p className="font-semibold text-slate-900 text-sm">
                            {booking.serviceName}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#3157D5]" />
                            {formatReadableDate(booking.date)} at {booking.timeSlot}
                          </p>
                          <p className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            {booking.address}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-lg font-extrabold text-slate-900">
                          {formatINR(booking.totalPrice)}
                        </span>

                        <div className="flex items-center gap-2">
                          <Link
                            to={`/messages/${booking.providerId}`}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Message
                          </Link>

                          {confirmCancelId === booking.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  cancelBooking(booking.id);
                                  setConfirmCancelId(null);
                                }}
                                className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                              >
                                Confirm Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="px-2.5 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(booking.id)}
                              className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Previous Bookings */}
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
                Previous Bookings
              </h2>
              {previousBookings.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No completed or cancelled bookings yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {previousBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <Avatar
                          src={booking.providerImage}
                          name={booking.providerName}
                          className="w-12 h-12 rounded-xl"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 text-sm">
                              {booking.serviceName}
                            </p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                booking.status === 'Completed'
                                  ? 'bg-indigo-50 text-[#3157D5]'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {booking.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {booking.providerName} · {formatReadableDate(booking.date)} ·{' '}
                            {booking.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="font-bold text-slate-900">
                          {formatINR(booking.totalPrice)}
                        </span>
                        <Link
                          to={`/book/${booking.providerId}`}
                          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#3157D5] text-slate-700 hover:text-white text-xs font-semibold transition-colors"
                        >
                          Book Again
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Favorites */}
        {activeTab === 'favorites' && (
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
              Favorite Professionals
            </h2>
            {favoriteProviders.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
                <Heart className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-800">
                  No saved professionals yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Tap the heart icon on any provider card to save them for quick re-booking.
                </p>
                <Link
                  to="/explore"
                  className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
                >
                  Browse Professionals
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {favoriteProviders.map((pro) => (
                  <ProviderCard key={pro.id} provider={pro} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Messages */}
        {activeTab === 'messages' && (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Recent Conversations
                </h2>
                <p className="text-xs text-slate-500">
                  Continue chatting with professionals or open the full messenger.
                </p>
              </div>
              <Link
                to="/messages"
                className="px-4 py-2 rounded-xl bg-[#3157D5] text-white text-xs font-semibold"
              >
                Open Messenger
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {conversations.map((conv) => {
                const pro = MOCK_PROVIDERS.find((p) => p.id === conv.providerId);
                if (!pro) return null;
                const last = conv.messages[conv.messages.length - 1];
                return (
                  <Link
                    key={conv.providerId}
                    to={`/messages/${pro.id}`}
                    className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50 px-3 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        src={pro.profileImage}
                        name={pro.name}
                        online={pro.online}
                        className="w-12 h-12 rounded-xl"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm">
                          {pro.name}{' '}
                          <span className="text-xs font-medium text-[#3157D5]">
                            ({pro.category})
                          </span>
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {last?.text ?? 'No messages yet'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-slate-400 block">
                        {last?.timestamp}
                      </span>
                      {conv.unreadCount > 0 && (
                        <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-cyan-500 text-white text-[10px] font-bold">
                          {conv.unreadCount} new
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab: Edit Profile */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-1">
              Edit Your Profile
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Changes are saved locally to pre-fill your future service bookings.
            </p>

            {profileError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {profileError}
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email (Read-only)
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Default City
                  </label>
                  <select
                    aria-label="Default City"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value as CityName)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Default Service Address
                </label>
                <textarea
                  rows={3}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Enter your apartment / house address..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
