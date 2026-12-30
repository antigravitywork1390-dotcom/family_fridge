import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  ClipboardList,
  Cloud,
  Home,
  Plus,
  Refrigerator,
  Search,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORIES,
  DEFAULT_ITEMS,
  MEMBER_LIST,
  MEMBERS,
  SB_CONFIG_KEY,
  STORAGE_KEY,
} from './constants';
import type {
  FridgeItem,
  MemberId,
  SortOrder,
  StatusFilter,
  SupabaseConfig,
  ViewMode,
} from './types';
import {
  formatPersianDate,
  safeReadStorage,
  safeWriteStorage,
  toPersianDigits,
} from './utils';
import { Avatar } from './components/Avatar';
import { DeleteModal } from './components/DeleteModal';
import { MemberCardsRow } from './components/MemberCardsRow';
import { ProductCard } from './components/ProductCard';
import { ProductModal, type ProductFormValues } from './components/ProductModal';
import { SyncModal } from './components/SyncModal';
import { Toast } from './components/Toast';

export default function App() {
  const [view, setView] = useState<ViewMode>('home');
  const [selectedMember, setSelectedMember] = useState<MemberId | null>(null);
  const [items, setItems] = useState<FridgeItem[]>(() =>
    safeReadStorage<FridgeItem[]>(STORAGE_KEY, DEFAULT_ITEMS),
  );
  const [supabase, setSupabase] = useState<SupabaseConfig>(() =>
    safeReadStorage<SupabaseConfig>(SB_CONFIG_KEY, { url: '', key: '' }),
  );

  // Sorting & filtering state
  const [homeSort, setHomeSort] = useState<SortOrder>('newest');
  const [memberSort, setMemberSort] = useState<SortOrder>('newest');
  const [dadSearch, setDadSearch] = useState('');
  const [dadMemberFilter, setDadMemberFilter] = useState<'all' | MemberId>('all');
  const [dadCategoryFilter, setDadCategoryFilter] = useState('all');
  const [dadStatusFilter, setDadStatusFilter] = useState<StatusFilter>('all');

  // Modals state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  // Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncToSupabase = useCallback(
    async (action: 'upsert' | 'delete', item: FridgeItem, cfg: SupabaseConfig) => {
      if (!cfg.url || !cfg.key) return;
      const base = `${cfg.url.replace(/\/$/, '')}/rest/v1/fridge_items`;
      const headers: Record<string, string> = {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      };
      try {
        if (action === 'upsert') {
          await fetch(base, {
            method: 'POST',
            headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
            body: JSON.stringify(item),
          });
        } else if (action === 'delete') {
          await fetch(`${base}?id=eq.${encodeURIComponent(item.id)}`, {
            method: 'DELETE',
            headers,
          });
        }
      } catch {
        // Silent offline fallback
      }
    },
    [],
  );

  const loadFromSupabase = useCallback(async (cfg: SupabaseConfig) => {
    if (!cfg.url || !cfg.key) return;
    const base = `${cfg.url.replace(/\/$/, '')}/rest/v1/fridge_items?select=*`;
    try {
      const res = await fetch(base, {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
        },
      });
      if (res.ok) {
        const rows: unknown = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          setItems(rows as FridgeItem[]);
          safeWriteStorage(STORAGE_KEY, rows);
        }
      }
    } catch {
      // Keep local data
    }
  }, []);

  useEffect(() => {
    if (supabase.url && supabase.key) {
      void loadFromSupabase(supabase);
    }
    // Only on initial mount for saved cloud config
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistItems = useCallback(
    (nextItems: FridgeItem[], action?: 'upsert' | 'delete', changedItem?: FridgeItem) => {
      setItems(nextItems);
      safeWriteStorage(STORAGE_KEY, nextItems);
      if (action && changedItem) {
        void syncToSupabase(action, changedItem, supabase);
      }
    },
    [supabase, syncToSupabase],
  );

  // Navigation handlers
  const navigateHome = () => {
    setView('home');
    setSelectedMember(null);
  };

  const navigateMember = (memberId: MemberId) => {
    setView('member');
    setSelectedMember(memberId);
  };

  const navigateDadPanel = () => {
    setView('dad');
    setSelectedMember(null);
  };

  // Item actions
  const handleChangeQty = (id: string, delta: number) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const updated: FridgeItem = {
      ...target,
      qty: Math.max(1, Math.min(99, Number(target.qty) + delta)),
    };
    const next = items.map((i) => (i.id === id ? updated : i));
    persistItems(next, 'upsert', updated);
  };

  const handleToggleRequest = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const updated: FridgeItem = {
      ...target,
      requested: !target.requested,
    };
    const next = items.map((i) => (i.id === id ? updated : i));
    persistItems(next, 'upsert', updated);
    showToast(updated.requested ? 'درخواست خرید ثبت شد ❤️' : 'درخواست خرید لغو شد');
  };

  const handleTogglePurchased = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const isNowPurchased = target.status === 'pending';
    const updated: FridgeItem = {
      ...target,
      status: isNowPurchased ? 'purchased' : 'pending',
      purchasedAt: isNowPurchased ? formatPersianDate() : '',
    };
    const next = items.map((i) => (i.id === id ? updated : i));
    persistItems(next, 'upsert', updated);
    showToast(
      isNowPurchased ? 'محصول با موفقیت خریداری شد ✅' : 'محصول به لیست انتظار برگشت',
    );
  };

  // Modal handlers
  const openAddModal = () => {
    setEditingItemId(null);
    setProductModalOpen(true);
  };

  const openEditModal = (id: string) => {
    setEditingItemId(id);
    setProductModalOpen(true);
  };

  const handleProductSubmit = (values: ProductFormValues) => {
    if (values.id) {
      const target = items.find((i) => i.id === values.id);
      if (target) {
        const updated: FridgeItem = {
          ...target,
          name: values.name,
          category: values.category,
          qty: values.qty,
          notes: values.notes,
          image: values.image,
        };
        const next = items.map((i) => (i.id === updated.id ? updated : i));
        persistItems(next, 'upsert', updated);
        showToast('تغییرات محصول ذخیره شد ✨');
      }
    } else {
      const newItem: FridgeItem = {
        id: `item-${Date.now()}`,
        memberId: values.memberId,
        name: values.name,
        category: values.category,
        qty: values.qty,
        notes: values.notes,
        image: values.image,
        requested: true,
        status: 'pending',
        createdAt: formatPersianDate(),
        timestamp: Date.now(),
        purchasedAt: '',
      };
      persistItems([newItem, ...items], 'upsert', newItem);
      showToast('محصول با موفقیت به یخچال اضافه شد 🎉');
    }
    setProductModalOpen(false);
    setEditingItemId(null);
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteId) return;
    const removed = items.find((i) => i.id === pendingDeleteId);
    const next = items.filter((i) => i.id !== pendingDeleteId);
    persistItems(next, 'delete', removed);
    setPendingDeleteId(null);
    showToast('محصول از لیست حذف شد');
  };

  const handleSaveSupabaseConfig = (cfg: SupabaseConfig) => {
    setSupabase(cfg);
    safeWriteStorage(SB_CONFIG_KEY, cfg);
    setSyncModalOpen(false);
    if (cfg.url && cfg.key) {
      void loadFromSupabase(cfg);
      showToast('اتصال به Supabase ذخیره شد ☁️');
    } else {
      showToast('حالت ذخیره‌سازی محلی فعال است');
    }
  };

  // Derived data
  const totalCount = items.length;
  const pendingCount = useMemo(
    () => items.filter((i) => i.status === 'pending').length,
    [items],
  );
  const purchasedCount = useMemo(
    () => items.filter((i) => i.status === 'purchased').length,
    [items],
  );

  const homeItems = useMemo(() => {
    return [...items].sort((a, b) =>
      homeSort === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp,
    );
  }, [items, homeSort]);

  const activeMember = selectedMember ? MEMBERS[selectedMember] : null;
  const memberItemsAll = useMemo(() => {
    if (!selectedMember) return [];
    return items.filter((i) => i.memberId === selectedMember);
  }, [items, selectedMember]);

  const memberPendingCount = useMemo(
    () => memberItemsAll.filter((i) => i.status === 'pending').length,
    [memberItemsAll],
  );

  const memberItemsSorted = useMemo(() => {
    return [...memberItemsAll].sort((a, b) =>
      memberSort === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp,
    );
  }, [memberItemsAll, memberSort]);

  const dadFilteredItems = useMemo(() => {
    const q = dadSearch.trim().toLowerCase();
    return items
      .filter((i) => {
        if (dadMemberFilter !== 'all' && i.memberId !== dadMemberFilter) return false;
        if (dadCategoryFilter !== 'all' && i.category !== dadCategoryFilter) return false;
        if (dadStatusFilter !== 'all' && i.status !== dadStatusFilter) return false;
        if (
          q &&
          !i.name.toLowerCase().includes(q) &&
          !(i.notes || '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [items, dadSearch, dadMemberFilter, dadCategoryFilter, dadStatusFilter]);

  const editingItem = editingItemId
    ? items.find((i) => i.id === editingItemId) ?? null
    : null;
  const pendingDeleteItem = pendingDeleteId
    ? items.find((i) => i.id === pendingDeleteId) ?? null
    : null;
  const isCloudConnected = Boolean(supabase.url && supabase.key);

  return (
    <div className="min-h-screen sm:py-gutter-lg sm:px-gutter-md md:px-gutter-xl flex flex-col items-center">
      {/* Refrigerator Door Frame */}
      <div className="w-full max-w-6xl min-h-screen sm:min-h-0 bg-light-surface-container-lowest sm:border-2 sm:border-fridge-frost sm:rounded-xl sm:fridge-shadow overflow-hidden relative flex flex-col">
        {/* Subtle Fridge Handle Accent (Left edge in RTL) */}
        <div
          className="hidden lg:block absolute left-3 top-36 w-2 h-32 rounded-full bg-light-surface-variant border border-light-outline-variant opacity-80 pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Fridge Door Header */}
        <header className="bg-fridge-ice border-b border-fridge-frost px-gutter-md sm:px-gutter-lg py-gutter-md sm:py-gutter-lg">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
            <div className="flex items-start gap-gutter-sm sm:gap-gutter-md">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-light-surface-container-lowest border border-fridge-frost flex items-center justify-center shadow-sm shrink-0">
                <Refrigerator
                  className="w-5 h-5 sm:w-6 sm:h-6 text-light-primary"
                  aria-hidden="true"
                />
              </div>
              <div>
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                  یخچال خانواده ما 🧊
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs text-pretty">
                  هرچی لازم داری، اینجا یادداشت کن تا توی خرید بعدی فراموش نشه!
                </p>
              </div>
            </div>

            {/* Global Navigation & Sync Actions */}
            <nav
              className="flex flex-wrap items-center gap-gutter-sm"
              aria-label="ناوبری اصلی"
            >
              <button
                type="button"
                onClick={navigateHome}
                className={`inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md border transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  view === 'home'
                    ? 'bg-fridge-frost/60 text-light-primary border-light-primary/40'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-fridge-frost'
                }`}
              >
                <Home className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span className="font-label text-label-lg">درب یخچال</span>
              </button>

              <button
                type="button"
                onClick={navigateDadPanel}
                className="inline-flex items-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-all duration-state-change active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
              >
                <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-lg">پنل خرید پدر</span>
                <span className="px-gutter-sm py-0.5 rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm tabular-nums">
                  {toPersianDigits(pendingCount)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSyncModalOpen(true)}
                aria-label="تنظیمات همگام‌سازی آنلاین"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <Cloud className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span className="font-label text-label-sm">
                  {isCloudConnected ? 'همگام‌سازی ابری فعال' : 'ذخیره محلی'}
                </span>
              </button>
            </nav>
          </div>

          {/* 3 Family Member Magnet Cards Row */}
          <MemberCardsRow
            items={items}
            view={view}
            selectedMember={selectedMember}
            onSelectMember={navigateMember}
          />
        </header>

        {/* Main Fridge Board Content */}
        <main className="flex-1 p-gutter-md sm:p-gutter-lg bg-light-surface min-h-[540px]">
          {/* VIEW 1: HOME FRIDGE OVERVIEW */}
          {view === 'home' && (
            <section className="space-y-gutter-lg">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md bg-note-cream border border-light-outline-variant rounded-lg p-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <Sparkles className="w-5 h-5 text-warning shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      یادداشت‌های فعال روی یخچال
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      روی کارت هر عضو کلیک کنید تا وارد لیست اختصاصی او شوید، یا آخرین
                      درخواست‌ها را اینجا ببینید.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <label className="flex items-center gap-gutter-xs text-label-sm text-light-on-surface-variant">
                    <ArrowUpDown className="w-4 h-4" aria-hidden="true" />
                    <select
                      value={homeSort}
                      onChange={(e) => setHomeSort(e.target.value as SortOrder)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest py-gutter-xs px-gutter-sm text-label-sm font-label text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="newest">جدیدترین یادداشت‌ها</option>
                      <option value="oldest">قدیمی‌ترین یادداشت‌ها</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-all active:scale-95 font-label text-label-sm whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>افزودن یادداشت</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
                {homeItems.length > 0 ? (
                  homeItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      showOwnerBadge
                      onEdit={openEditModal}
                      onDelete={setPendingDeleteId}
                      onChangeQty={handleChangeQty}
                      onToggleRequest={handleToggleRequest}
                      onTogglePurchased={handleTogglePurchased}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-gutter-xl bg-note-cream rounded-lg border border-light-outline-variant text-light-on-surface-variant">
                    هنوز یادداشتی روی یخچال نیست!
                  </div>
                )}
              </div>
            </section>
          )}

          {/* VIEW 2: MEMBER DEDICATED SHOPPING LIST */}
          {view === 'member' && activeMember && (
            <section className="space-y-gutter-lg">
              <div
                className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md rounded-lg p-gutter-md border ${activeMember.bgClass} ${activeMember.borderClass}`}
              >
                <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
                  <button
                    type="button"
                    onClick={navigateHome}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm sm:px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-fridge-ice transition-colors duration-state-change whitespace-nowrap shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    <span className="font-label text-label-lg">بازگشت</span>
                  </button>
                  <Avatar member={activeMember} sizeClass="w-10 h-10 sm:w-12 sm:h-12" />
                  <div>
                    <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
                      لیست خرید {activeMember.name}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {toPersianDigits(memberItemsAll.length)} محصول ثبت‌شده •{' '}
                      {toPersianDigits(memberPendingCount)} محصول در انتظار خرید
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <select
                    value={memberSort}
                    onChange={(e) => setMemberSort(e.target.value as SortOrder)}
                    className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest py-gutter-sm px-gutter-md text-label-sm font-label text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="newest">مرتب‌سازی: جدیدترین</option>
                    <option value="oldest">مرتب‌سازی: قدیمی‌ترین</option>
                  </select>

                  <button
                    type="button"
                    onClick={openAddModal}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-all duration-state-change active:scale-95 whitespace-nowrap"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                    <span className="font-label text-label-lg">افزودن محصول جدید</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
                {memberItemsSorted.length > 0 ? (
                  memberItemsSorted.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      showOwnerBadge={false}
                      onEdit={openEditModal}
                      onDelete={setPendingDeleteId}
                      onChangeQty={handleChangeQty}
                      onToggleRequest={handleToggleRequest}
                      onTogglePurchased={handleTogglePurchased}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-gutter-xl bg-note-cream rounded-lg border border-light-outline-variant text-light-on-surface-variant">
                    لیست خرید {activeMember.shortName} فعلاً خالی است. اولین محصول را اضافه
                    کنید!
                  </div>
                )}
              </div>
            </section>
          )}

          {/* VIEW 3: DAD'S SHOPPING PANEL */}
          {view === 'dad' && (
            <section className="space-y-gutter-lg">
              {/* Header & Back */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
                  <button
                    type="button"
                    onClick={navigateHome}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-fridge-ice transition-colors duration-state-change whitespace-nowrap shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    <span className="font-label text-label-lg">بازگشت به صفحه اصلی</span>
                  </button>
                  <div>
                    <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface">
                      پنل خرید پدر 🛒
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      تمام درخواست‌های خرید غزل، کیارش و کیاشا در یک نگاه
                    </p>
                  </div>
                </div>
              </div>

              {/* Top Stats Row */}
              <div className="grid grid-cols-3 gap-gutter-xs sm:gap-gutter-md">
                <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-sm sm:p-gutter-md shadow-sm flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-right gap-gutter-xs">
                  <div>
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      <span className="hidden sm:inline">مجموع محصولات درخواستی</span>
                      <span className="sm:hidden">کل</span>
                    </p>
                    <p className="font-headline text-headline-md sm:text-headline-lg text-light-primary tabular-nums mt-gutter-xs">
                      {toPersianDigits(totalCount)}
                    </p>
                  </div>
                  <div className="hidden sm:flex w-11 h-11 rounded-full bg-fridge-ice items-center justify-center text-light-primary shrink-0">
                    <ClipboardList className="w-5 h-5" aria-hidden="true" />
                  </div>
                </article>

                <article className="bg-note-pending border border-light-secondary-container rounded-lg p-gutter-sm sm:p-gutter-md shadow-sm flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-right gap-gutter-xs">
                  <div>
                    <p className="font-label text-label-sm text-light-secondary">
                      <span className="hidden sm:inline">تعداد محصولات خریداری‌نشده</span>
                      <span className="sm:hidden">در انتظار</span>
                    </p>
                    <p className="font-headline text-headline-md sm:text-headline-lg text-light-secondary tabular-nums mt-gutter-xs">
                      {toPersianDigits(pendingCount)}
                    </p>
                  </div>
                  <div className="hidden sm:flex w-11 h-11 rounded-full bg-light-surface-container-lowest items-center justify-center text-light-secondary shrink-0">
                    <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  </div>
                </article>

                <article className="bg-note-purchased border border-light-tertiary-container rounded-lg p-gutter-sm sm:p-gutter-md shadow-sm flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-right gap-gutter-xs">
                  <div>
                    <p className="font-label text-label-sm text-light-on-tertiary-container">
                      <span className="hidden sm:inline">تعداد محصولات خریداری‌شده</span>
                      <span className="sm:hidden">خریداری</span>
                    </p>
                    <p className="font-headline text-headline-md sm:text-headline-lg text-light-on-tertiary-container tabular-nums mt-gutter-xs">
                      {toPersianDigits(purchasedCount)}
                    </p>
                  </div>
                  <div className="hidden sm:flex w-11 h-11 rounded-full bg-light-surface-container-lowest items-center justify-center text-success shrink-0">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                </article>
              </div>

              {/* Search & Filter Bar */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    جست‌وجوی نام محصول
                  </span>
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="absolute right-3 text-light-on-surface-variant pointer-events-none"
                    >
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="search"
                      value={dadSearch}
                      onChange={(e) => setDadSearch(e.target.value)}
                      placeholder="مثلاً: شیر، توت‌فرنگی..."
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low pr-10 pl-gutter-md py-gutter-sm text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    فیلتر بر اساس شخص
                  </span>
                  <select
                    value={dadMemberFilter}
                    onChange={(e) =>
                      setDadMemberFilter(e.target.value as 'all' | MemberId)
                    }
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low py-gutter-sm px-gutter-md text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  >
                    <option value="all">همه اعضای خانواده</option>
                    {MEMBER_LIST.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    فیلتر دسته‌بندی
                  </span>
                  <select
                    value={dadCategoryFilter}
                    onChange={(e) => setDadCategoryFilter(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low py-gutter-sm px-gutter-md text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  >
                    <option value="all">همه دسته‌بندی‌ها</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface">
                    وضعیت و ترتیب
                  </span>
                  <select
                    value={dadStatusFilter}
                    onChange={(e) => setDadStatusFilter(e.target.value as StatusFilter)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low py-gutter-sm px-gutter-md text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  >
                    <option value="all">همه وضعیت‌ها</option>
                    <option value="pending">فقط در انتظار خرید 🛒</option>
                    <option value="purchased">فقط خریداری‌شده ✅</option>
                  </select>
                </label>
              </div>

              {/* Dad's Filtered Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
                {dadFilteredItems.length > 0 ? (
                  dadFilteredItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      showOwnerBadge
                      onEdit={openEditModal}
                      onDelete={setPendingDeleteId}
                      onChangeQty={handleChangeQty}
                      onToggleRequest={handleToggleRequest}
                      onTogglePurchased={handleTogglePurchased}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-gutter-xl bg-note-cream rounded-lg border border-light-outline-variant text-light-on-surface-variant">
                    محصولی با این فیلترها پیدا نشد.
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* MODALS */}
      <ProductModal
        open={productModalOpen}
        editingItem={editingItem}
        defaultMemberId={selectedMember ?? 'ghazal'}
        showMemberPicker={!selectedMember}
        onClose={() => {
          setProductModalOpen(false);
          setEditingItemId(null);
        }}
        onSubmit={handleProductSubmit}
      />

      <DeleteModal
        open={pendingDeleteId !== null}
        itemName={pendingDeleteItem?.name}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />

      <SyncModal
        open={syncModalOpen}
        config={supabase}
        onClose={() => setSyncModalOpen(false)}
        onSave={handleSaveSupabaseConfig}
      />

      {/* TOAST */}
      <Toast message={toastMessage} />
    </div>
  );
}
