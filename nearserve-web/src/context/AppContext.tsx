import React, { useCallback, useEffect, useState } from 'react';
import { INITIAL_CONVERSATIONS, INITIAL_DEMO_BOOKINGS, MOCK_PROVIDERS } from '../data/mockData';
import type {
  Booking,
  ChatConversation,
  ChatMessage,
  CityName,
  ProviderApplication,
  ToastMessage,
  UserProfile,
} from '../types';
import { api, getToken, setToken } from '../services/api';
import { AppContext } from './useApp';

const USER_KEY = 'nearserve_current_user';

function readUser(): UserProfile | null {
  try {
    const value = localStorage.getItem(USER_KEY);
    return value ? JSON.parse(value) as UserProfile : null;
  } catch {
    return null;
  }
}

function saveUser(user: UserProfile | null): void {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(readUser);
  const [bookings, setBookings] = useState<Booking[]>(getToken() ? [] : INITIAL_DEMO_BOOKINGS);
  const [favorites, setFavorites] = useState<string[]>(getToken() ? [] : ['pro-1', 'pro-4', 'pro-8']);
  const [conversations, setConversations] = useState<ChatConversation[]>(getToken() ? [] : INITIAL_CONVERSATIONS);
  const [providerApplications, setProviderApplications] = useState<ProviderApplication[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => dismissToast(id), 3600);
  }, [dismissToast]);

  useEffect(() => {
    if (!getToken()) return;
    Promise.all([
      api<UserProfile>('/auth/me'),
      api<{
        bookings: Booking[];
        favorites: string[];
        conversations: ChatConversation[];
        providerApplications: ProviderApplication[];
      }>('/state'),
    ])
      .then(([profile, state]) => {
        setUser(profile);
        saveUser(profile);
        setBookings(state.bookings);
        setFavorites(state.favorites);
        setConversations(state.conversations);
        setProviderApplications(state.providerApplications);
      })
      .catch(() => {
        setToken(null);
        saveUser(null);
        setUser(null);
      });
  }, []);

  const login = useCallback(async (
    email: string,
    password: string,
    remember = true
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await api<{ token: string; user: UserProfile }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(result.token);
      setUser(result.user);
      saveUser(result.user);
      if (!remember) sessionStorage.setItem('nearserve_token_session', '1');
      const state = await api<{
        bookings: Booking[];
        favorites: string[];
        conversations: ChatConversation[];
        providerApplications: ProviderApplication[];
      }>('/state');
      setBookings(state.bookings);
      setFavorites(state.favorites);
      setConversations(state.conversations);
      setProviderApplications(state.providerApplications);
      showToast({
        title: `Welcome back, ${result.user.fullName.split(' ')[0]}!`,
        description: 'Your account is connected to MongoDB.',
        type: 'success',
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Unable to sign in.' };
    }
  }, [showToast]);

  const loginDemoUser = useCallback(async () => {
    try {
      const result = await api<{ token: string; user: UserProfile }>('/auth/demo', { method: 'POST' });
      setToken(result.token);
      setUser(result.user);
      saveUser(result.user);
      const state = await api<{ bookings: Booking[]; favorites: string[]; conversations: ChatConversation[]; providerApplications: ProviderApplication[] }>('/state');
      setBookings(state.bookings);
      setFavorites(state.favorites);
      setConversations(state.conversations);
      setProviderApplications(state.providerApplications);
      showToast({ title: `Signed in as ${result.user.fullName}`, description: 'Demo customer session active.', type: 'success' });
    } catch (error) {
      showToast({ title: 'Demo login unavailable', description: error instanceof Error ? error.message : 'Start the API server.', type: 'error' });
    }
  }, [showToast]);

  const signup = useCallback(async (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city?: CityName;
  }): Promise<{ ok: boolean; error?: string }> => {
    try {
      const result = await api<{ token: string; user: UserProfile }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setToken(result.token);
      setUser(result.user);
      saveUser(result.user);
      setBookings([]);
      setFavorites([]);
      setConversations([]);
      setProviderApplications([]);
      showToast({
        title: 'Account created successfully!',
        description: `Welcome to NearServe, ${result.user.fullName.split(' ')[0]}.`,
        type: 'success',
      });
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Unable to create account.' };
    }
  }, [showToast]);

  const logout = useCallback(() => {
    setToken(null);
    saveUser(null);
    sessionStorage.removeItem('nearserve_token_session');
    setUser(null);
    setBookings([]);
    setFavorites([]);
    setConversations([]);
    setProviderApplications([]);
    showToast({ title: 'Signed out', description: 'You have been logged out safely.', type: 'info' });
  }, [showToast]);

  const updateUserProfile = useCallback(async (updates: Partial<UserProfile>) => {
    if (!user) return;
    try {
      const updated = await api<UserProfile>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setUser(updated);
      saveUser(updated);
      showToast({ title: 'Profile updated', description: 'Your contact details have been saved.', type: 'success' });
    } catch (error) {
      showToast({ title: 'Profile update failed', description: error instanceof Error ? error.message : 'Please try again.', type: 'error' });
    }
  }, [user, showToast]);

  const createBooking = useCallback(async (
    payload: Omit<Booking, 'id' | 'createdAt' | 'status'>
  ): Promise<Booking> => {
    const booking = await api<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setBookings((prev) => [booking, ...prev]);
    showToast({ title: 'Booking confirmed!', description: `Booking ID ${booking.id} with ${booking.providerName}.`, type: 'success' });
    return booking;
  }, [showToast]);

  const cancelBooking = useCallback(async (bookingId: string) => {
    const booking = await api<Booking>(`/bookings/${encodeURIComponent(bookingId)}/cancel`, { method: 'PATCH' });
    setBookings((prev) => prev.map((item) => item.id === bookingId ? booking : item));
    showToast({ title: 'Booking cancelled', description: `Booking ${bookingId} has been marked as cancelled.`, type: 'info' });
  }, [showToast]);

  const toggleFavorite = useCallback(async (providerId: string) => {
    const exists = favorites.includes(providerId);
    await api<void>(`/favorites/${encodeURIComponent(providerId)}`, { method: exists ? 'DELETE' : 'PUT' });
    setFavorites((prev) => exists ? prev.filter((id) => id !== providerId) : [providerId, ...prev]);
    const provider = MOCK_PROVIDERS.find((item) => item.id === providerId);
    showToast({ title: exists ? 'Removed from favorites' : 'Saved to favorites', description: provider?.name, type: 'info' });
  }, [favorites, showToast]);

  const isFavorite = useCallback((providerId: string) => favorites.includes(providerId), [favorites]);

  const markConversationRead = useCallback(async (providerId: string) => {
    await api<void>(`/conversations/${encodeURIComponent(providerId)}/read`, { method: 'PATCH' });
    setConversations((prev) => prev.map((conversation) =>
      conversation.providerId === providerId ? { ...conversation, unreadCount: 0 } : conversation
    ));
  }, []);

  const sendMessage = useCallback(async (providerId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const timestamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp,
    };
    await api<ChatConversation>(`/conversations/${encodeURIComponent(providerId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text: trimmed, sender: 'user', timestamp }),
    });
    setConversations((prev) => {
      const exists = prev.some((conversation) => conversation.providerId === providerId);
      if (!exists) return [{ providerId, unreadCount: 0, messages: [userMessage] }, ...prev];
      return prev.map((conversation) =>
        conversation.providerId === providerId
          ? { ...conversation, unreadCount: 0, messages: [...conversation.messages, userMessage] }
          : conversation
      );
    });

    setTimeout(async () => {
      const provider = MOCK_PROVIDERS.find((item) => item.id === providerId);
      const lower = trimmed.toLowerCase();
      let replyText = `Thanks for reaching out! I'm available in ${provider?.neighborhood ?? 'your area'} and my inspection starts at ₹${provider?.startingPrice ?? 399}. Would you like to lock a slot?`;
      if (lower.includes('price') || lower.includes('cost') || lower.includes('estimate')) {
        replyText = `Base service starts at ₹${provider?.startingPrice ?? 399} with upfront transparent pricing.`;
      } else if (lower.includes('tomorrow') || lower.includes('today') || lower.includes('slot') || lower.includes('time')) {
        replyText = 'Yes, I have open slots at 10:30 AM, 02:30 PM, and 04:00 PM.';
      }
      const replyTimestamp = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      await api<ChatConversation>(`/conversations/${encodeURIComponent(providerId)}/messages`, {
        method: 'POST',
        body: JSON.stringify({ text: replyText, sender: 'provider', timestamp: replyTimestamp }),
      });
      setConversations((prev) => prev.map((conversation) =>
        conversation.providerId === providerId
          ? {
              ...conversation,
              messages: [...conversation.messages, {
                id: `msg-reply-${Date.now()}`,
                sender: 'provider',
                text: replyText,
                timestamp: replyTimestamp,
              }],
            }
          : conversation
      ));
    }, 900);
  }, []);

  const submitProviderApplication = useCallback(async (
    application: Omit<ProviderApplication, 'id' | 'submittedAt' | 'status'>
  ): Promise<ProviderApplication> => {
    const created = await api<ProviderApplication>('/provider-applications', {
      method: 'POST',
      body: JSON.stringify(application),
    });
    setProviderApplications((prev) => [created, ...prev]);
    showToast({ title: 'Application submitted!', description: `Reference ID ${created.id} — our onboarding team will verify your details.`, type: 'success' });
    return created;
  }, [showToast]);

  const unreadMessagesCount = conversations.reduce((sum, conversation) => sum + conversation.unreadCount, 0);

  return (
    <AppContext.Provider value={{
      user,
      bookings,
      favorites,
      conversations,
      providerApplications,
      toasts,
      unreadMessagesCount,
      login,
      loginDemoUser,
      signup,
      logout,
      updateUserProfile,
      createBooking,
      cancelBooking,
      toggleFavorite,
      isFavorite,
      sendMessage,
      markConversationRead,
      submitProviderApplication,
      showToast,
      dismissToast,
    }}>
      {children}
    </AppContext.Provider>
  );
};
