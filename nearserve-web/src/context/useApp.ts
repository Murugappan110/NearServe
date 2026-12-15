import { createContext, useContext } from 'react';
import type {
  Booking,
  ChatConversation,
  CityName,
  ProviderApplication,
  ToastMessage,
  UserProfile,
} from '../types';

export interface AppContextValue {
  user: UserProfile | null;
  bookings: Booking[];
  favorites: string[];
  conversations: ChatConversation[];
  providerApplications: ProviderApplication[];
  toasts: ToastMessage[];
  unreadMessagesCount: number;
  login: (email: string, password: string, remember?: boolean) => Promise<{ ok: boolean; error?: string }>;
  loginDemoUser: () => Promise<void>;
  signup: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city?: CityName;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Promise<Booking>;
  cancelBooking: (bookingId: string) => Promise<void>;
  toggleFavorite: (providerId: string) => Promise<void>;
  isFavorite: (providerId: string) => boolean;
  sendMessage: (providerId: string, text: string) => Promise<void>;
  markConversationRead: (providerId: string) => Promise<void>;
  submitProviderApplication: (
    app: Omit<ProviderApplication, 'id' | 'submittedAt' | 'status'>
  ) => Promise<ProviderApplication>;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
