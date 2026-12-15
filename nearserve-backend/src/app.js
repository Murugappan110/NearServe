import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from './models/User.js';
import Booking from './models/Booking.js';
import Favorite from './models/Favorite.js';
import Conversation from './models/Conversation.js';
import ProviderApplication from './models/ProviderApplication.js';
import { requireAuth } from './middleware/auth.js';

const app = express();
const defaultClientOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const clientOrigins = (process.env.CLIENT_URL || defaultClientOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(cors({ origin: clientOrigins, credentials: true }));
app.use(express.json({ limit: '10mb' }));

const aiRequestTimes = new Map();
app.use('/api/ai', (req, res, next) => {
  const now = Date.now();
  const recentRequests = (aiRequestTimes.get(req.ip) || []).filter((time) => now - time < 60000);
  if (recentRequests.length >= 10) {
    return res.status(429).json({ message: 'Too many assistant requests. Please wait a minute and try again.' });
  }
  recentRequests.push(now);
  aiRequestTimes.set(req.ip, recentRequests);
  if (aiRequestTimes.size > 1000) {
    for (const [ip, times] of aiRequestTimes) {
      if (times.every((time) => now - time >= 60000)) aiRequestTimes.delete(ip);
    }
  }
  next();
});

const signToken = (user) =>
  jwt.sign({ sub: String(user._id), email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

function publicUser(user) {
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    city: user.city,
    address: user.address,
    avatarInitials: user.avatarInitials,
    joinedDate: user.joinedDate,
  };
}

app.get('/api/health', (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    ok: connected,
    database: connected ? mongoose.connection.name : 'disconnected',
  });
});

app.post('/api/ai/assistant', async (req, res, next) => {
  const { message, history = [] } = req.body;
  if (typeof message !== 'string' || !message.trim() || message.length > 1200) {
    return res.status(400).json({ message: 'Enter a message up to 1,200 characters.' });
  }

  const allowedHistory = Array.isArray(history)
    ? history
        .filter((item) =>
          item &&
          ['user', 'assistant'].includes(item.role) &&
          typeof item.content === 'string'
        )
        .slice(-8)
        .map((item) => ({ role: item.role, content: item.content.slice(0, 1200) }))
    : [];
  const messages = [
    {
      role: 'system',
      content: [
        'You are NearServe’s friendly local home-services assistant for users in India.',
        'Help users understand which service category may fit their described home-service need.',
        'NearServe categories: Electrician, Plumber, Home Cleaning, Tutor, Carpenter, AC Repair, Painter, Appliance Repair.',
        'Ask one concise follow-up question if the issue is unclear. Keep answers practical and concise.',
        'Never claim that you have booked a provider, verified live availability, or confirmed a price.',
        'Do not provide instructions for dangerous electrical, gas, or structural repairs; advise the user to stop using unsafe equipment and contact a qualified professional.',
        'For emergencies, direct the user to local emergency services. This assistant is informational and not a substitute for professional inspection.',
      ].join(' '),
    },
    ...allowedHistory,
    { role: 'user', content: message.trim() },
  ];

  if (!process.env.HF_TOKEN) {
    return res.status(503).json({ message: 'The AI assistant is not configured. Set HF_TOKEN on the backend.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.HF_MODEL || 'meta-llama/Llama-3.2-3B-Instruct',
        messages,
        max_tokens: 300,
        temperature: 0.5,
        stream: false,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return res.status(503).json({
          message: 'Hugging Face rejected the configured token or model access. Check HF_TOKEN and model access.',
        });
      }
      if (response.status === 429) {
        return res.status(503).json({ message: 'The AI provider is temporarily rate-limited. Please try again shortly.' });
      }
      return res.status(502).json({
        message: `Hugging Face Inference Providers returned an error (HTTP ${response.status}).`,
      });
    }

    const result = await response.json();
    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) {
      return res.status(502).json({ message: 'The AI provider returned an empty response. Please try again.' });
    }
    res.json({ answer: answer.trim() });
  } catch (error) {
    if (error.name === 'AbortError') {
      return res.status(504).json({ message: 'The AI provider took too long to respond. Please try again.' });
    }
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return res.status(503).json({
        message: 'Cannot reach Hugging Face Inference Providers. Please try again later.',
      });
    }
    next(error);
  } finally {
    clearTimeout(timeout);
  }
});

app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const { fullName, email, phone, password, city } = req.body;
    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ message: 'All account fields are required' });
    }
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    const initials = fullName.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash: await bcrypt.hash(password, 12),
      city: city || 'Chennai',
      address: '',
      avatarInitials: initials,
      joinedDate: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/demo', async (req, res, next) => {
  try {
    let user = await User.findOne({ email: 'aarav.krishnan@nearserve.in' });
    if (!user) {
      user = await User.create({
        fullName: 'Aarav Krishnan',
        email: 'aarav.krishnan@nearserve.in',
        phone: '9840123456',
        passwordHash: await bcrypt.hash('password123', 12),
        city: 'Chennai',
        address: 'Flat 4B, Lotus Enclave, Adyar, Chennai - 600020',
        avatarInitials: 'AK',
        joinedDate: 'October 2025',
      });
    }
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.sub);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

app.patch('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const allowed = ['fullName', 'phone', 'city', 'address'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (updates.fullName) {
      updates.avatarInitials = updates.fullName.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
    }
    const user = await User.findByIdAndUpdate(req.auth.sub, updates, { new: true, runValidators: true });
    res.json(publicUser(user));
  } catch (error) {
    next(error);
  }
});

app.get('/api/state', requireAuth, async (req, res, next) => {
  try {
    const [bookings, favorites, conversations, applications] = await Promise.all([
      Booking.find({ user: req.auth.sub }).sort({ createdAt: -1 }).lean(),
      Favorite.find({ user: req.auth.sub }).sort({ createdAt: -1 }).lean(),
      Conversation.find({ user: req.auth.sub }).sort({ updatedAt: -1 }).lean(),
      ProviderApplication.find({ user: req.auth.sub }).sort({ createdAt: -1 }).lean(),
    ]);
    res.json({
      bookings: bookings.map((b) => ({ ...b, id: b.bookingId })),
      favorites: favorites.map((f) => f.providerId),
      conversations: conversations.map((c) => ({ providerId: c.providerId, unreadCount: c.unreadCount, messages: c.messages })),
      providerApplications: applications.map((a) => ({ ...a, id: a.applicationId, submittedAt: a.createdAt })),
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/bookings', requireAuth, async (req, res, next) => {
  try {
    const bookingId = `NS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const booking = await Booking.create({ ...req.body, bookingId, user: req.auth.sub, status: 'Confirmed' });
    res.status(201).json({ ...booking.toObject(), id: booking.bookingId });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/bookings/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { bookingId: req.params.id, user: req.auth.sub },
      { status: 'Cancelled' },
      { new: true }
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ ...booking.toObject(), id: booking.bookingId });
  } catch (error) {
    next(error);
  }
});

app.put('/api/favorites/:providerId', requireAuth, async (req, res, next) => {
  try {
    await Favorite.updateOne(
      { user: req.auth.sub, providerId: req.params.providerId },
      { $setOnInsert: { user: req.auth.sub, providerId: req.params.providerId } },
      { upsert: true }
    );
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.delete('/api/favorites/:providerId', requireAuth, async (req, res, next) => {
  try {
    await Favorite.deleteOne({ user: req.auth.sub, providerId: req.params.providerId });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/conversations/:providerId/messages', requireAuth, async (req, res, next) => {
  try {
    const { text, sender = 'user', timestamp } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Message text is required' });
    const conversation = await Conversation.findOneAndUpdate(
      { user: req.auth.sub, providerId: req.params.providerId },
      { $push: { messages: { sender, text: text.trim(), timestamp } }, $set: { unreadCount: 0 } },
      { upsert: true, new: true }
    );
    res.json({ providerId: conversation.providerId, unreadCount: conversation.unreadCount, messages: conversation.messages });
  } catch (error) {
    next(error);
  }
});

app.patch('/api/conversations/:providerId/read', requireAuth, async (req, res, next) => {
  try {
    await Conversation.updateOne(
      { user: req.auth.sub, providerId: req.params.providerId },
      { unreadCount: 0 }
    );
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post('/api/provider-applications', requireAuth, async (req, res, next) => {
  try {
    const applicationId = `APP-${Math.floor(10000 + Math.random() * 90000)}`;
    const application = await ProviderApplication.create({
      ...req.body,
      applicationId,
      user: req.auth.sub,
      status: 'Under Review',
    });
    res.status(201).json({ ...application.toObject(), id: application.applicationId, submittedAt: application.createdAt });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Server error' });
});

export default app;
