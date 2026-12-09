import React from 'react';
import { useKafoodie } from '../context/KafoodieContext';

export const Footer: React.FC = () => {
  const { setView, currentUser } = useKafoodie();

  return (
    <footer className="border-t border-black/[0.08] bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="font-display text-lg font-bold text-[#18181B]">
            Kafoodie
          </span>
          <p className="mt-1 text-xs text-[#52525B]">
            Central Food Hall · 410 Market Passage · Open Daily 7:30 AM – 10:30 PM
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#52525B]"
        >
          <button
            type="button"
            onClick={() => setView('stalls')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Stalls
          </button>
          <button
            type="button"
            onClick={() => setView('menus')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Menus
          </button>
          <button
            type="button"
            onClick={() => setView('orders')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => setView('payments')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            Payments
          </button>
          {currentUser?.role === 'staff' && (
            <button
              type="button"
              onClick={() => setView('staff')}
              className="hover:text-[#18181B] cursor-pointer"
            >
              Staff Desk
            </button>
          )}
          {currentUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-[#18181B] cursor-pointer"
            >
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => setView(currentUser ? 'profile' : 'auth')}
            className="hover:text-[#18181B] cursor-pointer"
          >
            {currentUser ? 'Profile' : 'Sign In'}
          </button>
        </nav>
      </div>
    </footer>
  );
};
