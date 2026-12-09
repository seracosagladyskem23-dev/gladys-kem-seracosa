import React, { useEffect, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { MenuItem } from '../types';

export const MyStallView: React.FC = () => {
  const {
    currentUser,
    stalls,
    createOrUpdateUserStall,
    addMenuItemToStall,
    toggleMenuItemAvailability,
    deleteMenuItem,
    setView,
    openStall,
  } = useKafoodie();

  const existingStall = currentUser
    ? stalls.find((s) => s.ownerId === currentUser.id)
    : undefined;

  const [name, setName] = useState(existingStall?.name ?? '');
  const [cuisine, setCuisine] = useState(
    existingStall?.cuisine ?? 'Street Kitchen',
  );
  const [bayLocation, setBayLocation] = useState(
    existingStall?.bayLocation ?? 'Bay 06 · Artisan Row',
  );
  const [tagline, setTagline] = useState(existingStall?.tagline ?? '');
  const [story, setStory] = useState(existingStall?.story ?? '');
  const [hours, setHours] = useState(
    existingStall?.hours ?? '11:00 AM – 9:30 PM',
  );
  const [prepTimeRange, setPrepTimeRange] = useState(
    existingStall?.prepTimeRange ?? '15–20 min',
  );
  const [isOpen, setIsOpen] = useState(existingStall?.isOpen ?? true);

  // Add Menu Item state
  const [dishName, setDishName] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrice, setDishPrice] = useState('14.50');
  const [dishCategory, setDishCategory] =
    useState<MenuItem['category']>('Signature Mains');
  const [dishTags, setDishTags] = useState('');
  const [dishPrep, setDishPrep] = useState('12');

  useEffect(() => {
    if (!existingStall) return;
    setName(existingStall.name);
    setCuisine(existingStall.cuisine);
    setBayLocation(existingStall.bayLocation);
    setTagline(existingStall.tagline);
    setStory(existingStall.story);
    setHours(existingStall.hours);
    setPrepTimeRange(existingStall.prepTimeRange);
    setIsOpen(existingStall.isOpen);
  }, [existingStall]);

  if (!currentUser) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#18181B]">
            Sign in to manage a stall
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Log in as Kenji Takahashi or create a Stall Partner profile to run
            your kitchen and menu.
          </p>
          <button
            type="button"
            onClick={() => setView('auth')}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
          >
            Go to Sign In
          </button>
        </div>
      </section>
    );
  }

  const handleSaveStall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !tagline.trim()) return;
    createOrUpdateUserStall({
      name,
      cuisine,
      bayLocation,
      tagline,
      story,
      hours,
      prepTimeRange,
      isOpen,
    });
  };

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!existingStall || !dishName.trim()) return;
    const parsedPrice = Math.max(1, parseFloat(dishPrice) || 12);
    const parsedPrep = Math.max(1, parseInt(dishPrep, 10) || 10);
    const tags = dishTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    addMenuItemToStall(existingStall.id, {
      name: dishName.trim(),
      description:
        dishDesc.trim() || 'Freshly prepared to order from our stall kitchen.',
      price: parsedPrice,
      category: dishCategory,
      dietaryTags: tags,
      prepMinutes: parsedPrep,
      available: true,
    });

    setDishName('');
    setDishDesc('');
    setDishPrice('14.50');
    setDishTags('');
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => setView('profile')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Profile</span>
        </button>

        {existingStall && (
          <button
            type="button"
            onClick={() => openStall(existingStall.id)}
            className="text-sm font-semibold text-[#14532D] hover:underline cursor-pointer"
          >
            Preview Public Stall Page
          </button>
        )}
      </div>

      <h1 className="font-display text-3xl font-semibold text-[#18181B]">
        {existingStall ? `Manage ${existingStall.name}` : 'Open Your Food Stall'}
      </h1>
      <p className="mt-2 text-sm text-[#52525B]">
        Configure your stall storefront, operating status, and live kitchen menu.
      </p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Stall Profile Form */}
        <form
          onSubmit={handleSaveStall}
          className="lg:col-span-6 bg-white border border-black/[0.08] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#18181B]">
            Stall Details
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#18181B] mb-1">
              Stall Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kyoto Yakitori Bar"
              className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                Cuisine Category
              </label>
              <input
                type="text"
                required
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                Bay Location
              </label>
              <input
                type="text"
                value={bayLocation}
                onChange={(e) => setBayLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                Operating Hours
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1">
                Prep Time Estimate
              </label>
              <input
                type="text"
                value={prepTimeRange}
                onChange={(e) => setPrepTimeRange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#18181B] mb-1">
              Tagline
            </label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line summary of your signature dishes"
              className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#18181B] mb-1">
              Kitchen Story
            </label>
            <textarea
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Share your ingredients, craft, and culinary background..."
              className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
            />
          </div>

          <label className="flex items-center gap-3 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
              className="w-4 h-4 accent-[#14532D]"
            />
            <span className="text-sm font-medium text-[#18181B]">
              Stall Open &amp; Accepting Orders
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
          >
            {existingStall ? 'Update Stall Info' : 'Publish New Stall'}
          </button>
        </form>

        {/* Menu Builder Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white border border-black/[0.08] rounded-xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              Add Menu Dish
            </h2>
            {!existingStall ? (
              <p className="mt-2 text-sm text-[#52525B]">
                Save your stall details first to start adding dishes to your menu.
              </p>
            ) : (
              <form onSubmit={handleAddDish} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    required
                    value={dishName}
                    onChange={(e) => setDishName(e.target.value)}
                    placeholder="e.g. Charred Pork Belly Skewers"
                    className="w-full px-3.5 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B] mb-1">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="1"
                      required
                      value={dishPrice}
                      onChange={(e) => setDishPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm tabular-nums border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B] mb-1">
                      Prep (min)
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={dishPrep}
                      onChange={(e) => setDishPrep(e.target.value)}
                      className="w-full px-3 py-2 text-sm tabular-nums border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B] mb-1">
                      Section
                    </label>
                    <select
                      value={dishCategory}
                      onChange={(e) =>
                        setDishCategory(e.target.value as MenuItem['category'])
                      }
                      className="w-full px-2.5 py-2 text-sm border border-black/[0.12] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    >
                      <option value="Signature Mains">Signature Mains</option>
                      <option value="Small Plates">Small Plates</option>
                      <option value="Drinks & Sweets">Drinks &amp; Sweets</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={dishDesc}
                    onChange={(e) => setDishDesc(e.target.value)}
                    placeholder="Key ingredients and preparation..."
                    className="w-full px-3.5 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Dietary Labels (comma separated)
                  </label>
                  <input
                    type="text"
                    value={dishTags}
                    onChange={(e) => setDishTags(e.target.value)}
                    placeholder="e.g. Spicy, Gluten-Free"
                    className="w-full px-3.5 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 text-sm font-semibold text-white bg-[#18181B] hover:bg-black rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Item to Menu</span>
                </button>
              </form>
            )}
          </div>

          {existingStall && (
            <div className="bg-white border border-black/[0.08] rounded-xl p-6">
              <h3 className="font-display text-lg font-semibold text-[#18181B]">
                Current Menu ({existingStall.menu.length})
              </h3>
              <div className="mt-4 divide-y divide-black/[0.06]">
                {existingStall.menu.length === 0 ? (
                  <p className="text-sm text-[#52525B] py-4">
                    No dishes added yet.
                  </p>
                ) : (
                  existingStall.menu.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#18181B] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#52525B] tabular-nums">
                          ${item.price.toFixed(2)} · {item.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMenuItemAvailability(existingStall.id, item.id)
                          }
                          className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer ${
                            item.available
                              ? 'border-[#14532D]/30 text-[#14532D]'
                              : 'border-[#B45309]/30 text-[#B45309]'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold Out'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() =>
                            deleteMenuItem(existingStall.id, item.id)
                          }
                          className="p-1.5 text-[#52525B] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
