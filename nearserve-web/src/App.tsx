import React, { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { PageSkeleton } from './components/common/PageSkeleton';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AiAssistant } from './components/common/AiAssistant';

const LandingPage = lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const ExplorePage = lazy(() =>
  import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const MapSearchPage = lazy(() =>
  import('./pages/MapSearchPage').then((m) => ({ default: m.MapSearchPage }))
);
const ProviderProfilePage = lazy(() =>
  import('./pages/ProviderProfilePage').then((m) => ({
    default: m.ProviderProfilePage,
  }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const ChatPage = lazy(() =>
  import('./pages/ChatPage').then((m) => ({ default: m.ChatPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const BecomeProviderPage = lazy(() =>
  import('./pages/BecomeProviderPage').then((m) => ({
    default: m.BecomeProviderPage,
  }))
);

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return null;
};

const NotFoundPage: React.FC = () => (
  <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
    <span className="text-xs font-bold uppercase tracking-widest text-[#3157D5]">
      404
    </span>
    <h1 className="font-display text-3xl font-extrabold text-slate-900 mt-2">
      Page Not Found
    </h1>
    <p className="text-sm text-slate-500 mt-2 max-w-md">
      The page you requested does not exist. Explore local professionals or return to the homepage.
    </p>
    <div className="mt-6 flex gap-3">
      <Link
        to="/"
        className="px-5 py-2.5 rounded-xl bg-[#3157D5] text-white text-sm font-semibold"
      >
        Go Home
      </Link>
      <Link
        to="/explore"
        className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold"
      >
        Explore Services
      </Link>
    </div>
  </div>
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollManager />
        <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
          <Navbar />
          <main className="flex-1">
            <ErrorBoundary>
              <Suspense fallback={<PageSkeleton />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/map" element={<MapSearchPage />} />
                  <Route path="/providers/:id" element={<ProviderProfilePage />} />
                  <Route path="/book/:id" element={<BookingPage />} />
                  <Route path="/messages" element={<ChatPage />} />
                  <Route path="/messages/:providerId" element={<ChatPage />} />
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route path="/signup" element={<AuthPage mode="signup" />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/become-provider" element={<BecomeProviderPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
          <ToastContainer />
          <AiAssistant />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
