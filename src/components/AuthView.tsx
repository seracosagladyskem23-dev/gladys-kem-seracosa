import React, { useState } from 'react';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useKafoodie } from '../context/KafoodieContext';
import { AccountRole } from '../types';

export const AuthView: React.FC = () => {
  const { signUp, logIn, currentUser, stalls, setView, logOut } = useKafoodie();
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AccountRole>('customer');
  const [assignedStallId, setAssignedStallId] = useState(stalls[0]?.id ?? '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (currentUser) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-black/[0.08] rounded-xl p-8 text-center">
          <p className="text-xs font-medium text-[#52525B] capitalize">
            {currentUser.role} Account
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#18181B]">
            Signed in as {currentUser.name}
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">{currentUser.email}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setView('profile')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg cursor-pointer"
            >
              Open Profile
            </button>
            <button
              type="button"
              onClick={logOut}
              className="px-5 py-2.5 text-sm font-medium text-[#18181B] bg-[#F4F4F5] hover:bg-[#E4E4E7] rounded-lg cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === 'login') {
      const res = logIn(email, password);
      if (!res.ok) setError(res.error ?? 'Could not log in');
    } else {
      const res = signUp({
        name,
        email,
        password,
        role,
        assignedStallId: role === 'staff' ? assignedStallId : undefined,
        phone,
        address,
      });
      if (!res.ok) setError(res.error ?? 'Could not create account');
    }
  };

  const quickFillDemo = (demoEmail: string) => {
    setMode('login');
    setError(null);
    setEmail(demoEmail);
    setPassword('password123');
    logIn(demoEmail, 'password123');
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#52525B]">
            Kafoodie Member Access
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight text-balance">
            {mode === 'login'
              ? 'Log in to your Kafoodie account.'
              : 'Create your Kafoodie profile.'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#52525B] leading-relaxed">
            Sign in as a Customer to manage cards and orders, as Staff to work
            live kitchen queues, as a Stall Partner, or as Hall Admin.
          </p>

          <div className="mt-8 pt-6 border-t border-black/[0.08]">
            <p className="text-xs font-semibold text-[#18181B]">
              Instant Role Demo Accounts
            </p>
            <p className="mt-1 text-xs text-[#52525B]">
              One-click sign-in across Customer, Staff, Stall Partner, and Admin.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => quickFillDemo('maya@kafoodie.com')}
                className="text-left px-4 py-3 bg-white border border-black/[0.1] hover:border-[#14532D] rounded-lg transition-colors cursor-pointer"
              >
                <span className="block text-sm font-semibold text-[#18181B]">
                  Customer · Maya Lin
                </span>
                <span className="block text-xs text-[#52525B] mt-0.5">
                  maya@kafoodie.com · Saved Visa, Wallet ($48.50) &amp; Orders
                </span>
              </button>

              <button
                type="button"
                onClick={() => quickFillDemo('leo@kafoodie.com')}
                className="text-left px-4 py-3 bg-white border border-black/[0.1] hover:border-[#14532D] rounded-lg transition-colors cursor-pointer"
              >
                <span className="block text-sm font-semibold text-[#18181B]">
                  Staff · Leo Santos
                </span>
                <span className="block text-xs text-[#52525B] mt-0.5">
                  leo@kafoodie.com · Kitchen Queue, Stock &amp; Counter Payments
                </span>
              </button>

              <button
                type="button"
                onClick={() => quickFillDemo('kenji@kafoodie.com')}
                className="text-left px-4 py-3 bg-white border border-black/[0.1] hover:border-[#14532D] rounded-lg transition-colors cursor-pointer"
              >
                <span className="block text-sm font-semibold text-[#18181B]">
                  Stall Partner · Kenji Takahashi
                </span>
                <span className="block text-xs text-[#52525B] mt-0.5">
                  kenji@kafoodie.com · Manages Ramen Hearth stall &amp; menu
                </span>
              </button>

              <button
                type="button"
                onClick={() => quickFillDemo('admin@kafoodie.com')}
                className="text-left px-4 py-3 bg-white border border-black/[0.1] hover:border-[#14532D] rounded-lg transition-colors cursor-pointer"
              >
                <span className="block text-sm font-semibold text-[#18181B]">
                  Admin · Elena Vance
                </span>
                <span className="block text-xs text-[#52525B] mt-0.5">
                  admin@kafoodie.com · Roles, Stalls, Customers &amp; Payment Ledger
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-black/[0.08] rounded-xl p-6 sm:p-8">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 bg-[#F4F4F5] rounded-lg mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2.5 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#18181B] mb-2">
                    Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        id: 'customer' as AccountRole,
                        title: 'Customer',
                        desc: 'Order food & manage wallet',
                      },
                      {
                        id: 'staff' as AccountRole,
                        title: 'Staff',
                        desc: 'Kitchen queue & counter pay',
                      },
                      {
                        id: 'vendor' as AccountRole,
                        title: 'Stall Partner',
                        desc: 'Run a stall & menu',
                      },
                      {
                        id: 'admin' as AccountRole,
                        title: 'Admin',
                        desc: 'Hall operations & ledger',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRole(opt.id)}
                        className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                          role === opt.id
                            ? 'border-[#14532D] bg-[#14532D]/[0.04]'
                            : 'border-black/[0.1] hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <span className="block text-sm font-semibold text-[#18181B]">
                          {opt.title}
                        </span>
                        <span className="block text-xs text-[#52525B] mt-0.5">
                          {opt.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {role === 'staff' && (
                  <div>
                    <label
                      htmlFor="auth-stall"
                      className="block text-xs font-semibold text-[#18181B] mb-1.5"
                    >
                      Assigned Kitchen Stall
                    </label>
                    <select
                      id="auth-stall"
                      value={assignedStallId}
                      onChange={(e) => setAssignedStallId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    >
                      {stalls.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.bayLocation})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full pl-10 pr-4 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (415) 555-0192"
                    className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="auth-address"
                    className="block text-xs font-semibold text-[#18181B] mb-1.5"
                  >
                    Default Address (Optional)
                  </label>
                  <input
                    id="auth-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, Apt, City"
                    className="w-full px-3.5 py-2.5 text-sm border border-black/[0.12] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#14532D] hover:bg-[#166534] rounded-lg transition-colors cursor-pointer"
            >
              <span>
                {mode === 'login' ? 'Log In to Kafoodie' : 'Create Profile'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
