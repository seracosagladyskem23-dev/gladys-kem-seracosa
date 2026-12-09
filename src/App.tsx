/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { KafoodieProvider, useKafoodie } from './context/KafoodieContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StallDirectory } from './components/StallDirectory';
import { StallMenuView } from './components/StallMenuView';
import { AllMenusView } from './components/AllMenusView';
import { AuthView } from './components/AuthView';
import { ProfileView } from './components/ProfileView';
import { MyStallView } from './components/MyStallView';
import { OrdersView } from './components/OrdersView';
import { PaymentsView } from './components/PaymentsView';
import { StaffDeskView } from './components/StaffDeskView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { OrderBagDrawer } from './components/OrderBagDrawer';
import { Footer } from './components/Footer';

const KafoodieShell: React.FC = () => {
  const { currentView, toastMessage, dismissToast } = useKafoodie();

  const scrollToStalls = () => {
    const el = document.getElementById('stalls-directory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#18181B]">
      <Header />

      <main className="flex-1">
        {currentView === 'stalls' && (
          <>
            <HeroSection onExploreStalls={scrollToStalls} />
            <StallDirectory />
          </>
        )}
        {currentView === 'stall-detail' && <StallMenuView />}
        {currentView === 'menus' && <AllMenusView />}
        {currentView === 'orders' && <OrdersView />}
        {currentView === 'payments' && <PaymentsView />}
        {currentView === 'profile' && <ProfileView />}
        {currentView === 'my-stall' && <MyStallView />}
        {currentView === 'staff' && <StaffDeskView />}
        {currentView === 'admin' && <AdminConsoleView />}
        {currentView === 'auth' && <AuthView />}
      </main>

      <Footer />
      <OrderBagDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#18181B] text-white px-4 py-3 rounded-lg shadow-lg flex items-center justify-between gap-4 text-sm"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            className="text-xs text-white/70 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <KafoodieProvider>
      <KafoodieShell />
    </KafoodieProvider>
  );
}
