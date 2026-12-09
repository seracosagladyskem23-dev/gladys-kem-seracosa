import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_ORDERS,
  SEED_STALLS,
  SEED_TRANSACTIONS,
  SEED_USERS,
} from '../data/seedData';
import {
  AccountRole,
  AppView,
  CartItem,
  FulfillmentType,
  MenuItem,
  MenuOption,
  Order,
  OrderStatus,
  PaymentMethodType,
  PaymentTransaction,
  SavedPaymentMethod,
  Stall,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  users: 'kafoodie_users_v2',
  sessionUserId: 'kafoodie_session_uid_v2',
  stalls: 'kafoodie_stalls_v2',
  orders: 'kafoodie_orders_v2',
  transactions: 'kafoodie_transactions_v2',
  cart: 'kafoodie_cart_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface PlaceOrderPayload {
  customerName: string;
  customerPhone: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  paymentMethodType: PaymentMethodType;
  savedPaymentMethodId?: string;
  newCard?: {
    label: string;
    brand: SavedPaymentMethod['brand'];
    cardNumber: string;
    expiry: string;
    saveToProfile: boolean;
  };
  notes?: string;
}

interface PlaceOrderResult {
  ok: boolean;
  error?: string;
  orders: Order[];
}

interface KafoodieContextValue {
  users: UserProfile[];
  currentUser: UserProfile | null;
  stalls: Stall[];
  orders: Order[];
  transactions: PaymentTransaction[];
  cart: CartItem[];
  currentView: AppView;
  selectedStallId: string | null;
  isBagOpen: boolean;
  toastMessage: string | null;

  setView: (view: AppView, stallId?: string | null) => void;
  openStall: (stallId: string) => void;
  setBagOpen: (open: boolean) => void;
  dismissToast: () => void;

  signUp: (input: {
    name: string;
    email: string;
    password: string;
    role: AccountRole;
    assignedStallId?: string;
    phone?: string;
    address?: string;
  }) => AuthResult;
  logIn: (email: string, password: string) => AuthResult;
  logOut: () => void;
  updateProfile: (
    updates: Partial<Omit<UserProfile, 'id' | 'joinedAt'>>,
  ) => void;

  // Admin user & stall governance
  adminUpdateUserRole: (
    userId: string,
    role: AccountRole,
    assignedStallId?: string,
  ) => void;
  adminToggleStallOpen: (stallId: string) => void;

  // Wallet & saved payment methods
  addSavedPaymentMethod: (method: Omit<SavedPaymentMethod, 'id'>) => void;
  removeSavedPaymentMethod: (methodId: string) => void;
  setDefaultPaymentMethod: (methodId: string) => void;
  topUpWallet: (amount: number, sourceLabel: string) => void;

  // Stall & menu management
  createOrUpdateUserStall: (input: {
    name: string;
    cuisine: string;
    bayLocation: string;
    tagline: string;
    story: string;
    hours: string;
    prepTimeRange: string;
    isOpen: boolean;
  }) => Stall | null;
  addMenuItemToStall: (
    stallId: string,
    item: Omit<MenuItem, 'id' | 'stallId'>,
  ) => void;
  toggleMenuItemAvailability: (stallId: string, itemId: string) => void;
  deleteMenuItem: (stallId: string, itemId: string) => void;

  // Cart & order lifecycle
  addToCart: (
    stall: Stall,
    menuItem: MenuItem,
    quantity: number,
    selectedOptions: MenuOption[],
    specialInstructions: string,
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  placeOrder: (payload: PlaceOrderPayload) => PlaceOrderResult;
  advanceOrderStatus: (orderId: string) => void;
  cancelOrder: (orderId: string) => void;
  reorderToBag: (order: Order) => void;

  // Payment settlement & refunds
  collectPayment: (orderId: string) => void;
  refundTransaction: (transactionId: string) => void;
}

const KafoodieContext = createContext<KafoodieContextValue | null>(null);

export const KafoodieProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [users, setUsers] = useState<UserProfile[]>(() =>
    readStorage(STORAGE_KEYS.users, SEED_USERS),
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.sessionUserId, null),
  );
  const [stalls, setStalls] = useState<Stall[]>(() =>
    readStorage(STORAGE_KEYS.stalls, SEED_STALLS),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, SEED_ORDERS),
  );
  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    readStorage(STORAGE_KEYS.transactions, SEED_TRANSACTIONS),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, []),
  );

  const [currentView, setCurrentView] = useState<AppView>('stalls');
  const [selectedStallId, setSelectedStallId] = useState<string | null>(
    SEED_STALLS[0]?.id ?? null,
  );
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentUser = users.find((u) => u.id === sessionUserId) ?? null;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.sessionUserId,
      JSON.stringify(sessionUserId),
    );
  }, [sessionUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.stalls, JSON.stringify(stalls));
  }, [stalls]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.transactions,
      JSON.stringify(transactions),
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);
  const dismissToast = () => setToastMessage(null);

  const setView = (view: AppView, stallId?: string | null) => {
    if (stallId !== undefined) {
      setSelectedStallId(stallId);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openStall = (stallId: string) => {
    setSelectedStallId(stallId);
    setCurrentView('stall-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const routeAfterLogin = (role: AccountRole): AppView => {
    if (role === 'admin') return 'admin';
    if (role === 'staff') return 'staff';
    if (role === 'vendor') return 'my-stall';
    return 'stalls';
  };

  const signUp: KafoodieContextValue['signUp'] = (input) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (!normalizedEmail || !input.name.trim() || input.password.length < 6) {
      return {
        ok: false,
        error:
          'Enter your full name, a valid email, and a password of at least 6 characters.',
      };
    }

    const exists = users.some(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );
    if (exists) {
      return {
        ok: false,
        error:
          'An account with this email already exists. Try logging in instead.',
      };
    }

    const avatarColors: Record<AccountRole, string> = {
      customer: '#14532D',
      staff: '#0F766E',
      vendor: '#18181B',
      admin: '#312E81',
    };

    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      password: input.password,
      role: input.role,
      assignedStallId:
        input.role === 'staff'
          ? input.assignedStallId || stalls[0]?.id
          : undefined,
      phone: input.phone?.trim() || '',
      address: input.address?.trim() || '',
      bio: '',
      dietaryPreferences: [],
      walletBalance: input.role === 'customer' ? 25.0 : 0,
      savedPaymentMethods: [],
      avatarColor: avatarColors[input.role],
      joinedAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setSessionUserId(newUser.id);
    showToast(`Welcome to Kafoodie, ${newUser.name}`);
    setView(routeAfterLogin(newUser.role));
    return { ok: true };
  };

  const logIn: KafoodieContextValue['logIn'] = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.password === password,
    );
    if (!matched) {
      return {
        ok: false,
        error: 'Incorrect email or password. Check your details and try again.',
      };
    }
    setSessionUserId(matched.id);
    showToast(`Signed in as ${matched.name} (${matched.role})`);
    setView(routeAfterLogin(matched.role));
    return { ok: true };
  };

  const logOut = () => {
    setSessionUserId(null);
    showToast('You have been logged out');
    if (
      currentView === 'profile' ||
      currentView === 'my-stall' ||
      currentView === 'staff' ||
      currentView === 'admin'
    ) {
      setView('stalls');
    }
  };

  const updateProfile: KafoodieContextValue['updateProfile'] = (updates) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)),
    );
    showToast('Profile saved');
  };

  const adminUpdateUserRole: KafoodieContextValue['adminUpdateUserRole'] = (
    userId,
    role,
    assignedStallId,
  ) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              role,
              assignedStallId:
                role === 'staff'
                  ? assignedStallId || u.assignedStallId || stalls[0]?.id
                  : role === 'vendor'
                    ? assignedStallId || u.assignedStallId
                    : undefined,
            }
          : u,
      ),
    );
    showToast(`Updated account role to ${role}`);
  };

  const adminToggleStallOpen = (stallId: string) => {
    setStalls((prev) =>
      prev.map((s) => (s.id === stallId ? { ...s, isOpen: !s.isOpen } : s)),
    );
    showToast('Updated stall operating status');
  };

  const addSavedPaymentMethod: KafoodieContextValue['addSavedPaymentMethod'] = (
    method,
  ) => {
    if (!currentUser) return;
    const newMethod: SavedPaymentMethod = {
      ...method,
      id: `pm_${Date.now()}`,
    };
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUser.id) return u;
        const resetDefaults = newMethod.isDefault
          ? u.savedPaymentMethods.map((m) => ({ ...m, isDefault: false }))
          : u.savedPaymentMethods;
        const list = [...resetDefaults, newMethod];
        if (!list.some((m) => m.isDefault)) {
          list[0].isDefault = true;
        }
        return { ...u, savedPaymentMethods: list };
      }),
    );
    showToast(`Added ${method.brand} •••• ${method.last4}`);
  };

  const removeSavedPaymentMethod = (methodId: string) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== currentUser.id) return u;
        const filtered = u.savedPaymentMethods.filter((m) => m.id !== methodId);
        if (filtered.length > 0 && !filtered.some((m) => m.isDefault)) {
          filtered[0] = { ...filtered[0], isDefault: true };
        }
        return { ...u, savedPaymentMethods: filtered };
      }),
    );
    showToast('Payment method removed');
  };

  const setDefaultPaymentMethod = (methodId: string) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              savedPaymentMethods: u.savedPaymentMethods.map((m) => ({
                ...m,
                isDefault: m.id === methodId,
              })),
            }
          : u,
      ),
    );
    showToast('Default payment method updated');
  };

  const topUpWallet = (amount: number, sourceLabel: string) => {
    if (!currentUser || amount <= 0) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, walletBalance: +(u.walletBalance + amount).toFixed(2) }
          : u,
      ),
    );
    showToast(`Added $${amount.toFixed(2)} via ${sourceLabel}`);
  };

  const createOrUpdateUserStall: KafoodieContextValue['createOrUpdateUserStall'] =
    (input) => {
      if (!currentUser) return null;
      const existing = stalls.find((s) => s.ownerId === currentUser.id);
      if (existing) {
        const updated: Stall = {
          ...existing,
          name: input.name.trim(),
          cuisine: input.cuisine.trim(),
          bayLocation: input.bayLocation.trim(),
          tagline: input.tagline.trim(),
          story: input.story.trim(),
          hours: input.hours.trim(),
          prepTimeRange: input.prepTimeRange.trim(),
          isOpen: input.isOpen,
        };
        setStalls((prev) =>
          prev.map((s) => (s.id === existing.id ? updated : s)),
        );
        showToast('Stall details updated');
        return updated;
      }

      const newStall: Stall = {
        id: `stall_${Date.now()}`,
        ownerId: currentUser.id,
        name: input.name.trim(),
        cuisine: input.cuisine.trim(),
        bayLocation: input.bayLocation.trim() || 'Bay 06 · Artisan Row',
        tagline: input.tagline.trim(),
        story: input.story.trim(),
        imageUrl: '/src/assets/images/hero_kafoodie_market_1796815208032.jpg',
        prepTimeRange: input.prepTimeRange.trim() || '15–20 min',
        rating: 5.0,
        reviewCount: 1,
        hours: input.hours.trim() || '11:00 AM – 9:00 PM',
        isOpen: input.isOpen,
        menu: [],
      };
      setStalls((prev) => [newStall, ...prev]);
      if (currentUser.role === 'customer') {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === currentUser.id ? { ...u, role: 'vendor' } : u,
          ),
        );
      }
      showToast(`Opened stall "${newStall.name}"`);
      return newStall;
    };

  const addMenuItemToStall: KafoodieContextValue['addMenuItemToStall'] = (
    stallId,
    item,
  ) => {
    const newItem: MenuItem = {
      ...item,
      id: `item_${Date.now()}`,
      stallId,
    };
    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId ? { ...s, menu: [newItem, ...s.menu] } : s,
      ),
    );
    showToast(`Added "${newItem.name}" to menu`);
  };

  const toggleMenuItemAvailability: KafoodieContextValue['toggleMenuItemAvailability'] =
    (stallId, itemId) => {
      setStalls((prev) =>
        prev.map((s) =>
          s.id === stallId
            ? {
                ...s,
                menu: s.menu.map((m) =>
                  m.id === itemId ? { ...m, available: !m.available } : m,
                ),
              }
            : s,
        ),
      );
    };

  const deleteMenuItem: KafoodieContextValue['deleteMenuItem'] = (
    stallId,
    itemId,
  ) => {
    setStalls((prev) =>
      prev.map((s) =>
        s.id === stallId
          ? { ...s, menu: s.menu.filter((m) => m.id !== itemId) }
          : s,
      ),
    );
    showToast('Menu item removed');
  };

  const addToCart: KafoodieContextValue['addToCart'] = (
    stall,
    menuItem,
    quantity,
    selectedOptions,
    specialInstructions,
  ) => {
    const optionKey = selectedOptions
      .map((o) => o.id)
      .sort()
      .join(',');
    const noteKey = specialInstructions.trim();

    setCart((prev) => {
      const matchIndex = prev.findIndex(
        (ci) =>
          ci.menuItem.id === menuItem.id &&
          ci.selectedOptions
            .map((o) => o.id)
            .sort()
            .join(',') === optionKey &&
          ci.specialInstructions.trim() === noteKey,
      );

      if (matchIndex >= 0) {
        const updated = [...prev];
        updated[matchIndex] = {
          ...updated[matchIndex],
          quantity: updated[matchIndex].quantity + quantity,
        };
        return updated;
      }

      return [
        ...prev,
        {
          cartItemId: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          stallId: stall.id,
          stallName: stall.name,
          menuItem,
          quantity,
          selectedOptions,
          specialInstructions: noteKey,
        },
      ];
    });
    showToast(`Added ${menuItem.name} to Order Bag`);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const placeOrder: KafoodieContextValue['placeOrder'] = (payload) => {
    if (cart.length === 0) {
      return { ok: false, error: 'Your order bag is empty.', orders: [] };
    }

    const grouped = new Map<string, CartItem[]>();
    for (const ci of cart) {
      const list = grouped.get(ci.stallId) ?? [];
      list.push(ci);
      grouped.set(ci.stallId, list);
    }

    // Compute grand total first to validate wallet balance if paying with wallet
    let grandTotal = 0;
    grouped.forEach((items) => {
      const sub = items.reduce((sum, ci) => {
        const optSum = ci.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
        return sum + (ci.menuItem.price + optSum) * ci.quantity;
      }, 0);
      const fee =
        payload.fulfillmentType === 'delivery' && sub < 35 ? 3.5 : 0;
      grandTotal += sub + fee;
    });

    if (payload.paymentMethodType === 'Kafoodie Wallet') {
      if (!currentUser) {
        return {
          ok: false,
          error: 'Sign in to pay with your Kafoodie Wallet.',
          orders: [],
        };
      }
      if (currentUser.walletBalance < grandTotal) {
        return {
          ok: false,
          error: `Insufficient wallet balance ($${currentUser.walletBalance.toFixed(2)} available, $${grandTotal.toFixed(2)} needed).`,
          orders: [],
        };
      }
    }

    let methodDetail = 'Pay on Pickup / Delivery';
    let paymentStatus: Order['paymentStatus'] = 'Pending Collection';

    if (payload.paymentMethodType === 'Saved Card') {
      const chosen = currentUser?.savedPaymentMethods.find(
        (m) => m.id === payload.savedPaymentMethodId,
      );
      if (!chosen) {
        return {
          ok: false,
          error: 'Select a saved payment method or enter a new card.',
          orders: [],
        };
      }
      methodDetail = `${chosen.brand} •••• ${chosen.last4}`;
      paymentStatus = 'Paid';
    } else if (payload.paymentMethodType === 'New Card') {
      const digits = (payload.newCard?.cardNumber ?? '').replace(/\D/g, '');
      if (digits.length < 4 || !payload.newCard?.expiry.trim()) {
        return {
          ok: false,
          error: 'Enter a valid card number and expiration date.',
          orders: [],
        };
      }
      const last4 = digits.slice(-4);
      methodDetail = `${payload.newCard.brand} •••• ${last4}`;
      paymentStatus = 'Paid';
      if (payload.newCard.saveToProfile && currentUser) {
        addSavedPaymentMethod({
          label: payload.newCard.label.trim() || `${payload.newCard.brand} Card`,
          brand: payload.newCard.brand,
          last4,
          expiry: payload.newCard.expiry.trim(),
          isDefault: currentUser.savedPaymentMethods.length === 0,
        });
      }
    } else if (payload.paymentMethodType === 'Kafoodie Wallet') {
      methodDetail = 'Kafoodie Hall Wallet';
      paymentStatus = 'Paid';
    } else if (payload.paymentMethodType === 'Cash on Delivery') {
      methodDetail = 'Cash on Delivery';
      paymentStatus = 'Pending Collection';
    } else if (payload.paymentMethodType === 'Counter Pay') {
      methodDetail = 'Pay at Stall Counter';
      paymentStatus = 'Pending Collection';
    }

    if (payload.paymentMethodType === 'Kafoodie Wallet' && currentUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                walletBalance: Math.max(
                  0,
                  +(u.walletBalance - grandTotal).toFixed(2),
                ),
              }
            : u,
        ),
      );
    }

    const createdOrders: Order[] = [];
    const createdTxns: PaymentTransaction[] = [];
    let counter = Math.floor(1100 + Math.random() * 8800);
    let txnCounter = Math.floor(8450 + Math.random() * 1400);
    const nowIso = new Date().toISOString();

    grouped.forEach((items, stallId) => {
      const stallName = items[0].stallName;
      const lineItems = items.map((ci) => {
        const optSum = ci.selectedOptions.reduce((s, o) => s + o.priceDelta, 0);
        const unitPrice = ci.menuItem.price + optSum;
        return {
          menuItemId: ci.menuItem.id,
          name: ci.menuItem.name,
          quantity: ci.quantity,
          unitPrice,
          selectedOptionLabels: ci.selectedOptions.map((o) => o.label),
          specialInstructions: ci.specialInstructions,
        };
      });

      const subtotal = lineItems.reduce(
        (sum, li) => sum + li.unitPrice * li.quantity,
        0,
      );
      const deliveryFee =
        payload.fulfillmentType === 'delivery' && subtotal < 35 ? 3.5 : 0;
      const orderTotal = +(subtotal + deliveryFee).toFixed(2);
      const orderId = `ord_${Date.now()}_${stallId}`;
      const orderNumber = `KF-${counter++}`;
      const txnId = `txn_${Date.now()}_${stallId}`;
      const platformFee = +(orderTotal * 0.05).toFixed(2);
      const netToStall = +(orderTotal - platformFee).toFixed(2);

      createdOrders.push({
        id: orderId,
        orderNumber,
        userId: currentUser?.id ?? 'guest',
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        stallId,
        stallName,
        fulfillmentType: payload.fulfillmentType,
        deliveryAddress:
          payload.fulfillmentType === 'delivery'
            ? payload.deliveryAddress?.trim()
            : undefined,
        paymentMethod: payload.paymentMethodType,
        paymentMethodDetail: methodDetail,
        paymentStatus,
        paymentTransactionId: txnId,
        items: lineItems,
        subtotal,
        deliveryFee,
        total: orderTotal,
        status: 'Confirmed',
        notes: payload.notes?.trim() || undefined,
        createdAt: nowIso,
      });

      createdTxns.push({
        id: txnId,
        reference: `TXN-${txnCounter++}`,
        orderId,
        orderNumber,
        userId: currentUser?.id ?? 'guest',
        customerName: payload.customerName.trim(),
        stallId,
        stallName,
        method: payload.paymentMethodType,
        methodDetail,
        amount: orderTotal,
        platformFee,
        netToStall,
        status: paymentStatus,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    });

    setOrders((prev) => [...createdOrders, ...prev]);
    setTransactions((prev) => [...createdTxns, ...prev]);
    setCart([]);
    setIsBagOpen(false);
    showToast(
      createdOrders.length === 1
        ? `Order ${createdOrders[0].orderNumber} confirmed (${paymentStatus})`
        : `${createdOrders.length} stall orders confirmed`,
    );
    setView('orders');
    return { ok: true, orders: createdOrders };
  };

  const advanceOrderStatus = (orderId: string) => {
    const flow: OrderStatus[] = ['Confirmed', 'Preparing', 'Ready', 'Completed'];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = flow.indexOf(o.status);
        if (idx === -1 || idx >= flow.length - 1) return o;
        const nextStatus = flow[idx + 1];
        showToast(`Order ${o.orderNumber} is now ${nextStatus}`);
        return { ...o, status: nextStatus };
      }),
    );
  };

  const cancelOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status !== 'Confirmed') return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Cancelled',
              paymentStatus: o.paymentStatus === 'Paid' ? 'Refunded' : o.paymentStatus,
            }
          : o,
      ),
    );

    if (target.paymentTransactionId && target.paymentStatus === 'Paid') {
      refundTransaction(target.paymentTransactionId);
    } else {
      showToast(`Order ${target.orderNumber} cancelled`);
    }
  };

  const collectPayment = (orderId: string) => {
    const nowIso = new Date().toISOString();
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: 'Paid' } : o,
      ),
    );
    if (target.paymentTransactionId) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === target.paymentTransactionId
            ? { ...t, status: 'Paid', updatedAt: nowIso }
            : t,
        ),
      );
    }
    showToast(`Collected $${target.total.toFixed(2)} for ${target.orderNumber}`);
  };

  const refundTransaction = (transactionId: string) => {
    const txn = transactions.find((t) => t.id === transactionId);
    if (!txn || txn.status === 'Refunded') return;
    const nowIso = new Date().toISOString();

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === transactionId
          ? { ...t, status: 'Refunded', updatedAt: nowIso }
          : t,
      ),
    );

    setOrders((prev) =>
      prev.map((o) =>
        o.id === txn.orderId ? { ...o, paymentStatus: 'Refunded' } : o,
      ),
    );

    if (txn.method === 'Kafoodie Wallet' && txn.userId !== 'guest') {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === txn.userId
            ? { ...u, walletBalance: +(u.walletBalance + txn.amount).toFixed(2) }
            : u,
        ),
      );
    }
    showToast(`Refunded $${txn.amount.toFixed(2)} (${txn.reference})`);
  };

  const reorderToBag = (order: Order) => {
    const stall = stalls.find((s) => s.id === order.stallId);
    if (!stall) return;
    let addedCount = 0;
    for (const line of order.items) {
      const menuItem = stall.menu.find((m) => m.id === line.menuItemId);
      if (menuItem && menuItem.available) {
        const matchedOptions = (menuItem.options ?? []).filter((opt) =>
          line.selectedOptionLabels.includes(opt.label),
        );
        addToCart(
          stall,
          menuItem,
          line.quantity,
          matchedOptions,
          line.specialInstructions,
        );
        addedCount++;
      }
    }
    if (addedCount > 0) {
      setIsBagOpen(true);
    } else {
      showToast('Items from that order are currently unavailable');
    }
  };

  return (
    <KafoodieContext.Provider
      value={{
        users,
        currentUser,
        stalls,
        orders,
        transactions,
        cart,
        currentView,
        selectedStallId,
        isBagOpen,
        toastMessage,
        setView,
        openStall,
        setBagOpen: setIsBagOpen,
        dismissToast,
        signUp,
        logIn,
        logOut,
        updateProfile,
        adminUpdateUserRole,
        adminToggleStallOpen,
        addSavedPaymentMethod,
        removeSavedPaymentMethod,
        setDefaultPaymentMethod,
        topUpWallet,
        createOrUpdateUserStall,
        addMenuItemToStall,
        toggleMenuItemAvailability,
        deleteMenuItem,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        advanceOrderStatus,
        cancelOrder,
        reorderToBag,
        collectPayment,
        refundTransaction,
      }}
    >
      {children}
    </KafoodieContext.Provider>
  );
};

export function useKafoodie() {
  const ctx = useContext(KafoodieContext);
  if (!ctx) {
    throw new Error('useKafoodie must be used inside KafoodieProvider');
  }
  return ctx;
}
