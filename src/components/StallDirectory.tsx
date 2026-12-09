import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Store } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { Stall } from '../types';

const StallCard: React.FC<{ stall: Stall; onSelect: (id: string) => void }> = ({
  stall,
  onSelect,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const availableCount = stall.menu.filter((m) => m.available).length;

  return (
    <article className="group bg-white border border-black/[0.08] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(stall.id)}
        className="text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#14532D]"
      >
        <div className="w-full aspect-[4/3] bg-[#F4F4F5] overflow-hidden border-b border-black/[0.06]">
          {!imgFailed ? (
            <img
              src={stall.imageUrl}
              alt={`${stall.name} signature dish`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F4F4F5] to-[#E4E4E7]">
              <Store className="w-8 h-8 text-[#52525B] mb-2" />
              <span className="font-display text-base font-medium text-[#18181B]">
                {stall.name}
              </span>
            </div>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Clean unboxed metadata with typographic separators */}
            <div className="flex items-center gap-2 text-xs text-[#52525B] tabular-nums">
              <span>{stall.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span>{stall.bayLocation}</span>
            </div>

            <div className="mt-2 flex items-start justify-between gap-3">
              <h3 className="font-display text-xl font-semibold text-[#18181B] group-hover:text-[#14532D] transition-colors">
                {stall.name}
              </h3>
              <ArrowUpRight
                className="w-4 h-4 text-[#52525B] group-hover:text-[#14532D] shrink-0 mt-1 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </div>

            <p className="mt-2 text-sm text-[#52525B] leading-relaxed line-clamp-2">
              {stall.tagline}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-black/[0.06] flex items-center justify-between text-xs text-[#52525B] tabular-nums">
            <span>
              {stall.rating.toFixed(1)} ({stall.reviewCount}) · {stall.prepTimeRange}
            </span>
            <span
              className={
                stall.isOpen
                  ? 'font-semibold text-[#14532D]'
                  : 'font-medium text-[#B45309]'
              }
            >
              {stall.isOpen ? `Open · ${availableCount} dishes` : 'Closed'}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
};

export const StallDirectory: React.FC = () => {
  const { stalls, openStall, currentUser, setView } = useKafoodie();
  const [selectedCuisine, setSelectedCuisine] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const cuisines = useMemo(() => {
    const unique = Array.from(new Set(stalls.map((s) => s.cuisine)));
    return ['All', ...unique];
  }, [stalls]);

  const filteredStalls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stalls.filter((stall) => {
      const matchesCuisine =
        selectedCuisine === 'All' || stall.cuisine === selectedCuisine;
      const matchesQuery =
        !q ||
        stall.name.toLowerCase().includes(q) ||
        stall.cuisine.toLowerCase().includes(q) ||
        stall.tagline.toLowerCase().includes(q) ||
        stall.menu.some((m) => m.name.toLowerCase().includes(q));
      return matchesCuisine && matchesQuery;
    });
  }, [stalls, selectedCuisine, searchQuery]);

  return (
    <section id="stalls-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#18181B] tracking-tight">
            Food Stalls
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#52525B] max-w-xl">
            Select a stall counter to customize dishes, check kitchen prep times,
            and add items to your order bag.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stalls or dishes..."
              aria-label="Search stalls or dishes"
              className="pl-10 pr-4 py-2.5 text-sm bg-white border border-black/[0.12] rounded-lg text-[#18181B] placeholder:text-[#71717A] w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>

          <button
            type="button"
            onClick={() => setView(currentUser ? 'my-stall' : 'auth')}
            className="px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? 'Manage My Stall' : 'Partner With Us'}
          </button>
        </div>
      </div>

      {/* Interactive Cuisine Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter stalls by cuisine"
        className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2"
      >
        {cuisines.map((cuisine) => {
          const active = selectedCuisine === cuisine;
          return (
            <button
              key={cuisine}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCuisine(cuisine)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B] hover:bg-[#E4E4E7]'
              }`}
            >
              {cuisine === 'All' ? 'All Stalls' : cuisine}
            </button>
          );
        })}
      </div>

      {/* Stalls Grid */}
      {filteredStalls.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredStalls.map((stall) => (
            <StallCard key={stall.id} stall={stall} onSelect={openStall} />
          ))}
        </div>
      ) : (
        <div className="mt-10 bg-white border border-black/[0.08] rounded-xl p-10 text-center">
          <p className="font-display text-xl font-medium text-[#18181B]">
            No stalls match “{searchQuery}”
          </p>
          <p className="mt-2 text-sm text-[#52525B]">
            Clear your search or switch back to all cuisines to view every open kitchen.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCuisine('All');
            }}
            className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
};
