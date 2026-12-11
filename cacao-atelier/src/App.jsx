import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { StoreProvider, useStore } from './store/StoreContext';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import CatalogView from './components/CatalogView';
import ProductDetailModal from './components/ProductDetailModal';
import GiftBoxBuilder from './components/GiftBoxBuilder';
import CartCheckoutDrawer from './components/CartCheckoutDrawer';
import OrderTrackingView from './components/OrderTrackingView';
import SubscriptionView from './components/SubscriptionView';
import ProfileView from './components/ProfileView';
import AdminDashboard from './components/AdminDashboard';

function AppShell() {
  const { isAdminRoute, activeTab, toast } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F2] text-[#21130D]">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {isAdminRoute ? (
          <AdminDashboard />
        ) : (
          <>
            {activeTab === 'catalog' && <CatalogView />}
            {activeTab === 'builder' && <GiftBoxBuilder />}
            {activeTab === 'tracking' && <OrderTrackingView />}
            {activeTab === 'subscription' && <SubscriptionView />}
            {activeTab === 'profile' && <ProfileView />}
          </>
        )}
      </main>

      <footer className="border-t border-[#E6DACB] bg-[#F3ECE3]/60 py-6 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B5344]">
          <div>
            <span className="font-display text-base font-semibold text-[#2C1810]">Cacao Atelier</span>{' '}
            • Handcrafted in Bengaluru • Cold-Chain Dispatched Across India
          </div>
          <div>
            Demo Promo Codes: <code className="font-semibold text-[#2C1810]">COCOA10</code> •{' '}
            <code className="font-semibold text-[#2C1810]">FESTIVE15</code> •{' '}
            <code className="font-semibold text-[#2C1810]">FREESHIP</code>
          </div>
        </div>
      </footer>

      <AuthModal />
      <ProductDetailModal />
      <CartCheckoutDrawer />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold ${
              toast.type === 'error'
                ? 'bg-red-950 text-red-50 border-red-700'
                : 'bg-[#1A0F0A] text-[#FBF7F2] border-[#C89B3C]/50'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#C89B3C] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
