import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  IndianRupee,
  Plus,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { CITIES, SERVICE_CATEGORIES } from '../data/mockData';
import { useApp } from '../context/useApp';
import type { ProviderApplication, ServiceCategory } from '../types';

export const BecomeProviderPage: React.FC = () => {
  const { providerApplications, submitProviderApplication, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('Electrician');
  const [experienceYears, setExperienceYears] = useState<string>('3');
  const [location, setLocation] = useState<string>('Adyar, Chennai');
  const [startingPrice, setStartingPrice] = useState<string>('349');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>([
    'Residential Diagnostics',
    'Safety Inspection',
  ]);
  const [description, setDescription] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedApp, setSubmittedApp] = useState<ProviderApplication | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!location.trim()) next.location = 'Specify your neighborhood and city.';
    if (skills.length === 0) next.skills = 'Add at least one core skill.';
    if (description.trim().length < 20) {
      next.description = 'Write at least 20 characters describing your expertise.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const app = await submitProviderApplication({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        category,
        experienceYears: Math.max(0, Number(experienceYears) || 1),
        location: location.trim(),
        skills,
        description: description.trim(),
        startingPrice: Math.max(199, Number(startingPrice) || 349),
        photoDataUrl,
      });
      setSubmittedApp(app);
    } catch (error) {
      showToast({
        title: 'Application failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        type: 'error',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Partner Hero Header */}
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#1E2B58] to-[#3157D5] p-8 sm:p-10 text-white mb-10 shadow-xl">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              <BadgeCheck className="w-4 h-4" />
              NearServe Partner Network
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold mt-4">
              Grow Your Service Business with NearServe
            </h1>
            <p className="mt-3 text-slate-200 text-sm sm:text-base leading-relaxed">
              Join verified electricians, plumbers, tutors, cleaners, and repair specialists receiving direct neighborhood bookings with zero middleman commissions on cash/UPI settlements.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: IndianRupee,
                title: '₹45,000+ Avg. Monthly',
                desc: 'Top-rated pros earn steady weekly bookings nearby.',
              },
              {
                icon: Briefcase,
                title: 'Flexible Schedule',
                desc: 'Set your own working hours and service radius.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Trust Badge',
                desc: 'Stand out with verified reviews & direct chat.',
              },
            ].map((perk) => (
              <div
                key={perk.title}
                className="rounded-2xl bg-white/10 border border-white/15 p-4 backdrop-blur-sm"
              >
                <perk.icon className="w-5 h-5 text-cyan-300 mb-2" />
                <p className="font-bold text-sm">{perk.title}</p>
                <p className="text-xs text-slate-300 mt-1">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Application Form or Confirmation */}
          <div className="lg:col-span-8">
            {submittedApp ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 text-center shadow-sm"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900 mt-4">
                  Partner Application Received!
                </h2>
                <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
                  Thank you, <span className="font-semibold">{submittedApp.fullName}</span>. Your application for{' '}
                  <span className="font-semibold text-[#3157D5]">{submittedApp.category}</span> has been saved locally.
                </p>

                <div className="mt-5 inline-block rounded-2xl bg-indigo-50 px-5 py-3 border border-indigo-200">
                  <span className="text-[11px] uppercase tracking-widest text-slate-500 block">
                    Application Reference
                  </span>
                  <span className="font-display text-lg font-extrabold text-[#3157D5]">
                    {submittedApp.id}
                  </span>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedApp(null);
                      setFullName('');
                      setEmail('');
                      setPhone('');
                      setDescription('');
                      setPhotoDataUrl('');
                      setPhotoName('');
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold hover:bg-[#2545B5] transition-colors"
                  >
                    Submit Another Application
                  </button>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6"
              >
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    Provider Registration Form
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Fill in your trade details. Applications are simulated and stored in your browser.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Suresh Kannan"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="suresh.pro@example.com"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                    {errors.phone && (
                      <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Service Category *
                    </label>
                    <select
                      aria-label="Service Category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    >
                      {SERVICE_CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Years of Experience *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={45}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Starting Consultation Price (₹)
                    </label>
                    <input
                      type="number"
                      min={199}
                      step={50}
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Service Location (Neighborhood, City) *
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={`e.g. Indiranagar, Bengaluru (${CITIES.join(', ')})`}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  />
                  {errors.location && (
                    <p className="text-xs text-rose-600 mt-1">{errors.location}</p>
                  )}
                </div>

                {/* Skills Tag Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Skills & Specializations *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder="Type a skill and press Add (e.g. Inverter Wiring)"
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                    />
                    <button
                      type="button"
                      onClick={addSkill}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#3157D5] text-xs font-semibold"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="hover:text-rose-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  {errors.skills && (
                    <p className="text-xs text-rose-600 mt-1">{errors.skills}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Professional Biography & Experience *
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your certifications, tools, brands you specialize in, and service areas..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#3157D5]"
                  />
                  {errors.description && (
                    <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
                  )}
                </div>

                {/* Profile Photo Upload UI */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Profile Photo Upload
                  </label>
                  <label className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#3157D5] bg-slate-50/70 cursor-pointer transition-colors">
                    {photoDataUrl ? (
                      <img
                        src={photoDataUrl}
                        alt="Profile preview"
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-[#3157D5] flex items-center justify-center shrink-0">
                        <Upload className="w-6 h-6" />
                      </div>
                    )}
                    <div className="text-center sm:text-left">
                      <p className="text-sm font-semibold text-slate-800">
                        {photoName ? photoName : 'Click to upload your profile photo'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        PNG or JPG up to 5 MB (previewed locally)
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#3157D5] hover:bg-[#2545B5] text-white text-sm font-semibold shadow-md shadow-[#3157D5]/25 transition-all cursor-pointer"
                >
                  Submit Application
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Submitted Applications Tracker */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Submitted Applications ({providerApplications.length})
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Applications saved in your browser appear here immediately.
              </p>

              {providerApplications.length === 0 ? (
                <div className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                  No applications submitted yet. Complete the form to see your submission status here.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {providerApplications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {app.fullName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#3157D5] font-medium mt-0.5">
                        {app.category} · {app.experienceYears} yrs exp
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{app.location}</p>
                      <p className="text-[11px] text-slate-400 mt-2">
                        Ref: {app.id}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
