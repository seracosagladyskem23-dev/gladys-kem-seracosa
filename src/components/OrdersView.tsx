import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { Order, OrderStatus } from '../types';

const STEPS: OrderStatus[] = ['Confirmed', 'Preparing', 'Ready', 'Completed'];

const OrderCard: React.FC<{
  order: Order;
  canManage: boolean;
  onAdvance: (id: string) => void;
  onCancel: (id: string) => void;
  onCollect: (id: string) => void;
  onReorder: (order: Order) => void;
}> = ({ order, canManage, onAdvance, onCancel, onCollect, onReorder }) => {
  const stepIndex = STEPS.indexOf(order.status);
  const isTerminal =
    order.status === 'Completed' || order.status === 'Cancelled';

  return (
    <article className="bg-white border border-black/[0.08] rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-black/[0.06]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] tabular-nums">
            <span className="font-mono font-medium text-[#18181B]">
              #{order.orderNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{new Date(order.createdAt).toLocaleString()}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{order.fulfillmentType}</span>
          </div>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#18181B]">
            {order.stallName}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span
            className={`font-semibold ${
              order.paymentStatus === 'Paid'
                ? 'text-[#14532D]'
                : order.paymentStatus === 'Pending Collection'
                  ? 'text-[#B45309]'
                  : 'text-[#52525B]'
            }`}
          >
            Payment: {order.paymentStatus}
          </span>
          <span aria-hidden="true" className="text-[#D4D4D8]">
            |
          </span>
          <span
            className={`font-semibold ${
              order.status === 'Cancelled'
                ? 'text-[#991B1B]'
                : order.status === 'Completed'
                  ? 'text-[#52525B]'
                  : 'text-[#14532D]'
            }`}
          >
            Order: {order.status}
          </span>
        </div>
      </div>

      {/* Step Indicator */}
      {order.status !== 'Cancelled' && (
        <div className="py-4 border-b border-black/[0.06]">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const reached = stepIndex >= idx;
              return (
                <div key={step}>
                  <div
                    className={`h-1.5 rounded-full transition-colors ${
                      reached ? 'bg-[#14532D]' : 'bg-[#E4E4E7]'
                    }`}
                  />
                  <p
                    className={`mt-1.5 text-xs ${
                      reached
                        ? 'font-semibold text-[#18181B]'
                        : 'text-[#71717A]'
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Line Items */}
      <ul className="py-4 space-y-2.5">
        {order.items.map((item, idx) => (
          <li
            key={`${item.menuItemId}_${idx}`}
            className="flex items-start justify-between gap-4 text-sm"
          >
            <div>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {item.quantity}×
              </span>{' '}
              <span className="font-medium text-[#18181B]">{item.name}</span>
              {item.selectedOptionLabels.length > 0 && (
                <p className="text-xs text-[#52525B] mt-0.5">
                  Add-ons: {item.selectedOptionLabels.join(', ')}
                </p>
              )}
              {item.specialInstructions && (
                <p className="text-xs text-[#52525B] mt-0.5">
                  Note: {item.specialInstructions}
                </p>
              )}
            </div>
            <span className="font-medium text-[#18181B] tabular-nums shrink-0">
              ${(item.unitPrice * item.quantity).toFixed(2)}
            </span>
          </li>
        ))}
      </ul>

      <div className="pt-4 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-[#52525B] space-y-0.5">
          <p>
            {order.customerName} · {order.customerPhone} ·{' '}
            {order.paymentMethodDetail ?? order.paymentMethod}
          </p>
          {order.deliveryAddress && (
            <p>Deliver to: {order.deliveryAddress}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-base font-semibold text-[#18181B] tabular-nums mr-2">
            Total ${order.total.toFixed(2)}
          </span>

          {canManage && order.paymentStatus === 'Pending Collection' && !isTerminal && (
            <button
              type="button"
              onClick={() => onCollect(order.id)}
              className="px-3.5 py-2 text-xs font-semibold text-[#18181B] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-lg cursor-pointer"
            >
              Mark Paid
            </button>
          )}

          {!isTerminal && canManage && (
            <button
              type="button"
              onClick={() => onAdvance(order.id)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
            >
              Advance Status
            </button>
          )}

          {order.status === 'Confirmed' && (
            <button
              type="button"
              onClick={() => onCancel(order.id)}
              className="px-3.5 py-2 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={() => onReorder(order)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reorder</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const OrdersView: React.FC = () => {
  const {
    currentUser,
    orders,
    stalls,
    advanceOrderStatus,
    cancelOrder,
    collectPayment,
    reorderToBag,
    setView,
  } = useKafoodie();

  const ownedStallIds = new Set(
    currentUser
      ? stalls
          .filter(
            (s) =>
              s.ownerId === currentUser.id ||
              s.id === currentUser.assignedStallId,
          )
          .map((s) => s.id)
      : [],
  );

  const isPrivileged =
    currentUser?.role === 'admin' ||
    currentUser?.role === 'staff' ||
    currentUser?.role === 'vendor';

  const relevantOrders = orders.filter((o) => {
    if (!currentUser) return o.userId === 'guest';
    if (currentUser.role === 'admin') return true;
    return o.userId === currentUser.id || ownedStallIds.has(o.stallId);
  });

  const activeOrders = relevantOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Cancelled',
  );
  const pastOrders = relevantOrders.filter(
    (o) => o.status === 'Completed' || o.status === 'Cancelled',
  );

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
            Orders &amp; Kitchen Status
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#52525B]">
            Track live preparation steps, payment status, and reorder past
            favorites.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {currentUser && (
            <button
              type="button"
              onClick={() => setView('payments')}
              className="px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Payments &amp; Wallet
            </button>
          )}
          {!currentUser && (
            <button
              type="button"
              onClick={() => setView('auth')}
              className="px-4 py-2.5 text-sm font-semibold text-[#14532D] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In for Saved Orders
            </button>
          )}
        </div>
      </div>

      {relevantOrders.length === 0 ? (
        <div className="mt-8 bg-white border border-black/[0.08] rounded-xl p-12 text-center">
          <h2 className="font-display text-2xl font-medium text-[#18181B]">
            No orders placed yet
          </h2>
          <p className="mt-2 text-sm text-[#52525B] max-w-md mx-auto">
            Browse our food stalls, add dishes to your order bag, and your live
            kitchen receipt will appear here.
          </p>
          <button
            type="button"
            onClick={() => setView('stalls')}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
          >
            Explore Food Stalls
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {activeOrders.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[#18181B] mb-4">
                Active Orders ({activeOrders.length})
              </h2>
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    canManage={Boolean(isPrivileged || order.userId === currentUser?.id || order.userId === 'guest')}
                    onAdvance={advanceOrderStatus}
                    onCancel={cancelOrder}
                    onCollect={collectPayment}
                    onReorder={reorderToBag}
                  />
                ))}
              </div>
            </div>
          )}

          {pastOrders.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[#18181B] mb-4">
                Past Orders ({pastOrders.length})
              </h2>
              <div className="space-y-4">
                {pastOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    canManage={false}
                    onAdvance={advanceOrderStatus}
                    onCancel={cancelOrder}
                    onCollect={collectPayment}
                    onReorder={reorderToBag}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
