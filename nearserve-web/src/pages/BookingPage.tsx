import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { MOCK_PROVIDERS } from '../data/mockData';
import { useApp } from '../context/useApp';
import type { Booking } from '../types';
import {
  formatINR,
  formatReadableDate,
  getUpcomingDates,
} from '../utils/formatters';
import { Avatar } from '../components/common/Avatar';

const TIME_SLOTS = [
  { label: '09:00 AM', available: true },
  { label: '10:30 AM', available: true },
  { label: '12:00 PM', available: false },
  { label: '02:30 PM', available: true },
  { label: '04:00 PM', available: true },
  { label: '06:00 PM', available: true },
];

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user, createBooking, showToast } = useApp();

  const provider = MOCK_PROVIDERS.find((p) => p.id === id);
  const upcomingDates = useMemo(() => getUpcomingDates(7), []);

  const initialServiceId =
    searchParams.get('service') ?? provider?.services[0]?.id ?? '';

  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId);
  const [selectedDate, setSelectedDate] = useState(upcomingDates[1]?.iso ?? '');
  const [selectedSlot, setSelectedSlot] = useState('10:30 AM');
  const [customerName, setCustomerName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [instructions, setInstructions] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  if (!provider) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Provider not found
        </h1>
        <Link
          to="/explore"
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  const selectedService =
    provider.services.find((s) => s.id === selectedServiceId) ??
    provider.services[0];

  const basePrice = selectedService?.price ?? provider.startingPrice;
  const convenienceFee = 49;
  const discount = basePrice >= 500 ? 50 : 0;
  const totalPrice = basePrice + convenienceFee - discount;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!selectedDate) nextErrors.date = 'Please select a preferred date.';
    if (!selectedSlot) nextErrors.slot = 'Please pick an available time slot.';
    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your full name.';
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (address.trim().length < 10) {
      nextErrors.address = 'Please enter your complete house/flat address and landmark.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !selectedService) return;

    setSubmitting(true);
    try {
      const booking = await createBooking({
        providerId: provider.id,
        providerName: provider.name,
        providerCategory: provider.category,
        providerImage: provider.profileImage,
        providerLocation: provider.location,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        date: selectedDate,
        timeSlot: selectedSlot,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        instructions: instructions.trim(),
        basePrice,
        convenienceFee,
        discount,
        totalPrice,
      });
      setConfirmedBooking(booking);
    } catch (error) {
      showToast({
        title: 'Booking failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 shadow-xl text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            Booking Confirmed
          </span>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 mt-3">
            Your Service is Scheduled!
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            We have saved your booking locally. Keep your Booking ID handy for tracking.
          </p>

          <div className="mt-6 rounded-2xl bg-indigo-50/70 border border-indigo-200/70 p-4 inline-block">
            <span className="text-[11px] uppercase tracking-widest text-slate-500 block">
              Mock Booking ID
            </span>
            <span className="font-display text-xl font-extrabold text-[#3157D5]">
              {confirmedBooking.id}
            </span>
          </div>

          <div className="mt-7 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 text-left space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Professional</span>
              <span className="font-bold text-slate-900">
                {confirmedBooking.providerName} ({confirmedBooking.providerCategory})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Selected Service</span>
              <span className="font-semibold text-slate-800 text-right">
                {confirmedBooking.serviceName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Date & Slot</span>
              <span className="font-semibold text-slate-800">
                {formatReadableDate(confirmedBooking.date)} at {confirmedBooking.timeSlot}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-slate-500 shrink-0">Address</span>
              <span className="font-medium text-slate-700 text-right">
                {confirmedBooking.address}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-900">Total Payable</span>
              <span className="font-display text-lg font-extrabold text-[#3157D5]">
                {formatINR(confirmedBooking.totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold transition-colors"
            >
              View in Dashboard
            </Link>
            <Link
              to={`/messages/${provider.id}`}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#3157D5]" />
              Message {provider.name.split(' ')[0]}
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 lg:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to={`/providers/${provider.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#3157D5] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {provider.name}'s profile
        </Link>

        <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-2">
          Complete Your Booking
        </h1>
        <p className="text-sm text-slate-600 mb-8">
          No online payment required now—pay via UPI or cash after the work is completed.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left Booking Steps */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Select Service */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                1. Select Service Package
              </h2>
              <div className="space-y-3">
                {provider.services.map((srv) => {
                  const active = srv.id === selectedService?.id;
                  return (
                    <label
                      key={srv.id}
                      className={`block cursor-pointer rounded-2xl border p-4 transition-all ${
                        active
                          ? 'border-[#3157D5] bg-indigo-50/40 ring-2 ring-[#3157D5]/15'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="service"
                            value={srv.id}
                            checked={active}
                            onChange={() => setSelectedServiceId(srv.id)}
                            className="mt-1 accent-[#3157D5]"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {srv.name}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {srv.description}
                            </p>
                            <span className="text-[11px] text-slate-400 mt-1 inline-block">
                              Duration: {srv.duration}
                            </span>
                          </div>
                        </div>
                        <span className="font-extrabold text-slate-900 text-sm shrink-0">
                          {formatINR(srv.price)}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Date & Time Slot */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                2. Choose Date & Time Slot
              </h2>

              <div className="mb-5">
                <label className="text-xs font-semibold text-slate-600 block mb-2">
                  Quick Select Date
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                  {upcomingDates.map((d) => {
                    const active = selectedDate === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setSelectedDate(d.iso)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          active
                            ? 'bg-[#3157D5] border-[#3157D5] text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-[#3157D5]'
                        }`}
                      >
                        <span className="block text-[10px] font-medium opacity-80">
                          {d.day}
                        </span>
                        <span className="block text-xs font-bold mt-0.5">
                          {d.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    aria-label="Custom booking date"
                    min={upcomingDates[0]?.iso}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#3157D5]"
                  />
                </div>
                {errors.date && (
                  <p className="text-xs text-rose-600 mt-1.5">{errors.date}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-2">
                  Available Time Slots
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedSlot === slot.label;
                    return (
                      <button
                        key={slot.label}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.label)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          !slot.available
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                            : active
                            ? 'bg-[#3157D5] border-[#3157D5] text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-[#3157D5]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
                {errors.slot && (
                  <p className="text-xs text-rose-600 mt-1.5">{errors.slot}</p>
                )}
              </div>
            </div>

            {/* Step 3: Customer Contact & Address */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                3. Customer Details & Service Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Krishnan"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                      errors.customerName
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-[#3157D5]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="text-xs text-rose-600 mt-1">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile (e.g. 9840123456)"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                      errors.phone
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-[#3157D5]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Service Address *
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No., Street, Landmark, City & Pincode"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                      errors.address
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-[#3157D5]'
                    }`}
                  />
                  {errors.address && (
                    <p className="text-xs text-rose-600 mt-1">{errors.address}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Additional Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Gate entry code, specific appliance model, parking instructions..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-lg shadow-slate-200/50">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                Booking Summary
              </h2>

              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <Avatar
                  src={provider.profileImage}
                  name={provider.name}
                  className="w-14 h-14 rounded-2xl"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {provider.name}
                    </p>
                    {provider.verified && (
                      <BadgeCheck className="w-4 h-4 text-cyan-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#3157D5] font-medium">
                    {provider.category}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className="inline-flex items-center gap-0.5 text-slate-800 font-semibold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {provider.rating}
                    </span>
                    <span className="inline-flex items-center gap-0.5 truncate">
                      <MapPin className="w-3 h-3" />
                      {provider.neighborhood}
                    </span>
                  </div>
                </div>
              </div>

              <div className="py-4 border-b border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Service</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {selectedService?.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Schedule</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {formatReadableDate(selectedDate)} · {selectedSlot}
                  </span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="py-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Service Charge</span>
                  <span className="font-medium text-slate-900">
                    {formatINR(basePrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Safety & Support Fee</span>
                  <span className="font-medium text-slate-900">
                    {formatINR(convenienceFee)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>NearServe Instant Discount</span>
                    <span className="font-semibold">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                  <span className="font-bold text-slate-900">Total Estimate</span>
                  <span className="font-display text-2xl font-extrabold text-[#3157D5]">
                    {formatINR(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full py-3.5 px-5 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] disabled:opacity-60 text-white text-sm font-semibold shadow-md shadow-[#3157D5]/25 transition-all cursor-pointer"
              >
                {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
              </button>

              <p className="mt-3 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                30-day warranty included · Pay after service
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};
