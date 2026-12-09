import React, { useEffect, useState } from 'react';
import { CreditCard, LogOut, Shield, Store, Utensils } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';

const DIETARY_OPTIONS = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'No Peanuts',
  'Extra Spicy',
  'Dairy-Free',
];

export const ProfileView: React.FC = () => {
  const { currentUser, orders, stalls, updateProfile, logOut, setView } =
    useKafoodie();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [bio, setBio] = useState(currentUser?.bio ?? '');
  const [dietary, setDietary] = useState<string[]>(
    currentUser?.dietaryPreferences ?? [],
  );

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone);
    setAddress(currentUser.address);
    setBio(currentUser.bio);
    setDietary(currentUser.dietaryPreferences);
  }, [currentUser]);

  if (!currentUser) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#18181B]">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Manage your saved address, wallet balance, dietary notes, and
            role tools after signing in.
          </p>
          <button
            type="button"
            onClick={() => setView('auth')}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
          >
            Sign In / Log In
          </button>
        </div>
      </section>
    );
  }

  const initials = currentUser.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const userOrdersCount = orders.filter(
    (o) => o.userId === currentUser.id,
  ).length;
  const ownedStall = stalls.find((s) => s.ownerId === currentUser.id);

  const roleLabel: Record<typeof currentUser.role, string> = {
    customer: 'Customer Account',
    staff: 'Kitchen & Counter Staff',
    vendor: 'Stall Partner',
    admin: 'Hall Administrator',
  };

  const toggleDietary = (tag: string) => {
    setDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      bio: bio.trim(),
      dietaryPreferences: dietary,
    });
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-black/[0.08]">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-display text-xl font-semibold shrink-0"
            style={{ backgroundColor: currentUser.avatarColor }}
          >
            {initials}
          </div>
          <div>
            <p className="text-xs text-[#52525B]">
              {roleLabel[currentUser.role]} · Joined{' '}
              {new Date(currentUser.joinedAt).toLocaleDateString()}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">
              {currentUser.name}
            </h1>
            <p className="text-sm text-[#52525B]">{currentUser.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {currentUser.role === 'admin' && (
            <button
              type="button"
              onClick={() => setView('admin')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg cursor-pointer"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              <span>Admin Console</span>
            </button>
          )}

          {(currentUser.role === 'staff' || currentUser.role === 'admin') && (
            <button
              type="button"
              onClick={() => setView('staff')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg cursor-pointer"
            >
              <Utensils className="w-4 h-4" aria-hidden="true" />
              <span>Staff Desk</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setView('my-stall')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg cursor-pointer"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            <span>{ownedStall ? `Manage ${ownedStall.name}` : 'Open a Stall'}</span>
          </button>

          <button
            type="button"
            onClick={logOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Summary & Wallet Column */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-black/[0.08] rounded-xl p-6">
            <h2 className="text-sm font-semibold text-[#18181B]">
              Account &amp; Wallet Summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#52525B]">Wallet Balance</dt>
                <dd className="font-semibold text-[#14532D] tabular-nums">
                  ${currentUser.walletBalance.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#52525B]">Saved Cards</dt>
                <dd className="font-semibold text-[#18181B] tabular-nums">
                  {currentUser.savedPaymentMethods.length}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#52525B]">Orders Placed</dt>
                <dd className="font-semibold text-[#18181B] tabular-nums">
                  {userOrdersCount}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#52525B]">Owned Stall</dt>
                <dd className="font-semibold text-[#18181B]">
                  {ownedStall ? ownedStall.name : 'None yet'}
                </dd>
              </div>
            </dl>
            <div className="mt-5 space-y-2">
              <button
                type="button"
                onClick={() => setView('payments')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Manage Payments &amp; Wallet</span>
              </button>
              <button
                type="button"
                onClick={() => setView('orders')}
                className="w-full py-2.5 text-xs font-semibold text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg transition-colors cursor-pointer"
              >
                View Order History
              </button>
            </div>
          </div>
        </div>

        {/* Editable Profile Form */}
        <div className="lg:col-span-8 bg-white border border-black/[0.08] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-[#18181B]">
            Profile Details
          </h2>
          <p className="mt-1 text-sm text-[#52525B]">
            Your contact details pre-fill automatically during order checkout.
          </p>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-semibold text-[#18181B] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0192"
                  className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-address"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                Default Delivery Address
              </label>
              <input
                id="profile-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, apartment, and city"
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                Food Notes &amp; Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share favorite cuisines or delivery drop-off instructions..."
                className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#18181B] mb-2">
                Dietary Preferences
              </span>
              <div className="flex flex-wrap gap-2">
                {DIETARY_OPTIONS.map((tag) => {
                  const active = dietary.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleDietary(tag)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : 'bg-white text-[#52525B] border-black/[0.12] hover:text-[#18181B]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
