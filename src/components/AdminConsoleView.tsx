import React, { useMemo, useState } from 'react';
import { LogOut, Search } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { AccountRole } from '../types';

export const AdminConsoleView: React.FC = () => {
  const {
    currentUser,
    users,
    stalls,
    orders,
    transactions,
    adminUpdateUserRole,
    adminToggleStallOpen,
    collectPayment,
    refundTransaction,
    advanceOrderStatus,
    openStall,
    logOut,
    setView,
  } = useKafoodie();

  const [tab, setTab] = useState<
    'overview' | 'users' | 'customers' | 'stalls' | 'payments'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8">
          <h1 className="font-display text-2xl font-semibold text-[#18181B]">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">
            Sign in with an Admin account (for example, Elena Vance at
            admin@kafoodie.com) to manage stalls, staff, customers, and the
            payment ledger.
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

  const paidRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const hallFees = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.platformFee, 0);
  const pendingCollectionTotal = transactions
    .filter((t) => t.status === 'Pending Collection')
    .reduce((sum, t) => sum + t.amount, 0);

  const customers = useMemo(
    () => users.filter((u) => u.role === 'customer'),
    [users],
  );
  const staffAndVendors = useMemo(
    () => users.filter((u) => u.role === 'staff' || u.role === 'vendor' || u.role === 'admin'),
    [users],
  );

  const q = searchQuery.trim().toLowerCase();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-black/[0.08]">
        <div>
          <p className="text-xs font-medium text-[#52525B]">
            Kafoodie Admin Console · {currentUser.name}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#18181B]">
            Hall Operations, Roles &amp; Payments
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setView('staff')}
            className="px-4 py-2.5 text-sm font-medium text-[#18181B] bg-white border border-black/[0.12] hover:bg-[#F4F4F5] rounded-lg cursor-pointer"
          >
            Open Staff Desk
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

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Settled Revenue
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#14532D] tabular-nums">
            ${paidRevenue.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#52525B] tabular-nums">
            Hall fee share: ${hallFees.toFixed(2)}
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Pending Collection
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#B45309] tabular-nums">
            ${pendingCollectionTotal.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-[#52525B] tabular-nums">
            {transactions.filter((t) => t.status === 'Pending Collection').length} tickets awaiting pay
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">
            Accounts &amp; Staff
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
            {customers.length} Customers · {staffAndVendors.length} Team
          </p>
        </div>
        <div className="bg-white border border-black/[0.08] rounded-xl p-5">
          <p className="text-xs font-medium text-[#52525B]">Active Stalls</p>
          <p className="mt-1 text-2xl font-semibold text-[#18181B] tabular-nums">
            {stalls.filter((s) => s.isOpen).length} / {stalls.length} Open
          </p>
        </div>
      </div>

      {/* Navigation + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Orders & Dispatch' },
            { id: 'payments', label: `Payments Ledger (${transactions.length})` },
            { id: 'users', label: `Staff & Roles (${users.length})` },
            { id: 'customers', label: `Customers (${customers.length})` },
            { id: 'stalls', label: `Stalls (${stalls.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                tab === t.id
                  ? 'bg-[#18181B] text-white'
                  : 'bg-[#F4F4F5] text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#52525B] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter records..."
            aria-label="Filter admin records"
            className="pl-9 pr-3.5 py-2 text-sm bg-white border border-black/[0.12] rounded-lg w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-[#14532D]"
          />
        </div>
      </div>

      {/* Orders & Dispatch */}
      {tab === 'overview' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                  <th className="py-3 px-6">Order</th>
                  <th className="py-3 px-4">Stall</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Order Status</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {orders
                  .filter(
                    (o) =>
                      !q ||
                      o.orderNumber.toLowerCase().includes(q) ||
                      o.customerName.toLowerCase().includes(q) ||
                      o.stallName.toLowerCase().includes(q),
                  )
                  .map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-6 font-mono text-xs font-semibold text-[#18181B]">
                        #{o.orderNumber}
                      </td>
                      <td className="py-3 px-4 text-[#18181B]">{o.stallName}</td>
                      <td className="py-3 px-4 text-[#52525B]">
                        {o.customerName}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#18181B]">
                        {o.status}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold ${
                            o.paymentStatus === 'Paid'
                              ? 'text-[#14532D]'
                              : o.paymentStatus === 'Pending Collection'
                                ? 'text-[#B45309]'
                                : 'text-[#52525B]'
                          }`}
                        >
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        ${o.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-6 text-right space-x-2 whitespace-nowrap">
                        {o.paymentStatus === 'Pending Collection' &&
                          o.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => collectPayment(o.id)}
                              className="px-2.5 py-1 text-xs font-semibold bg-[#FEF3C7] text-[#18181B] rounded cursor-pointer"
                            >
                              Collect
                            </button>
                          )}
                        {o.status !== 'Completed' &&
                          o.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(o.id)}
                              className="px-2.5 py-1 text-xs font-semibold bg-[#14532D] text-white rounded cursor-pointer"
                            >
                              Advance
                            </button>
                          )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payments Ledger */}
      {tab === 'payments' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                  <th className="py-3 px-6">Txn Ref</th>
                  <th className="py-3 px-4">Order &amp; Stall</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4 text-right">Gross</th>
                  <th className="py-3 px-4 text-right">Hall Fee</th>
                  <th className="py-3 px-4 text-right">Stall Net</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {transactions
                  .filter(
                    (t) =>
                      !q ||
                      t.reference.toLowerCase().includes(q) ||
                      t.customerName.toLowerCase().includes(q) ||
                      t.stallName.toLowerCase().includes(q),
                  )
                  .map((txn) => (
                    <tr key={txn.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-6 font-mono text-xs text-[#18181B]">
                        {txn.reference}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#18181B]">
                          {txn.stallName}
                        </p>
                        <p className="text-xs text-[#52525B] font-mono">
                          #{txn.orderNumber}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-[#52525B]">
                        {txn.customerName}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#52525B]">
                        {txn.methodDetail}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-medium">
                        ${txn.amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-[#52525B]">
                        ${txn.platformFee.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">
                        ${txn.netToStall.toFixed(2)}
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
                      <td className="py-3 px-6 text-right whitespace-nowrap">
                        {txn.status === 'Paid' && (
                          <button
                            type="button"
                            onClick={() => refundTransaction(txn.id)}
                            className="px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded cursor-pointer"
                          >
                            Refund
                          </button>
                        )}
                        {txn.status === 'Pending Collection' && (
                          <button
                            type="button"
                            onClick={() => collectPayment(txn.orderId)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff & Role Management */}
      {tab === 'users' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                  <th className="py-3 px-6">Member</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Assigned Role</th>
                  <th className="py-3 px-6">Assigned Stall (Staff/Partner)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {users
                  .filter(
                    (u) =>
                      !q ||
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q) ||
                      u.role.toLowerCase().includes(q),
                  )
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3.5 px-6 font-medium text-[#18181B]">
                        {u.name}
                      </td>
                      <td className="py-3.5 px-4 text-[#52525B]">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Role for ${u.name}`}
                          value={u.role}
                          onChange={(e) =>
                            adminUpdateUserRole(
                              u.id,
                              e.target.value as AccountRole,
                              u.assignedStallId,
                            )
                          }
                          className="px-2.5 py-1.5 text-xs font-medium bg-white border border-black/[0.12] rounded-lg"
                        >
                          <option value="customer">Customer</option>
                          <option value="staff">Staff</option>
                          <option value="vendor">Stall Partner</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-6">
                        {u.role === 'staff' || u.role === 'vendor' ? (
                          <select
                            aria-label={`Stall assignment for ${u.name}`}
                            value={u.assignedStallId ?? ''}
                            onChange={(e) =>
                              adminUpdateUserRole(
                                u.id,
                                u.role,
                                e.target.value || undefined,
                              )
                            }
                            className="px-2.5 py-1.5 text-xs bg-white border border-black/[0.12] rounded-lg"
                          >
                            <option value="">Unassigned</option>
                            {stalls.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-[#71717A]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Directory */}
      {tab === 'customers' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold text-[#52525B] bg-[#FAFAFA]">
                  <th className="py-3 px-6">Customer</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Delivery Address</th>
                  <th className="py-3 px-4 text-right">Orders</th>
                  <th className="py-3 px-4 text-right">Wallet</th>
                  <th className="py-3 px-6 text-right">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {customers
                  .filter(
                    (c) =>
                      !q ||
                      c.name.toLowerCase().includes(q) ||
                      c.email.toLowerCase().includes(q),
                  )
                  .map((c) => {
                    const custOrders = orders.filter((o) => o.userId === c.id);
                    const totalSpend = custOrders
                      .filter((o) => o.paymentStatus === 'Paid')
                      .reduce((s, o) => s + o.total, 0);

                    return (
                      <tr key={c.id} className="hover:bg-[#FAFAFA]">
                        <td className="py-3.5 px-6">
                          <p className="font-medium text-[#18181B]">{c.name}</p>
                          <p className="text-xs text-[#52525B]">{c.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#52525B]">
                          {c.phone || 'No phone'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#52525B] max-w-xs truncate">
                          {c.address || 'Pickup only'}
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums">
                          {custOrders.length}
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums">
                          ${c.walletBalance.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-6 text-right font-semibold tabular-nums">
                          ${totalSpend.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stalls Governance */}
      {tab === 'stalls' && (
        <div className="bg-white border border-black/[0.08] rounded-xl overflow-hidden">
          <div className="divide-y divide-black/[0.06]">
            {stalls.map((stall) => (
              <div
                key={stall.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#52525B]">
                    {stall.cuisine} · {stall.bayLocation} · {stall.hours}
                  </p>
                  <p className="font-display text-lg font-semibold text-[#18181B]">
                    {stall.name}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openStall(stall.id)}
                    className="px-3.5 py-1.5 text-xs font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg cursor-pointer"
                  >
                    View Menu ({stall.menu.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => adminToggleStallOpen(stall.id)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      stall.isOpen
                        ? 'border-[#14532D]/30 bg-[#14532D]/[0.06] text-[#14532D]'
                        : 'border-[#B45309]/30 bg-[#FEF3C7]/60 text-[#B45309]'
                    }`}
                  >
                    {stall.isOpen ? 'Open' : 'Paused'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
