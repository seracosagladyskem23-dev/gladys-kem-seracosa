import React, { useMemo, useState } from 'react';
import { LogOut } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';

export const StaffDeskView: React.FC = () => {
  const {
    currentUser,
    stalls,
    orders,
    transactions,
    advanceOrderStatus,
    collectPayment,
    toggleMenuItemAvailability,
    logOut,
    setView,
  } = useKafoodie();

  const [selectedStallFilter, setSelectedStallFilter] = useState<string>(
    currentUser?.assignedStallId || stalls[0]?.id || 'all',
  );
  const [activeTab, setActiveTab] = useState<'queue' | 'menu' | 'collections'>(
    'queue',
  );

  if (!currentUser || (currentUser.role !== 'staff' && currentUser.role !== 'admin' && currentUser.role !== 'vendor')) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#18181B]">
            Staff access required
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Sign in with a Staff account (for example, Leo Santos at
            leo@kafoodie.com) to manage live kitchen tickets and counter
            payments.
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

  const activeStall = useMemo(
    () =>
      stalls.find((s) => s.id === selectedStallFilter) ??
      stalls.find((s) => s.id === currentUser.assignedStallId) ??
      stalls[0],
    [stalls, selectedStallFilter, currentUser.assignedStallId],
  );

  const scopedOrders = useMemo(
    () =>
      orders.filter((o) =>
        selectedStallFilter === 'all' ? true : o.stallId === selectedStallFilter,
      ),
    [orders, selectedStallFilter],
  );

  const activeTickets = scopedOrders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Cancelled',
  );
  const pendingCollectionOrders = scopedOrders.filter(
    (o) =>
      o.paymentStatus === 'Pending Collection' && o.status !== 'Cancelled',
  );

  const scopedTxns = transactions.filter((t) =>
    selectedStallFilter === 'all' ? true : t.stallId === selectedStallFilter,
  );
  const collectedTotal = scopedTxns
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-black/[0.08]">
        <div>
          <p className="text-xs font-medium text-[#52525B]">
            Kitchen &amp; Counter Staff Desk · {currentUser.name}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">
            {selectedStallFilter === 'all'
              ? 'All Hall Counters'
              : activeStall?.name ?? 'Stall Queue'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter stall counter"
            value={selectedStallFilter}
            onChange={(e) => setSelectedStallFilter(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          >
            <option value="all">All Hall Stalls</option>
            {stalls.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.bayLocation})
              </option>
            ))}
          </select>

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

      {/* Operational KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">Open Tickets</p>
          <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
            {activeTickets.length}
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Pending Counter Pay
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#B45309] tabular-nums">
            {pendingCollectionOrders.length}
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Collected Counter Total
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#14532D] tabular-nums">
            ${collectedTotal.toFixed(2)}
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Available Menu Dishes
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
            {activeStall
              ? `${activeStall.menu.filter((m) => m.available).length} / ${activeStall.menu.length}`
              : '—'}
          </p>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1.5">
        {[
          { id: 'queue', label: `Live Kitchen Queue (${activeTickets.length})` },
          {
            id: 'collections',
            label: `Counter Collections (${pendingCollectionOrders.length})`,
          },
          { id: 'menu', label: 'Quick 86 / Stock Toggle' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() =>
              setActiveTab(tab.id as 'queue' | 'menu' | 'collections')
            }
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#18181B] text-white'
                : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'queue' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          {activeTickets.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#52525B]">
              No active kitchen tickets in the queue right now.
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06]">
              {activeTickets.map((order) => (
                <div
                  key={order.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52525B] tabular-nums">
                      <span className="font-mono font-semibold text-[#18181B]">
                        #{order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.stallName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{order.fulfillmentType}</span>
                      <span aria-hidden="true">·</span>
                      <span>Customer: {order.customerName}</span>
                    </div>
                    <p className="text-sm font-medium text-[#18181B]">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(' · ')}
                    </p>
                    {order.notes && (
                      <p className="text-xs text-[#52525B]">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        order.paymentStatus === 'Paid'
                          ? 'text-[#14532D]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {order.paymentStatus} · ${order.total.toFixed(2)}
                    </span>

                    {order.paymentStatus === 'Pending Collection' && (
                      <button
                        type="button"
                        onClick={() => collectPayment(order.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-[#18181B] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-lg cursor-pointer"
                      >
                        Collect Payment
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
                    >
                      {order.status === 'Confirmed'
                        ? 'Start Preparing'
                        : order.status === 'Preparing'
                          ? 'Mark Ready'
                          : 'Complete Hand-off'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'collections' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          {pendingCollectionOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#52525B]">
              All orders for this counter are settled.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                    <th className="py-3 px-6">Order</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4 text-right">Amount Due</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06] text-sm">
                  {pendingCollectionOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold text-[#18181B]">
                        #{order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 text-[#18181B]">
                        {order.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-[#52525B]">
                        {order.paymentMethodDetail ?? order.paymentMethod}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold tabular-nums text-[#18181B]">
                        ${order.total.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => collectPayment(order.id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'menu' && activeStall && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#18181B]">
              {activeStall.name} — Live Dish Availability
            </h2>
            <span className="text-xs text-[#52525B]">
              Toggle sold-out items instantly
            </span>
          </div>
          <div className="divide-y divide-black/[0.06]">
            {activeStall.menu.map((item) => (
              <div
                key={item.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#18181B]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#52525B] tabular-nums">
                    ${item.price.toFixed(2)} · {item.category}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toggleMenuItemAvailability(activeStall.id, item.id)
                  }
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                    item.available
                      ? 'border-[#14532D]/30 bg-[#14532D]/[0.06] text-[#14532D]'
                      : 'border-[#B45309]/30 bg-[#FEF3C7]/60 text-[#B45309]'
                  }`}
                >
                  {item.available ? 'In Stock' : 'Sold Out'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
