import React from 'react';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { HERO_IMAGE } from '../data/seedData';
import { useKafoodie } from '../context/KafoodieContext';

interface HeroSectionProps {
  onExploreStalls: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreStalls }) => {
  const { currentUser, stalls, setView } = useKafoodie();
  const [imgFailed, setImgFailed] = React.useState(false);

  const openStallsCount = stalls.filter((s) => s.isOpen).length;
  const totalMenuCount = stalls.reduce(
    (sum, s) => sum + s.menu.filter((m) => m.available).length,
    0,
  );

  return (
    <section className="border-b border-black/[0.08] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Balanced 2-column split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#52525B] mb-4">
                Independent Food Hall · Open Daily 7:30 AM – 10:30 PM
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#18181B] text-balance max-w-xl">
                Freshly cooked food stalls, ordered straight from the kitchen.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#52525B] leading-relaxed max-w-lg">
                Browse five chef-run kitchens under one roof—simmered tonkotsu
                broths, hardwood charcoal skewers, laminated morning pastries, and
                hand-whisked matcha ready for pickup or local delivery.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreStalls}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
              >
                <span>Browse Stalls</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setView('menus')}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#18181B]"
              >
                Explore Today’s Menus
              </button>

              {currentUser ? (
                <button
                  type="button"
                  onClick={() =>
                    setView(
                      currentUser.role === 'admin'
                        ? 'admin'
                        : currentUser.role === 'staff'
                          ? 'staff'
                          : 'profile',
                    )
                  }
                  className="text-sm font-medium text-[#52525B] hover:text-[#18181B] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Signed in as {currentUser.name} ({currentUser.role})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('auth')}
                  className="text-sm font-medium text-[#14532D] hover:text-[#166534] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In or Create Profile
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] sm:min-h-[360px]">
            <div className="w-full h-full rounded-xl overflow-hidden bg-[#F4F4F5] border border-black/[0.06]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Artisanal food hall spread with steaming ramen, grilled skewers, and flatbreads"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover aspect-[16/9]"
                />
              ) : (
                <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F4F4F5] to-[#E4E4E7]">
                  <UtensilsCrossed className="w-10 h-10 text-[#52525B] mb-3" />
                  <p className="font-display text-lg font-medium text-[#18181B]">
                    Kafoodie Central Kitchen Hall
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-column culinary summary strip directly below hero split */}
        <div className="mt-10 pt-8 border-t border-black/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#52525B]">Active Kitchens</p>
            <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
              {openStallsCount} Open Now
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#52525B]">Dishes Available</p>
            <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
              {totalMenuCount} Fresh Items
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#52525B]">Counter Pickup</p>
            <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
              10–25 min
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#52525B]">Free Local Delivery</p>
            <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
              Orders $35+
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
