import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { PageId } from '@/types';
import { ToastProvider } from '@/context/ToastContext';
import { CartProvider } from '@/context/CartContext';
import { MenuProvider } from '@/context/MenuContext';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { ToastContainer } from '@/components/ToastContainer';
import { HomePage } from '@/pages/HomePage';
import { MenuPage } from '@/pages/MenuPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { AboutPage } from '@/pages/AboutPage';
import { PickupPage } from '@/pages/PickupPage';
import { ContactPage } from '@/pages/ContactPage';
import { CheckoutPage } from '@/pages/CheckoutPage';

const AdminPage = lazy(() =>
  import('@/pages/AdminPage').then((mod) => ({ default: mod.AdminPage }))
);

const PATH_TO_PAGE: Record<string, PageId> = {
  '/': 'home',
  '/menu': 'menu',
  '/gallery': 'gallery',
  '/about': 'about',
  '/pickup': 'pickup',
  '/contact': 'contact',
  '/checkout': 'checkout',
  '/admin': 'admin',
};

const PAGE_TO_PATH: Record<PageId, string> = {
  home: '/',
  menu: '/menu',
  gallery: '/gallery',
  about: '/about',
  pickup: '/pickup',
  contact: '/contact',
  checkout: '/checkout',
  admin: '/admin',
};

const PAGE_TITLES: Record<PageId, string> = {
  home: 'FOJI FRIES — Crispy Bites, Happy Vibes! | Pickup Only',
  menu: 'Official Menu | FOJI FRIES',
  gallery: 'Food Gallery | FOJI FRIES',
  about: 'About Us | FOJI FRIES',
  pickup: 'Pickup Information | FOJI FRIES',
  contact: 'Contact Us | FOJI FRIES',
  checkout: 'Pickup Cart & Checkout | FOJI FRIES',
  admin: 'Admin Dashboard | FOJI FRIES',
};

function resolvePageFromLocation(): PageId {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_PAGE[normalizedPath] ?? 'home';
}

function AppShell() {
  const [currentPage, setCurrentPage] = useState<PageId>(() => resolvePageFromLocation());

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    const targetPath = PAGE_TO_PATH[page];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
  }, [currentPage]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(resolvePageFromLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream text-charcoal">
      <Navbar currentPage={currentPage} onNavigate={navigate} />
      <AnnouncementBar onViewPickupInfo={() => navigate('pickup')} />

      <main className="flex-1" id="main-content">
        {currentPage === 'home' && <HomePage onNavigate={navigate} />}
        {currentPage === 'menu' && <MenuPage onNavigate={navigate} />}
        {currentPage === 'gallery' && <GalleryPage />}
        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
        {currentPage === 'pickup' && <PickupPage onNavigate={navigate} />}
        {currentPage === 'contact' && <ContactPage />}
        {currentPage === 'checkout' && <CheckoutPage onNavigate={navigate} />}
        {currentPage === 'admin' && (
          <Suspense
            fallback={
              <div className="cafe-container py-16 text-center text-sm text-charcoal-muted">
                Loading Admin Dashboard...
              </div>
            }
          >
            <AdminPage />
          </Suspense>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        onProceedToCheckout={() => navigate('checkout')}
        onContinueShopping={() => navigate('menu')}
      />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MenuProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </MenuProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
