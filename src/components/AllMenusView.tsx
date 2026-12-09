import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';

export const AllMenusView: React.FC = () => {
  const { stalls, openStall, addToCart } = useKafoodie();
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<string>('All');

  const allDishes = useMemo(() => {
    return stalls.flatMap((stall) =>
      stall.menu.map((item) => ({
        stall,
        item,
      })),
    );
  }, [stalls]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDishes.filter(({ stall, item }) => {
      const matchesFilter =
        filterMode === 'All' ||
        (filterMode === 'Vegetarian' &&
          item.dietaryTags.some((t) =>
            ['Vegetarian', 'Vegan'].includes(t),
          )) ||
        (filterMode === 'Spicy' &&
          item.dietaryTags.some((t) => t.toLowerCase().includes('spicy'))) ||
        (filterMode === 'Drinks & Sweets' &&
          item.category === 'Drinks & Sweets');

      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        stall.name.toLowerCase().includes(q);

      return matchesFilter && matchesQuery;
    });
  }, [allDishes, query, filterMode]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
            Hall Menus
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#52525B] max-w-xl">
            Browse every dish across all active stalls, filter by dietary style,
            and combine items from multiple kitchens into a single checkout.
          </p>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any dish or ingredient..."
            aria-label="Search menus"
            className="pl-10 pr-4 py-2.5 text-sm bg-white border border-black/[0.12] rounded-lg text-[#18181B] placeholder:text-[#71717A] w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
        {['All', 'Vegetarian', 'Spicy', 'Drinks & Sweets'].map((mode) => {
          const active = filterMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {mode === 'All' ? 'All Dishes' : mode}
            </button>
          );
        })}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(({ stall, item }) => (
            <article
              key={item.id}
              className="bg-white border border-black/[0.08] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#52525B]">
                  <button
                    type="button"
                    onClick={() => openStall(stall.id)}
                    className="font-medium text-[#14532D] hover:underline truncate cursor-pointer"
                  >
                    {stall.name}
                  </button>
                  <span className="shrink-0">{item.category}</span>
                </div>

                <div className="mt-2 flex items-start justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold text-[#18181B]">
                    {item.name}
                  </h2>
                  <span className="text-sm font-semibold text-[#18181B] tabular-nums shrink-0">
                    ${item.price.toFixed(2)}
                  </span>
                </div>

                <p className="mt-2 text-sm text-[#52525B] leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
                <span className="text-xs text-[#52525B] truncate">
                  {item.dietaryTags.length > 0
                    ? item.dietaryTags.join(' · ')
                    : `Prep ~${item.prepMinutes} min`}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openStall(stall.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                  >
                    Stall
                  </button>
                  <button
                    type="button"
                    disabled={!stall.isOpen || !item.available}
                    onClick={() => addToCart(stall, item, 1, [], '')}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] disabled:bg-[#A1A1AA] rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.available && stall.isOpen ? 'Add' : 'Unavailable'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 bg-white border border-black/[0.08] rounded-xl p-10 text-center">
          <p className="text-sm text-[#52525B]">
            No menu items matched your search.
          </p>
        </div>
      )}
    </section>
  );
};
