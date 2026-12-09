import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { AppView } from '../types';

export const Header: React.FC = () => {
  const {
    currentUser,
    currentView,
    cart,
    setView,
    setBagOpen,
    logOut,
  } = useKafoodie();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNav = (view: AppView) => {
    setView(view);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-sm cursor-pointer ${
      active
        ? 'text-[#18181B] underline underline-offset-8 decoration-2 decoration-[#14532D]'
        : 'text-[#52525B] hover:text-[#18181B]'
    }`;

  const fourthNav: { label: string; view: AppView } =
    currentUser?.role === 'admin'
      ? { label: 'Admin', view: 'admin' }
      : currentUser?.role === 'staff'
        ? { label: 'Staff Desk', view: 'staff' }
        : currentUser?.role === 'vendor'
          ? { label: 'My Stall', view: 'my-stall' }
          : { label: 'Payments', view: 'payments' };

  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-black/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('stalls')}
          className="font-display text-2xl font-bold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded-sm"
        >
          Kafoodie
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => handleNav('stalls')}
            className={navLinkClass(
              currentView === 'stalls' || currentView === 'stall-detail',
            )}
          >
            Stalls
          </button>
          <button
            type="button"
            onClick={() => handleNav('menus')}
            className={navLinkClass(currentView === 'menus')}
          >
            Menus
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className={navLinkClass(currentView === 'orders')}
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => handleNav(fourthNav.view)}
            className={navLinkClass(currentView === fourthNav.view)}
          >
            {fourthNav.label}
          </button>
          {currentUser ? (
            <button
              type="button"
              onClick={() => handleNav('profile')}
              className={navLinkClass(currentView === 'profile')}
            >
              Profile
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className={navLinkClass(currentView === 'auth')}
            >
              Sign In
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Order Bag</span>
            {totalItems > 0 && (
              <span className="tabular-nums font-mono text-xs bg-white/20 px-1.5 py-0.5 rounded">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="md:hidden p-2.5 text-[#18181B] border border-black/10 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.08] bg-white px-4 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleNav('stalls')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
          >
            Stalls
          </button>
          <button
            type="button"
            onClick={() => handleNav('menus')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
          >
            Menus
          </button>
          <button
            type="button"
            onClick={() => handleNav('orders')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => handleNav('payments')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
          >
            Payments &amp; Wallet
          </button>
          {currentUser?.role === 'staff' && (
            <button
              type="button"
              onClick={() => handleNav('staff')}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
            >
              Staff Desk
            </button>
          )}
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
            >
              Admin Console
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav(currentUser ? 'profile' : 'auth')}
            className="text-left px-3 py-2.5 text-sm font-medium text-[#18181B] rounded-lg hover:bg-[#F4F4F5]"
          >
            {currentUser ? `Profile (${currentUser.name})` : 'Sign In / Log In'}
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={() => {
                logOut();
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#52525B] rounded-lg hover:bg-[#F4F4F5]"
            >
              Log Out
            </button>
          )}
        </div>
      )}
    </header>
  );
};
