import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import {
  FulfillmentType,
  PaymentMethodType,
  SavedPaymentMethod,
} from '../types';

export const OrderBagDrawer: React.FC = () => {
  const {
    cart,
    isBagOpen,
    currentUser,
    setBagOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    setView,
  } = useKafoodie();

  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>('pickup');
  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentUser?.address ?? '',
  );

  const savedCards = currentUser?.savedPaymentMethods ?? [];
  const defaultCard =
    savedCards.find((m) => m.isDefault) ?? savedCards[0] ?? null;

  const [paymentMethodType, setPaymentMethodType] =
    useState<PaymentMethodType>(defaultCard ? 'Saved Card' : 'New Card');
  const [selectedCardId, setSelectedCardId] = useState<string>(
    defaultCard?.id ?? '',
  );
  const [newCardBrand, setNewCardBrand] =
    useState<SavedPaymentMethod['brand']>('Visa');
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardExpiry, setNewCardExpiry] = useState('');
  const [newCardLabel, setNewCardLabel] = useState('');
  const [saveNewCard, setSaveNewCard] = useState(true);

  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
      setDeliveryAddress((prev) => prev || currentUser.address);
      const def =
        currentUser.savedPaymentMethods.find((m) => m.isDefault) ??
        currentUser.savedPaymentMethods[0];
      if (def) {
        setSelectedCardId(def.id);
        setPaymentMethodType('Saved Card');
      }
    }
  }, [currentUser]);

  const groupedByStall = useMemo(() => {
    const map = new Map<string, typeof cart>();
    for (const item of cart) {
      const existing = map.get(item.stallName) ?? [];
      existing.push(item);
      map.set(item.stallName, existing);
    }
    return Array.from(map.entries());
  }, [cart]);

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, ci) => {
        const optTotal = ci.selectedOptions.reduce(
          (s, o) => s + o.priceDelta,
          0,
        );
        return sum + (ci.menuItem.price + optTotal) * ci.quantity;
      }, 0),
    [cart],
  );

  const deliveryFee =
    fulfillmentType === 'delivery' && subtotal > 0 && subtotal < 35
      ? 3.5 * groupedByStall.length
      : 0;
  const total = subtotal + deliveryFee;

  if (!isBagOpen) return null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Please enter your name and phone number for the kitchen ticket.');
      return;
    }
    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Please enter a delivery street address.');
      return;
    }

    const result = placeOrder({
      customerName,
      customerPhone,
      fulfillmentType,
      deliveryAddress,
      paymentMethodType,
      savedPaymentMethodId: selectedCardId,
      newCard:
        paymentMethodType === 'New Card'
          ? {
              label: newCardLabel,
              brand: newCardBrand,
              cardNumber: newCardNumber,
              expiry: newCardExpiry,
              saveToProfile: saveNewCard,
            }
          : undefined,
      notes,
    });

    if (!result.ok && result.error) {
      setFormError(result.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Order Bag"
    >
      <div
        className="fixed inset-0"
        onClick={() => setBagOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-black/[0.08]">
        <div className="px-6 py-5 border-b border-black/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#14532D]" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-[#18181B]">
              Order Bag
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-[#52525B] hover:text-[#991B1B] px-2 py-1 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setBagOpen(false)}
              aria-label="Close order bag"
              className="p-2 text-[#52525B] hover:text-[#18181B] rounded-lg hover:bg-[#F4F4F5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-xl font-medium text-[#18181B]">
                Your order bag is empty
              </p>
              <p className="mt-2 text-sm text-[#52525B]">
                Add dishes from any stall counter to start a pickup or delivery
                order.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  setView('stalls');
                }}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
              >
                Browse Food Stalls
              </button>
            </div>
          ) : (
            <>
              {/* Items grouped by Stall */}
              <div className="space-y-5">
                {groupedByStall.map(([stallName, items]) => (
                  <div key={stallName} className="space-y-3">
                    <p className="text-xs font-semibold text-[#52525B] pb-1.5 border-b border-black/[0.06]">
                      {stallName}
                    </p>
                    {items.map((ci) => {
                      const optTotal = ci.selectedOptions.reduce(
                        (s, o) => s + o.priceDelta,
                        0,
                      );
                      const linePrice =
                        (ci.menuItem.price + optTotal) * ci.quantity;

                      return (
                        <div
                          key={ci.cartItemId}
                          className="flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#18181B]">
                              {ci.menuItem.name}
                            </p>
                            {ci.selectedOptions.length > 0 && (
                              <p className="text-xs text-[#52525B] mt-0.5">
                                {ci.selectedOptions
                                  .map((o) => o.label)
                                  .join(', ')}
                              </p>
                            )}
                            {ci.specialInstructions && (
                              <p className="text-xs text-[#52525B] mt-0.5">
                                “{ci.specialInstructions}”
                              </p>
                            )}

                            <div className="mt-2 flex items-center gap-2">
                              <div className="inline-flex items-center border border-black/[0.12] rounded-md">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(ci.cartItemId, -1)
                                  }
                                  aria-label="Decrease quantity"
                                  className="px-2.5 py-1 text-xs font-semibold hover:bg-[#F4F4F5] cursor-pointer"
                                >
                                  −
                                </button>
                                <span className="px-2 text-xs font-semibold tabular-nums">
                                  {ci.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCartQuantity(ci.cartItemId, 1)
                                  }
                                  aria-label="Increase quantity"
                                  className="px-2.5 py-1 text-xs font-semibold hover:bg-[#F4F4F5] cursor-pointer"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                aria-label={`Remove ${ci.menuItem.name}`}
                                onClick={() => removeFromCart(ci.cartItemId)}
                                className="p-1 text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <span className="text-sm font-semibold text-[#18181B] tabular-nums shrink-0">
                            ${linePrice.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Checkout Details Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                className="pt-5 border-t border-black/[0.08] space-y-4"
              >
                <div>
                  <span className="block text-xs font-semibold text-[#18181B] mb-2">
                    Fulfillment Method
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F4F5] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('pickup')}
                      className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        fulfillmentType === 'pickup'
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B]'
                      }`}
                    >
                      Counter Pickup
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('delivery')}
                      className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        fulfillmentType === 'delivery'
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B]'
                      }`}
                    >
                      Local Delivery
                    </button>
                  </div>
                  {fulfillmentType === 'delivery' && subtotal < 35 && (
                    <p className="mt-1.5 text-xs text-[#52525B] tabular-nums">
                      Add ${(35 - subtotal).toFixed(2)} more for free delivery.
                    </p>
                  )}
                </div>

                {formError && (
                  <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-lg">
                    {formError}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-xs font-semibold text-[#18181B] mb-1"
                    >
                      Customer Name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-semibold text-[#18181B] mb-1"
                    >
                      Phone
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="(415) 555-0192"
                      className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                </div>

                {fulfillmentType === 'delivery' && (
                  <div>
                    <label
                      htmlFor="co-address"
                      className="block text-xs font-semibold text-[#18181B] mb-1"
                    >
                      Delivery Address
                    </label>
                    <input
                      id="co-address"
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street address, apt, city"
                      className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                )}

                {/* Payment Method Selection */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="co-payment"
                    className="block text-xs font-semibold text-[#18181B]"
                  >
                    Payment Method
                  </label>
                  <select
                    id="co-payment"
                    value={paymentMethodType}
                    onChange={(e) =>
                      setPaymentMethodType(e.target.value as PaymentMethodType)
                    }
                    className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  >
                    {savedCards.length > 0 && (
                      <option value="Saved Card">Saved Card</option>
                    )}
                    <option value="New Card">Pay with Debit / Credit Card</option>
                    {currentUser && (
                      <option value="Kafoodie Wallet">
                        Kafoodie Wallet (${currentUser.walletBalance.toFixed(2)} available)
                      </option>
                    )}
                    <option value="Counter Pay">Pay at Stall Counter</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>

                  {paymentMethodType === 'Saved Card' && savedCards.length > 0 && (
                    <select
                      aria-label="Choose saved card"
                      value={selectedCardId}
                      onChange={(e) => setSelectedCardId(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg bg-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    >
                      {savedCards.map((pm) => (
                        <option key={pm.id} value={pm.id}>
                          {pm.label} ({pm.brand} •••• {pm.last4}, exp {pm.expiry})
                        </option>
                      ))}
                    </select>
                  )}

                  {paymentMethodType === 'New Card' && (
                    <div className="p-3 bg-[#FAFAFA] border border-black/[0.08] rounded-lg space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          aria-label="Card network"
                          value={newCardBrand}
                          onChange={(e) =>
                            setNewCardBrand(
                              e.target.value as SavedPaymentMethod['brand'],
                            )
                          }
                          className="px-2.5 py-2 text-xs bg-white border border-black/[0.12] rounded-lg"
                        >
                          <option value="Visa">Visa</option>
                          <option value="Mastercard">Mastercard</option>
                          <option value="Amex">Amex</option>
                        </select>
                        <input
                          type="text"
                          value={newCardLabel}
                          onChange={(e) => setNewCardLabel(e.target.value)}
                          placeholder="Label (optional)"
                          className="px-2.5 py-2 text-xs bg-white border border-black/[0.12] rounded-lg"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={newCardNumber}
                          onChange={(e) => setNewCardNumber(e.target.value)}
                          placeholder="Card number"
                          className="col-span-2 px-2.5 py-2 text-xs font-mono bg-white border border-black/[0.12] rounded-lg"
                        />
                        <input
                          type="text"
                          value={newCardExpiry}
                          onChange={(e) => setNewCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="px-2.5 py-2 text-xs font-mono bg-white border border-black/[0.12] rounded-lg"
                        />
                      </div>
                      {currentUser && (
                        <label className="flex items-center gap-2 text-xs text-[#52525B] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={saveNewCard}
                            onChange={(e) => setSaveNewCard(e.target.checked)}
                            className="accent-[#14532D]"
                          />
                          <span>Save card to my Payments profile</span>
                        </label>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="co-notes"
                    className="block text-xs font-semibold text-[#18181B] mb-1"
                  >
                    Order Note (Optional)
                  </label>
                  <input
                    id="co-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Utensils, pickup ETA, gate code..."
                    className="w-full px-3 py-2 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-black/[0.08] bg-[#FAFAFA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              {fulfillmentType === 'delivery' && (
                <div className="flex justify-between text-[#52525B]">
                  <span>Local Delivery</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#18181B] pt-1.5 border-t border-black/[0.06]">
                <span>Total</span>
                <span className="tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors tabular-nums cursor-pointer"
            >
              Place Order · ${total.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
