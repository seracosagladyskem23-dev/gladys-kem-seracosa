import React, { useState } from 'react';
import { CreditCard, Plus, Trash2, Wallet } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { SavedPaymentMethod } from '../types';

export const PaymentsView: React.FC = () => {
  const {
    currentUser,
    transactions,
    addSavedPaymentMethod,
    removeSavedPaymentMethod,
    setDefaultPaymentMethod,
    topUpWallet,
    setView,
  } = useKafoodie();

  const [showAddCard, setShowAddCard] = useState(false);
  const [label, setLabel] = useState('');
  const [brand, setBrand] = useState<SavedPaymentMethod['brand']>('Visa');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cardError, setCardError] = useState<string | null>(null);

  const [topUpAmount, setTopUpAmount] = useState('25');

  if (!currentUser) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#18181B]">
            Sign in to manage payments &amp; wallet
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Save cards, load your Kafoodie Hall Wallet, and view itemized
            payment receipts for every order.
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

  const userTransactions = transactions.filter(
    (t) => t.userId === currentUser.id,
  );

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    setCardError(null);
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 4 || !expiry.trim()) {
      setCardError('Enter at least the last 4 digits and a valid MM/YY expiry.');
      return;
    }
    const last4 = digits.slice(-4);
    addSavedPaymentMethod({
      label: label.trim() || `${brand} Card`,
      brand,
      last4,
      expiry: expiry.trim(),
      isDefault: currentUser.savedPaymentMethods.length === 0,
    });
    setLabel('');
    setCardNumber('');
    setExpiry('');
    setShowAddCard(false);
  };

  const handleTopUp = (amount: number) => {
    const source =
      currentUser.savedPaymentMethods.find((m) => m.isDefault) ??
      currentUser.savedPaymentMethods[0];
    const sourceLabel = source
      ? `${source.brand} •••• ${source.last4}`
      : 'Instant Bank Transfer';
    topUpWallet(amount, sourceLabel);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
            Payments &amp; Hall Wallet
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#52525B]">
            Manage saved payment cards, preload your Kafoodie Wallet, and review
            transaction receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setView('orders')}
          className="px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          View Active Orders
        </button>
      </div>

      {/* Wallet + Saved Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kafoodie Wallet */}
        <div className="lg:col-span-5 bg-white border border-black/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#52525B]">
                Kafoodie Hall Wallet
              </span>
              <Wallet className="w-5 h-5 text-[#14532D]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-4xl font-semibold text-[#18181B] tabular-nums">
              ${currentUser.walletBalance.toFixed(2)}
            </p>
            <p className="mt-1.5 text-xs text-[#52525B]">
              Accepted at every stall counter and eligible for instant refunds.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-black/[0.06] space-y-3">
            <p className="text-xs font-semibold text-[#18181B]">
              Quick Wallet Top-Up
            </p>
            <div className="flex items-center gap-2">
              {[15, 25, 50].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleTopUp(amt)}
                  className="flex-1 py-2 text-xs font-semibold text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg tabular-nums cursor-pointer"
                >
                  +${amt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = parseFloat(topUpAmount);
                if (parsed > 0) handleTopUp(parsed);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="number"
                min="5"
                max="500"
                step="5"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                aria-label="Custom wallet top-up amount"
                className="w-28 px-3 py-2 text-sm tabular-nums border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
              />
              <button
                type="submit"
                className="flex-1 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
              >
                Add Funds
              </button>
            </form>
          </div>
        </div>

        {/* Saved Payment Methods */}
        <div className="lg:col-span-7 bg-white border border-black/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              Saved Payment Methods
            </h2>
            <button
              type="button"
              onClick={() => setShowAddCard((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#18181B] hover:bg-black rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showAddCard ? 'Cancel' : 'Add Card'}</span>
            </button>
          </div>

          {showAddCard && (
            <form
              onSubmit={handleAddCard}
              className="mt-4 p-4 bg-[#FAFAFA] border border-black/[0.08] rounded-lg space-y-3"
            >
              {cardError && (
                <p className="text-xs text-[#991B1B]">{cardError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Card Nickname
                  </label>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Personal Visa"
                    className="w-full px-3 py-2 text-sm bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Network
                  </label>
                  <select
                    value={brand}
                    onChange={(e) =>
                      setBrand(e.target.value as SavedPaymentMethod['brand'])
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  >
                    <option value="Visa">Visa</option>
                    <option value="Mastercard">Mastercard</option>
                    <option value="Amex">Amex</option>
                    <option value="Digital Wallet">Digital Wallet</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-1">
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="08/29"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
              >
                Save Payment Method
              </button>
            </form>
          )}

          <div className="mt-5 divide-y divide-black/[0.06]">
            {currentUser.savedPaymentMethods.length === 0 ? (
              <p className="py-6 text-sm text-[#52525B]">
                No saved cards yet. Add a card above or save one during checkout.
              </p>
            ) : (
              currentUser.savedPaymentMethods.map((pm) => (
                <div
                  key={pm.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CreditCard
                      className="w-5 h-5 text-[#52525B] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#18181B] truncate">
                        {pm.label} · {pm.brand} •••• {pm.last4}
                      </p>
                      <p className="text-xs text-[#52525B] tabular-nums">
                        Expires {pm.expiry}
                        {pm.isDefault ? ' · Default' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!pm.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultPaymentMethod(pm.id)}
                        className="px-2.5 py-1 text-xs font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${pm.label}`}
                      onClick={() => removeSavedPaymentMethod(pm.id)}
                      className="p-1.5 text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Transaction Receipts Table */}
      <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-black/[0.08]">
          <h2 className="font-display text-xl font-semibold text-[#18181B]">
            Payment History
          </h2>
        </div>

        {userTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52525B]">
            No payment transactions recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                  <th className="py-3 px-6">Reference</th>
                  <th className="py-3 px-4">Order &amp; Stall</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {userTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-[#FAFAFA]">
                    <td className="py-3 px-6 font-mono text-xs text-[#18181B]">
                      {txn.reference}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#18181B]">
                        {txn.stallName}
                      </p>
                      <p className="text-xs text-[#52525B] tabular-nums">
                        #{txn.orderNumber} ·{' '}
                        {new Date(txn.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#52525B]">
                      {txn.methodDetail}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold ${
                          txn.status === 'Paid'
                            ? 'text-[#14532D]'
                            : txn.status === 'Pending Collection'
                              ? 'text-[#B45309]'
                              : 'text-[#52525B]'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right font-semibold text-[#18181B] tabular-nums">
                      ${txn.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
