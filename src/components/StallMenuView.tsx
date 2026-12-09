import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Plus, Store, X } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { MenuItem, MenuOption } from '../types';

const ItemCustomizeModal: React.FC<{
  item: MenuItem;
  onClose: () => void;
  onConfirm: (
    qty: number,
    selectedOptions: MenuOption[],
    instructions: string,
  ) => void;
}> = ({ item, onClose, onConfirm }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [instructions, setInstructions] = useState('');

  const options = item.options ?? [];
  const selectedOptions = options.filter((o) => selectedIds.includes(o.id));
  const unitPrice =
    item.price + selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0);
  const lineTotal = unitPrice * quantity;

  const toggleOption = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
    >
      <div className="bg-white border border-black/[0.08] rounded-xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-black/[0.08] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#52525B]">{item.category}</p>
            <h3
              id="customize-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-[#18181B]"
            >
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization"
            className="p-2 text-[#52525B] hover:text-[#18181B] rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <p className="text-sm text-[#52525B] leading-relaxed">
            {item.description}
          </p>

          {options.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-[#18181B] mb-3">
                Kitchen Add-Ons &amp; Preferences
              </h4>
              <div className="space-y-2">
                {options.map((opt) => {
                  const checked = selectedIds.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#14532D] bg-[#14532D]/[0.04]'
                          : 'border-black/[0.08] hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(opt.id)}
                          className="w-4 h-4 accent-[#14532D] rounded"
                        />
                        <span className="text-sm font-medium text-[#18181B]">
                          {opt.label}
                        </span>
                      </div>
                      <span className="text-sm text-[#52525B] tabular-nums">
                        {opt.priceDelta > 0
                          ? `+$${opt.priceDelta.toFixed(2)}`
                          : 'No charge'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="special-notes"
              className="block text-sm font-semibold text-[#18181B] mb-2"
            >
              Special Kitchen Instructions
            </label>
            <textarea
              id="special-notes"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Allergies, spice adjustments, or sauce on the side..."
              className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-black/[0.08] bg-[#FAFAFA] flex items-center justify-between gap-4">
          <div className="flex items-center border border-black/[0.12] bg-white rounded-lg">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="px-3.5 py-2 text-sm font-semibold text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
            >
              −
            </button>
            <span className="px-3 text-sm font-semibold tabular-nums text-[#18181B]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="px-3.5 py-2 text-sm font-semibold text-[#18181B] hover:bg-[#F4F4F5] cursor-pointer"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => onConfirm(quantity, selectedOptions, instructions)}
            className="flex-1 sm:flex-none px-6 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors tabular-nums cursor-pointer"
          >
            Add to Order · ${lineTotal.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
};

export const StallMenuView: React.FC = () => {
  const {
    stalls,
    selectedStallId,
    currentUser,
    setView,
    addToCart,
    setBagOpen,
    cart,
  } = useKafoodie();

  const stall = useMemo(
    () => stalls.find((s) => s.id === selectedStallId) ?? stalls[0],
    [stalls, selectedStallId],
  );

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  if (!stall) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-[#52525B]">Stall not found.</p>
      </div>
    );
  }

  const categories = ['All', 'Signature Mains', 'Small Plates', 'Drinks & Sweets'];
  const visibleItems = stall.menu.filter(
    (item) => activeCategory === 'All' || item.category === activeCategory,
  );

  const isOwner = currentUser && stall.ownerId === currentUser.id;
  const stallBagCount = cart
    .filter((c) => c.stallId === stall.id)
    .reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => setView('stalls')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Food Stalls</span>
        </button>

        {isOwner && (
          <button
            type="button"
            onClick={() => setView('my-stall')}
            className="px-4 py-2 text-xs font-semibold text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg cursor-pointer"
          >
            Edit Stall &amp; Menu
          </button>
        )}
      </div>

      {/* Stall Overview Split */}
      <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 bg-[#F4F4F5] min-h-[240px]">
          {!imgFailed ? (
            <img
              src={stall.imageUrl}
              alt={stall.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full lg:h-full object-cover aspect-[4/3]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <Store className="w-10 h-10 text-[#52525B] mb-2" />
              <p className="font-display text-lg text-[#18181B]">{stall.name}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] tabular-nums">
              <span>{stall.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span>{stall.bayLocation}</span>
              <span aria-hidden="true">·</span>
              <span>Hours {stall.hours}</span>
            </div>

            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
              {stall.name}
            </h1>

            <p className="mt-3 text-base text-[#18181B] font-medium">
              {stall.tagline}
            </p>
            <p className="mt-2 text-sm text-[#52525B] leading-relaxed max-w-2xl">
              {stall.story}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-4 text-sm">
            <div className="flex items-center gap-4 text-[#52525B] tabular-nums">
              <span>
                Rating <strong className="text-[#18181B]">{stall.rating.toFixed(1)}</strong> ({stall.reviewCount} reviews)
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {stall.prepTimeRange}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  stall.isOpen
                    ? 'font-semibold text-[#14532D]'
                    : 'font-semibold text-[#B45309]'
                }
              >
                {stall.isOpen ? 'Accepting Orders' : 'Kitchen Closed'}
              </span>
            </div>

            {stallBagCount > 0 && (
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="text-sm font-semibold text-[#14532D] hover:text-[#166534] underline underline-offset-4 cursor-pointer tabular-nums"
              >
                View {stallBagCount} item{stallBagCount > 1 ? 's' : ''} in bag
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-1.5 overflow-x-auto"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#18181B] text-white'
                    : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {cat === 'All' ? 'Full Menu' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid */}
      {visibleItems.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleItems.map((item) => {
            const inCartQty = cart
              .filter((c) => c.menuItem.id === item.id)
              .reduce((sum, c) => sum + c.quantity, 0);

            return (
              <div
                key={item.id}
                className={`bg-white border border-black/[0.08] rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  !item.available ? 'opacity-60' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#52525B] flex flex-wrap items-center gap-1.5">
                        <span>{item.category}</span>
                        {item.dietaryTags.map((tag) => (
                          <React.Fragment key={tag}>
                            <span aria-hidden="true">·</span>
                            <span>{tag}</span>
                          </React.Fragment>
                        ))}
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-[#18181B]">
                        {item.name}
                      </h3>
                    </div>
                    <span className="text-base font-semibold text-[#18181B] tabular-nums shrink-0">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#52525B] tabular-nums">
                    Prep ~{item.prepMinutes} min
                    {item.options && item.options.length > 0
                      ? ` · ${item.options.length} customization options`
                      : ''}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    {!stall.isOpen || !item.available ? (
                      <span className="text-xs font-medium text-[#B45309]">
                        {!stall.isOpen ? 'Stall Closed' : 'Sold Out'}
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setCustomizingItem(item)}
                          className="px-3 py-2 text-xs font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Customize
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(stall, item, 1, [], '')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {inCartQty > 0 ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span className="tabular-nums">Add ({inCartQty})</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 bg-white border border-black/[0.08] rounded-xl p-10 text-center">
          <p className="text-sm text-[#52525B]">
            No menu items in this category yet.
          </p>
        </div>
      )}

      {customizingItem && (
        <ItemCustomizeModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(qty, opts, notes) => {
            addToCart(stall, customizingItem, qty, opts, notes);
            setCustomizingItem(null);
          }}
        />
      )}
    </div>
  );
};
