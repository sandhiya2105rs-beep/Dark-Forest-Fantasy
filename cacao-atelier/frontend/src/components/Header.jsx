import React from 'react';
import {
  Gift,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  UserCheck,
  CalendarHeart,
} from 'lucide-react';
import { useStore } from '../store/StoreContext';

export default function Header() {
  const {
    state,
    isAdminRoute,
    toggleAdminView,
    activeTab,
    setActiveTab,
    setAuthModalOpen,
    setCartDrawerOpen,
    cartCount,
    signOutToGuest,
  } = useStore();

  const navItems = [
    { id: 'catalog', label: 'Catalog', icon: Store },
    { id: 'builder', label: 'Gift Box Builder', icon: Gift },
    { id: 'tracking', label: 'Order Tracking', icon: PackageCheck },
    { id: 'subscription', label: 'Tasting Club', icon: CalendarHeart },
    { id: 'profile', label: 'Profile & Gifting', icon: User },
  ];

  const isCustomer = state.authMode === 'customer';

  return (
    <header className="sticky top-0 z-40 bg-[#1A0F0A]/95 backdrop-blur-md text-[#FBF7F2] border-b border-[#C89B3C]/25 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              if (isAdminRoute) toggleAdminView(false);
              setActiveTab('catalog');
            }}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C89B3C] to-[#8C641D] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-[#1A0F0A]" />
            </div>
            <div>
              <div className="font-display text-xl sm:text-2xl font-semibold tracking-wide text-[#FBF7F2] leading-none">
                Cacao Atelier
              </div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-[#E8D5A7]/80 mt-0.5">
                Single-Origin Chocolatier
              </div>
            </div>
          </button>

          {/* Desktop Customer Navigation */}
          {!isAdminRoute && (
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#C89B3C] text-[#1A0F0A] shadow-sm'
                        : 'text-[#F3ECE3]/85 hover:text-[#FBF7F2] hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {isAdminRoute && (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C89B3C]/15 border border-[#C89B3C]/40 text-[#E8D5A7] text-xs font-medium tracking-wide">
              <ShieldCheck className="w-4 h-4 text-[#C89B3C]" />
              <span>Chocolatier Operations & Admin View (/admin)</span>
            </div>
          )}

          {/* Right Controls: Customer/Guest Switch, Admin Toggle, Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Customer / Guest Pill */}
            {!isAdminRoute && (
              <div className="flex items-center gap-1.5">
                {isCustomer ? (
                  <div className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-lg px-2.5 py-1.5">
                    <UserCheck className="w-4 h-4 text-[#C89B3C]" />
                    <span className="hidden sm:inline text-xs font-medium text-[#FBF7F2] max-w-[110px] truncate">
                      {state.user?.name}
                    </span>
                    <button
                      type="button"
                      onClick={signOutToGuest}
                      title="Switch to Guest"
                      className="text-[11px] text-[#E8D5A7] hover:text-white underline ml-1 cursor-pointer"
                    >
                      Switch to Guest
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg px-3 py-1.5 text-xs font-medium text-[#E8D5A7] transition cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Guest</span>
                    <span className="text-[#C89B3C] font-semibold">• Sign In</span>
                  </button>
                )}
              </div>
            )}

            {/* Admin Route Toggle */}
            <button
              type="button"
              onClick={() => toggleAdminView()}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                isAdminRoute
                  ? 'bg-[#C89B3C] text-[#1A0F0A] border-[#C89B3C]'
                  : 'bg-transparent text-[#E8D5A7] border-[#C89B3C]/40 hover:bg-[#C89B3C]/15'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isAdminRoute ? 'Storefront' : 'Admin'}</span>
            </button>

            {/* Cart Button */}
            {!isAdminRoute && (
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative flex items-center gap-2 bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] font-semibold px-3.5 py-1.5 rounded-lg text-sm transition shadow-sm cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#1A0F0A] text-[#FBF7F2] text-xs flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Navigation Bar */}
        {!isAdminRoute && (
          <nav className="flex lg:hidden items-center gap-1 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#C89B3C] text-[#1A0F0A]'
                      : 'text-[#F3ECE3]/80 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
