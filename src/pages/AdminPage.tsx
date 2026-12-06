import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Database,
  Edit3,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ORDER_STATUSES,
  type FirebaseStatusResponse,
  type MenuCategory,
  type MenuItem,
  type OrderRecord,
  type OrderStatus,
  type ProductSizeOption,
} from '@/types';
import { BRAND } from '@/config/brand';
import { formatDateTime, formatPKR } from '@/lib/format';
import {
  fetchAdminMenu,
  fetchAdminFeedback,
  fetchAdminOrders,
  fetchBackendStatus,
  saveAdminMenuItem,
  seedOfficialMenu,
  toggleAdminMenuItemActive,
  updateAdminOrderStatus,
} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useMenu } from '@/context/MenuContext';
import { useToast } from '@/context/ToastContext';

type AdminTab = 'orders' | 'menu' | 'feedback';

interface MenuFormState {
  id?: string;
  name: string;
  category: MenuCategory;
  description: string;
  badge: string;
  imageUrl: string;
  pricingMode: 'sizes' | 'fixed';
  fixedPrice: string;
  sizesText: string; // Format: "Small:200, Large:350"
  flavoursText: string; // Comma-separated
  drinkTypesText: string; // Comma-separated
  sortOrder: string;
  active: boolean;
}

const EMPTY_MENU_FORM: MenuFormState = {
  name: '',
  category: 'fries',
  description: '',
  badge: '',
  imageUrl: '',
  pricingMode: 'sizes',
  fixedPrice: '',
  sizesText: 'Small:200, Large:350',
  flavoursText: '',
  drinkTypesText: '',
  sortOrder: '10',
  active: true,
};

function statusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-900 border-amber-200';
    case 'Accepted':
      return 'bg-sky-100 text-sky-900 border-sky-200';
    case 'Preparing':
      return 'bg-purple-100 text-purple-900 border-purple-200';
    case 'Ready for Pickup':
      return 'bg-emerald-100 text-emerald-900 border-emerald-200';
    case 'Completed':
      return 'bg-cream-dark text-charcoal border-cream-border';
  }
}

function parseSizesText(raw: string): ProductSizeOption[] {
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [labelPart, pricePart] = entry.split(':').map((s) => s.trim());
      const price = Number(pricePart);
      return { label: labelPart, price };
    })
    .filter((item) => item.label.length > 0 && Number.isFinite(item.price) && item.price > 0);
}

function parseCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminPage() {
  const {
    user,
    loading: authLoading,
    firebaseReady,
    isAuthorizedAdmin,
    isPlaceholderAdminConfigured,
    authError,
    signInWithGoogle,
    signOutUser,
    getIdToken,
  } = useAuth();
  const { refreshMenu } = useMenu();
  const { showToast } = useToast();

  const [backendStatus, setBackendStatus] = useState<FirebaseStatusResponse | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [adminMenu, setAdminMenu] = useState<MenuItem[]>([]);
  const [menuSource, setMenuSource] = useState<'sqlite' | 'official_catalog'>('official_catalog');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [seedingMenu, setSeedingMenu] = useState(false);
  const [feedbackRecords, setFeedbackRecords] = useState<Awaited<ReturnType<typeof fetchAdminFeedback>>['feedback']>([]);
  const [ratingFilter, setRatingFilter] = useState('All');

  // Menu form modal/panel state
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [menuForm, setMenuForm] = useState<MenuFormState>(EMPTY_MENU_FORM);
  const [savingMenu, setSavingMenu] = useState(false);

  useEffect(() => {
    fetchBackendStatus()
      .then((res) => setBackendStatus(res))
      .catch(() => setBackendStatus(null));
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Unable to verify your Google session token.');

      const [ordersRes, menuRes, feedbackRes] = await Promise.all([
        fetchAdminOrders(token),
        fetchAdminMenu(token),
        fetchAdminFeedback(token),
      ]);
      setOrders(ordersRes.orders);
      setAdminMenu(menuRes.items);
      setMenuSource(menuRes.source);
      setFeedbackRecords(feedbackRes.feedback);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load admin data.';
      setDataError(message);
    } finally {
      setDataLoading(false);
    }
  }, [isAuthorizedAdmin, getIdToken]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin, loadAdminData]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.customerPhone || '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, orderSearch]);

  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status !== 'Completed').length;
    const completedOrders = orders.filter((o) => o.status === 'Completed').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    return { totalOrders, activeOrders, completedOrders, totalRevenue };
  }, [orders]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const res = await updateAdminOrderStatus(token, orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      showToast({
        type: 'success',
        title: 'Order status updated',
        description: `Order ${res.order.orderNumber} marked as "${nextStatus}".`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status update failed',
        description: err instanceof Error ? err.message : 'Could not update order.',
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSeedOfficialMenu = async () => {
    setSeedingMenu(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');
      const res = await seedOfficialMenu(token);
      setAdminMenu(res.items);
      await refreshMenu();
      showToast({
        type: 'success',
        title: 'Official menu synced',
        description: `${res.count} official FOJI FRIES items restored in SQLite.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Menu sync failed',
        description: err instanceof Error ? err.message : 'Could not seed menu.',
      });
    } finally {
      setSeedingMenu(false);
    }
  };

  const openEditMenuForm = (item: MenuItem) => {
    setMenuForm({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      badge: item.badge || '',
      imageUrl: item.imageUrl || '',
      pricingMode: item.sizes && item.sizes.length > 0 ? 'sizes' : 'fixed',
      fixedPrice: item.fixedPrice ? String(item.fixedPrice) : '',
      sizesText: item.sizes ? item.sizes.map((s) => `${s.label}:${s.price}`).join(', ') : '',
      flavoursText: item.flavours ? item.flavours.join(', ') : '',
      drinkTypesText: item.drinkTypes ? item.drinkTypes.join(', ') : '',
      sortOrder: String(item.sortOrder ?? 10),
      active: item.active,
    });
    setShowMenuForm(true);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuForm.name.trim()) {
      showToast({ type: 'error', title: 'Item name is required' });
      return;
    }

    const sizes = menuForm.pricingMode === 'sizes' ? parseSizesText(menuForm.sizesText) : undefined;
    const fixedPrice =
      menuForm.pricingMode === 'fixed' ? Number(menuForm.fixedPrice) : undefined;

    if (menuForm.pricingMode === 'sizes' && (!sizes || sizes.length === 0)) {
      showToast({
        type: 'error',
        title: 'Invalid sizes format',
        description: 'Use format like "Small:200, Large:350".',
      });
      return;
    }
    if (menuForm.pricingMode === 'fixed' && (!fixedPrice || fixedPrice <= 0)) {
      showToast({
        type: 'error',
        title: 'Invalid fixed price',
        description: 'Enter a valid price in PKR (e.g. 500).',
      });
      return;
    }

    setSavingMenu(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const payload: Omit<MenuItem, 'id'> & { id?: string } = {
        id: menuForm.id,
        name: menuForm.name.trim(),
        category: menuForm.category,
        description: menuForm.description.trim(),
        badge: menuForm.badge.trim() || undefined,
        imageUrl: menuForm.imageUrl.trim() || undefined,
        imageAlt: `${BRAND.name} ${menuForm.name.trim()}`,
        sizes,
        fixedPrice,
        flavours: parseCsvList(menuForm.flavoursText).length
          ? parseCsvList(menuForm.flavoursText)
          : undefined,
        drinkTypes: parseCsvList(menuForm.drinkTypesText).length
          ? parseCsvList(menuForm.drinkTypesText)
          : undefined,
        sortOrder: Number(menuForm.sortOrder) || 10,
        active: menuForm.active,
      };

      const res = await saveAdminMenuItem(token, payload);
      setAdminMenu((prev) => {
        const exists = prev.some((i) => i.id === res.item.id);
        return exists
          ? prev.map((i) => (i.id === res.item.id ? res.item : i))
          : [...prev, res.item];
      });
      await refreshMenu();
      setShowMenuForm(false);
      setMenuForm(EMPTY_MENU_FORM);
      showToast({
        type: 'success',
        title: menuForm.id ? 'Menu item updated' : 'Menu item added',
        description: `${res.item.name} saved to SQLite.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to save menu item',
        description: err instanceof Error ? err.message : 'Server error.',
      });
    } finally {
      setSavingMenu(false);
    }
  };

  const handleToggleActive = async (item: MenuItem) => {
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Session expired. Please sign in again.');
      const res = await toggleAdminMenuItemActive(token, item.id, !item.active);
      setAdminMenu((prev) => prev.map((m) => (m.id === item.id ? res.item : m)));
      await refreshMenu();
      showToast({
        type: 'info',
        title: res.item.active ? 'Menu item activated' : 'Menu item deactivated',
        description: `${res.item.name} is now ${res.item.active ? 'visible' : 'hidden'} on the customer menu.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Could not update item status.',
      });
    }
  };

  // Loading auth state
  if (authLoading) {
    return (
      <div className="cafe-container flex min-h-[55vh] items-center justify-center py-16">
        <div className="flex items-center gap-3 text-charcoal-muted">
          <Loader2 className="h-5 w-5 animate-spin text-burgundy" />
          <span className="text-sm font-medium">Checking Firebase authentication...</span>
        </div>
      </div>
    );
  }

  // Case 1: Firebase not yet configured — stop honestly and show required setup steps
  if (!firebaseReady) {
    return (
      <div className="page-enter cafe-container py-10 sm:py-14">
        <div className="mx-auto max-w-3xl cafe-card p-6 sm:p-10">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-burgundy/10 text-burgundy">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <span className="rounded-full bg-gold-light/60 px-3 py-1 text-xs font-bold text-charcoal">
                Firebase Configuration Required
              </span>
              <h1 className="mt-2 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
                Connect Firebase Authentication
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                The admin dashboard uses Firebase Google Authentication.
                The admin dashboard uses Firebase Google Authentication. Menu, orders, and
                customer feedback are stored in the local SQLite database.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4 rounded-2xl border border-cream-border bg-cream/60 p-5 text-sm text-charcoal">
            <h2 className="font-serif text-lg font-bold">Required Setup Steps</h2>
            <ol className="list-decimal space-y-2.5 pl-5 text-charcoal-muted">
              <li>
                <strong className="text-charcoal">Enable Firebase:</strong> In Google AI Studio
                Build Mode, accept/enable the native Firebase integration (which provides{' '}
                <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">
                  firebase-applet-config.json
                </code>
                ), or copy <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">.env.example</code>{' '}
                to <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">.env</code>{' '}
                and fill in your <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">VITE_FIREBASE_*</code> keys.
              </li>
              <li>
                <strong className="text-charcoal">Configure Authorized Admin Email:</strong> Replace
                the placeholder{' '}
                <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-burgundy">
                  admin@fojifries.example
                </code>{' '}
                in <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">VITE_ADMIN_EMAIL</code>{' '}
                and <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">ADMIN_EMAIL</code>{' '}
                with your real Google account email.
              </li>
              <li>
                <strong className="text-charcoal">Server Admin Token Verification:</strong> Set{' '}
                <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs">
                  FIREBASE_SERVICE_ACCOUNT_JSON
                </code>{' '}
                (server-side only, never exposed to frontend). SQLite stores the application data.
              </li>
            </ol>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-cream-border bg-canvas p-3.5">
              <span className="block font-semibold text-charcoal">Client Firebase SDK</span>
              <span className="mt-1 block font-medium text-burgundy">Not Configured Yet</span>
            </div>
            <div className="rounded-xl border border-cream-border bg-canvas p-3.5">
              <span className="block font-semibold text-charcoal">Backend SQLite Database</span>
              <span className="mt-1 block font-medium text-charcoal-muted">
                {backendStatus
                  ? backendStatus.firebaseConfigured
                    ? 'SQLite active; Firebase Admin auth available'
                    : 'Awaiting Server Credentials'
                  : 'Check Node.js Server'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Firebase configured, but user not signed in
  if (!user) {
    return (
      <div className="page-enter cafe-container py-12 sm:py-16">
        <div className="mx-auto max-w-md cafe-card p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-burgundy/10 text-burgundy">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-charcoal">
            FOJI FRIES Admin Sign-In
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            Sign in with the authorized FOJI FRIES administrator Google account to manage pickup
            orders and menu items.
          </p>

          {isPlaceholderAdminConfigured && (
            <div className="mt-4 rounded-xl border border-gold bg-gold-light/40 p-3 text-left text-xs text-charcoal">
              <strong>Admin Email Placeholder Active:</strong> Replace{' '}
              <code className="font-mono">VITE_ADMIN_EMAIL</code> and{' '}
              <code className="font-mono">ADMIN_EMAIL</code> with your real Google email before
              signing in.
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-burgundy/30 bg-burgundy-soft p-3 text-left text-xs text-burgundy"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="cafe-btn-primary mt-6 w-full py-3.5"
          >
            <KeyRound className="h-4 w-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  // Case 3: Signed in with Google, but NOT the authorized admin email
  if (!isAuthorizedAdmin) {
    return (
      <div className="page-enter cafe-container py-12 sm:py-16">
        <div className="mx-auto max-w-lg cafe-card border-burgundy/30 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-burgundy-soft text-burgundy">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-charcoal">Access Restricted</h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            Signed in as <strong className="text-charcoal">{user.email}</strong>. This account is
            not authorized to access the FOJI FRIES Admin Dashboard or private customer orders.
          </p>
          {isPlaceholderAdminConfigured && (
            <p className="mt-3 rounded-xl bg-cream p-3 text-xs text-charcoal-muted">
              Note: <code className="font-mono">VITE_ADMIN_EMAIL</code> is still set to the
              placeholder value. Configure your real admin email in <code className="font-mono">.env</code>.
            </p>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="cafe-btn-secondary mt-6"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  // Case 4: Authorized Admin Dashboard
  return (
    <div className="page-enter cafe-container py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authorized Admin • {user.email}
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-charcoal">
            FOJI FRIES Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            disabled={dataLoading}
            className="cafe-btn-secondary px-4 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-burgundy/30 bg-canvas px-4 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy-soft"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="cafe-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Total Orders
          </span>
          <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
            {metrics.totalOrders}
          </p>
        </div>
        <div className="cafe-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Active Queue
          </span>
          <p className="mt-2 font-serif text-3xl font-bold text-burgundy">
            {metrics.activeOrders}
          </p>
        </div>
        <div className="cafe-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Completed
          </span>
          <p className="mt-2 font-serif text-3xl font-bold text-emerald-700">
            {metrics.completedOrders}
          </p>
        </div>
        <div className="cafe-card p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
            Order Totals (PKR)
          </span>
          <p className="mt-2 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
            {formatPKR(metrics.totalRevenue)}
          </p>
        </div>
      </div>

      {/* Error alert */}
      {dataError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-burgundy/30 bg-burgundy-soft p-4 text-sm text-burgundy"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Unable to fetch admin data</p>
            <p className="mt-0.5 text-xs">{dataError}</p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-cream-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('feedback')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${activeTab === 'feedback' ? 'bg-burgundy text-canvas' : 'bg-canvas text-charcoal-muted hover:bg-cream hover:text-charcoal'}`}
        >Feedback ({feedbackRecords.length})</button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'orders'
              ? 'bg-burgundy text-canvas'
              : 'bg-canvas text-charcoal-muted hover:bg-cream hover:text-charcoal'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Pickup Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('menu')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === 'menu'
              ? 'bg-burgundy text-canvas'
              : 'bg-canvas text-charcoal-muted hover:bg-cream hover:text-charcoal'
          }`}
        >
          <UtensilsCrossed className="h-4 w-4" />
          <span>Menu Management ({adminMenu.length})</span>
        </button>
      </div>

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <section className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === status
                      ? 'bg-charcoal text-canvas'
                      : 'border border-cream-border bg-canvas text-charcoal-muted hover:border-gold'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search order ref or customer..."
              aria-label="Search orders"
              className="cafe-input py-2 text-xs sm:max-w-xs"
            />
          </div>

          {dataLoading ? (
            <div className="cafe-card p-10 text-center text-sm text-charcoal-muted">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-burgundy" />
              Loading pickup orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="cafe-card p-10 text-center">
              <p className="font-serif text-lg font-bold text-charcoal">No orders found</p>
              <p className="mt-1 text-sm text-charcoal-muted">
                Submitted customer pickup orders will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <article key={order.id} className="cafe-card p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif text-lg font-bold text-charcoal">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-charcoal-muted">
                        Customer: <strong className="text-charcoal">{order.customerName}</strong>
                        {order.customerPhone ? ` • ${order.customerPhone}` : ''} •{' '}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-burgundy">
                        {formatPKR(order.totalAmount)}
                      </span>
                      <select
                        aria-label={`Change status for order ${order.orderNumber}`}
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(e) =>
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="rounded-xl border border-cream-border bg-cream px-3 py-2 text-xs font-semibold text-charcoal focus:border-burgundy focus:outline-none"
                      >
                        {ORDER_STATUSES.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {statusOption}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-sm">
                    {order.items.map((item, idx) => {
                      const details = [item.flavour, item.drinkType, item.size]
                        .filter(Boolean)
                        .join(' • ');
                      return (
                        <li
                          key={`${order.id}-${idx}`}
                          className="flex items-center justify-between gap-3 text-charcoal"
                        >
                          <span>
                            <strong>{item.quantity}x</strong> {item.name}
                            {details ? (
                              <span className="text-charcoal-muted"> ({details})</span>
                            ) : null}
                          </span>
                          <span className="font-semibold text-charcoal-muted">
                            {formatPKR(item.lineTotal)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {order.pickupNotes && (
                    <p className="mt-3 rounded-xl bg-cream/70 px-3.5 py-2 text-xs text-charcoal-muted">
                      <strong className="text-charcoal">Pickup Notes:</strong> {order.pickupNotes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'feedback' && (
        <section className="mt-6 space-y-4">
          <div className="flex justify-end"><select className="cafe-input py-2 text-xs sm:max-w-xs" aria-label="Filter feedback by rating" value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)}><option>All</option>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></div>
          {(ratingFilter === 'All' ? feedbackRecords : feedbackRecords.filter((f) => f.rating === Number(ratingFilter))).map((f) => <article key={f.id} className="cafe-card p-5"><div className="flex flex-wrap justify-between gap-2"><strong className="text-gold">{'★'.repeat(f.rating)}{'☆'.repeat(5-f.rating)}</strong><span className="text-xs text-charcoal-muted">{formatDateTime(f.createdAt)}</span></div><p className="mt-2 text-sm text-charcoal">{f.comment}</p><p className="mt-2 text-xs text-charcoal-muted">{f.customerName || 'Anonymous'} · Order {f.orderNumber || f.orderId} · ID {f.orderId}</p></article>)}
          {feedbackRecords.length === 0 && <div className="cafe-card p-8 text-center text-sm text-charcoal-muted">No customer feedback yet.</div>}
        </section>
      )}

      {/* MENU MANAGEMENT TAB */}
      {activeTab === 'menu' && (
        <section className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                SQLite Menu Catalog
              </h2>
              <p className="text-xs text-charcoal-muted">
                Add, edit, or deactivate menu items stored in the local SQLite database.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleSeedOfficialMenu()}
                disabled={seedingMenu}
                className="cafe-btn-secondary px-4 py-2 text-xs"
              >
                {seedingMenu ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-burgundy" />
                )}
                <span>Restore Official Menu</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuForm(EMPTY_MENU_FORM);
                  setShowMenuForm(true);
                }}
                className="cafe-btn-primary px-4 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Menu Item</span>
              </button>
            </div>
          </div>

          {menuSource === 'official_catalog' && (
            <div className="rounded-2xl border border-gold bg-gold-light/35 p-4 text-xs text-charcoal">
              <strong>Official Menu Catalog:</strong> Showing the built-in official catalog
              as the starting menu. Click <strong>Restore Official Menu</strong> above to write
              these items into your SQLite <code className="font-mono">menu</code>{' '}
              database.
            </div>
          )}

          {/* Add/Edit Menu Item Form */}
          {showMenuForm && (
            <form
              onSubmit={handleSaveMenuItem}
              className="cafe-card space-y-4 border-burgundy/30 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-charcoal">
                  {menuForm.id ? 'Edit Menu Item' : 'Add New Menu Item'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowMenuForm(false)}
                  className="text-xs font-semibold text-charcoal-muted hover:text-burgundy"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={menuForm.name}
                    onChange={(e) => setMenuForm((f) => ({ ...f, name: e.target.value }))}
                    className="cafe-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Category *
                  </label>
                  <select
                    value={menuForm.category}
                    onChange={(e) =>
                      setMenuForm((f) => ({ ...f, category: e.target.value as MenuCategory }))
                    }
                    className="cafe-input"
                  >
                    <option value="fries">Fries</option>
                    <option value="loaded">Loaded Potato</option>
                    <option value="drinks">Drinks</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={menuForm.description}
                    onChange={(e) => setMenuForm((f) => ({ ...f, description: e.target.value }))}
                    className="cafe-input resize-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Pricing Type
                  </label>
                  <select
                    value={menuForm.pricingMode}
                    onChange={(e) =>
                      setMenuForm((f) => ({
                        ...f,
                        pricingMode: e.target.value as 'sizes' | 'fixed',
                      }))
                    }
                    className="cafe-input"
                  >
                    <option value="sizes">Multiple Sizes (e.g. Small / Large)</option>
                    <option value="fixed">Single Fixed Price (e.g. Loaded Potato)</option>
                  </select>
                </div>

                {menuForm.pricingMode === 'sizes' ? (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                      Sizes &amp; PKR Prices (Label:Price, comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="Small:200, Large:350"
                      value={menuForm.sizesText}
                      onChange={(e) => setMenuForm((f) => ({ ...f, sizesText: e.target.value }))}
                      className="cafe-input"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                      Fixed Price (PKR)
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="500"
                      value={menuForm.fixedPrice}
                      onChange={(e) => setMenuForm((f) => ({ ...f, fixedPrice: e.target.value }))}
                      className="cafe-input"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Flavours (comma-separated, optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Malai Boti, Tikka, Afghani, Spicy"
                    value={menuForm.flavoursText}
                    onChange={(e) => setMenuForm((f) => ({ ...f, flavoursText: e.target.value }))}
                    className="cafe-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Drink Types (comma-separated, optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Black, White, Orange"
                    value={menuForm.drinkTypesText}
                    onChange={(e) =>
                      setMenuForm((f) => ({ ...f, drinkTypesText: e.target.value }))
                    }
                    className="cafe-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Genuine Product Photo URL / Path (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="/assets/gallery/flavoured-fries.jpg"
                    value={menuForm.imageUrl}
                    onChange={(e) => setMenuForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    className="cafe-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-muted">
                    Badge Text (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="4 Signature Flavours"
                    value={menuForm.badge}
                    onChange={(e) => setMenuForm((f) => ({ ...f, badge: e.target.value }))}
                    className="cafe-input"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMenuForm(false)}
                  className="cafe-btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMenu}
                  className="cafe-btn-primary py-2 text-xs"
                >
                  {savingMenu ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  <span>{menuForm.id ? 'Save Changes' : 'Create Menu Item'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Menu Items List */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {adminMenu.map((item) => (
              <div
                key={item.id}
                className={`cafe-card p-5 ${!item.active ? 'opacity-65' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-charcoal">{item.name}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          item.active
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-cream-dark text-charcoal-muted'
                        }`}
                      >
                        {item.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-charcoal-muted">{item.description}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                  {item.sizes && item.sizes.length > 0 ? (
                    item.sizes.map((s) => (
                      <span
                        key={s.label}
                        className="rounded-lg border border-cream-border bg-cream px-2.5 py-1 font-semibold text-charcoal"
                      >
                        {s.label}: {formatPKR(s.price)}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-lg border border-cream-border bg-cream px-2.5 py-1 font-semibold text-charcoal">
                      Fixed: {formatPKR(item.fixedPrice ?? 0)}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-cream-border pt-3">
                  <button
                    type="button"
                    onClick={() => openEditMenuForm(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-border bg-canvas px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-gold"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cream-border bg-canvas px-3 py-1.5 text-xs font-semibold text-burgundy hover:bg-burgundy-soft"
                  >
                    {item.active ? (
                      <>
                        <ToggleRight className="h-4 w-4" />
                        <span>Deactivate</span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-4 w-4" />
                        <span>Activate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
