export type ServiceCategory =
  | 'Electrician'
  | 'Plumber'
  | 'Home Cleaning'
  | 'Tutor'
  | 'Carpenter'
  | 'AC Repair'
  | 'Painter'
  | 'Appliance Repair';

export type CityName = 'Chennai' | 'Bengaluru' | 'Hyderabad' | 'Coimbatore';

export interface ProviderService {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
}

export interface Review {
  id: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  date: string;
  serviceBooked: string;
  comment: string;
}

export interface AvailabilityDay {
  day: string;
  slots: string[];
}

export interface Coordinates {
  lat: number;
  lng: number;
  /** Normalized 0-100 coordinates for the built-in interactive map canvas */
  mapX: number;
  mapY: number;
}

export interface Provider {
  id: string;
  name: string;
  title: string;
  profileImage: string;
  category: ServiceCategory;
  verified: boolean;
  rating: number;
  reviewsCount: number;
  experienceYears: number;
  city: CityName;
  neighborhood: string;
  location: string;
  distanceKm: number;
  startingPrice: number;
  responseTime: string;
  completedJobs: number;
  description: string;
  skills: string[];
  services: ProviderService[];
  availability: AvailabilityDay[];
  reviews: Review[];
  coordinates: Coordinates;
  online: boolean;
}

export type BookingStatus = 'Confirmed' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  providerId: string;
  providerName: string;
  providerCategory: ServiceCategory;
  providerImage: string;
  providerLocation: string;
  serviceId: string;
  serviceName: string;
  date: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  address: string;
  instructions: string;
  basePrice: number;
  convenienceFee: number;
  discount: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'provider';
  text: string;
  timestamp: string;
}

export interface ChatConversation {
  providerId: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: CityName;
  address: string;
  avatarInitials: string;
  joinedDate: string;
}

export interface ProviderApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  category: ServiceCategory;
  experienceYears: number;
  location: string;
  skills: string[];
  description: string;
  startingPrice: number;
  photoDataUrl: string;
  submittedAt: string;
  status: 'Under Review' | 'Approved';
}

export interface Testimonial {
  id: string;
  name: string;
  city: CityName;
  serviceUsed: string;
  rating: number;
  quote: string;
  avatarBg: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'error';
}
