import { useEffect, useMemo, useState } from 'react';
import {
  Bus,
  Building2,
  Check,
  ChevronDown,
  Clock,
  Home,
  IndianRupee,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ReceiptText,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  UtensilsCrossed,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  BUS_STOPS,
  CATEGORIES,
  COMPANIES,
  MENU,
  TIME_SLOTS,
  inr,
  type Category,
  type MenuItem,
} from './data/menu';

type Mode = 'company' | 'bus';

interface Order {
  id: string;
  mode: Mode;
  place: string;
  slot: string;
  items: { item: MenuItem; qty: number }[];
  total: number;
  name: string;
  phone: string;
  payment: string;
  placedAt: string;
}

const STORAGE_KEY = 'quickbite-orders-v1';

function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Order[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [mode, setMode] = useState<Mode>('company');
  const [place, setPlace] = useState(COMPANIES[0]);
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [category, setCategory] = useState<Category>('All');
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [orders, setOrders] = useState<Order[]>(loadOrders);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [view, setView] = useState<'home' | 'orders'>('home');
  const [toast, setToast] = useState('');

  // checkout form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState<'UPI' | 'Cash on delivery' | 'Company credit'>('UPI');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      /* storage unavailable */
    }
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const placeOptions = mode === 'company' ? COMPANIES : BUS_STOPS;
  const otherPlaceLabel = mode === 'company' ? 'Company / factory' : 'Bus stop';

  const switchMode = (m: Mode) => {
    setMode(m);
    setPlace(m === 'company' ? COMPANIES[0] : BUS_STOPS[0]);
    setError('');
  };

  const filtered = useMemo(() => {
    return MENU.filter((item) => {
      if (mode === 'company' ? !item.servesCompany : !item.servesBus) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (vegOnly && !item.veg) return false;
      if (query) {
        const q = query.toLowerCase();
        if (!`${item.name} ${item.desc} ${item.category}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [mode, category, vegOnly, query]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ item: MENU.find((m) => m.id === id)!, qty }))
        .filter((x) => x.item && x.qty > 0),
    [cart],
  );

  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);
  const subtotal = cartItems.reduce((s, x) => s + x.item.price * x.qty, 0);
  const mrpTotal = cartItems.reduce((s, x) => s + (x.item.mrp ?? x.item.price) * x.qty, 0);
  const deliveryFee = subtotal === 0 ? 0 : mode === 'company' ? (subtotal >= 299 ? 0 : 25) : 20;
  const discount = promoApplied ? Math.round(subtotal * 0.5) : 0;
  const gst = Math.round((subtotal - discount) * 0.05);
  const total = Math.max(0, subtotal - discount + deliveryFee + gst);
  const savings = mrpTotal - subtotal + discount;

  const setQty = (item: MenuItem, qty: number) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[item.id];
      else next[item.id] = qty;
      return next;
    });
    if (qty > (cart[item.id] ?? 0)) setToast(`${item.name} added to cart`);
  };

  const applyPromo = () => {
    if (promo.trim().toUpperCase() === 'QUICK50') {
      setPromoApplied(true);
      setToast('QUICK50 applied — 50% off!');
      setError('');
    } else {
      setPromoApplied(false);
      setError('Invalid code. Try QUICK50 for 50% off.');
    }
  };

  const placeOrder = () => {
    if (cartItems.length === 0) return setError('Your cart is empty.');
    if (name.trim().length < 2) return setError('Please enter your name.');
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, '')))
      return setError('Enter a valid 10-digit mobile number (starting with 6–9).');
    setError('');
    const order: Order = {
      id: 'QB' + Date.now().toString().slice(-6),
      mode,
      place,
      slot,
      items: cartItems,
      total,
      name: name.trim(),
      phone: phone.trim(),
      payment,
      placedAt: new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
      }),
    };
    setOrders((prev) => [order, ...prev]);
    setPlaced(order);
    setCart({});
    setPromo('');
    setPromoApplied(false);
    setCartOpen(false);
  };

  const eta = mode === 'company' ? '20–25 min to your office gate' : 'Delivered at your bus stop';

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-200">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid place-items-center w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/30">
              <UtensilsCrossed className="w-5 h-5" />
            </span>
            <div className="leading-tight">
              <p className="font-display font-black text-xl tracking-tight">
                Quick<span className="text-orange-600">Bite</span>
              </p>
              <p className="text-[11px] font-semibold text-stone-500 -mt-0.5">
                Workplace & Bus Food Delivery
              </p>
            </div>
          </div>

          <button
            onClick={() => document.getElementById('place-picker')?.scrollIntoView({ behavior: 'smooth' })}
            className="hidden sm:flex ml-4 items-center gap-1.5 text-left rounded-full bg-stone-100 hover:bg-stone-200 px-3 py-1.5 transition"
          >
            <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
            <span className="max-w-[220px] truncate text-xs font-bold">{place}</span>
            <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
          </button>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Kitchen open · till 9 PM
            </span>
            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-stone-900 text-white px-4 py-2.5 text-sm font-bold shadow-lg hover:bg-stone-800 active:scale-95 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-orange-600 text-[11px] font-black ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {view === 'orders' ? (
        <OrdersView
          orders={orders}
          onBack={() => setView('home')}
          onTrack={(o) => setPlaced(o)}
        />
      ) : (
        <main className="mx-auto max-w-6xl px-4">
          {/* ---------- Hero ---------- */}
          <section id="place-picker" className="mt-4 rounded-[28px] overflow-hidden bg-gradient-to-br from-orange-600 via-amber-500 to-amber-400 text-white shadow-xl shadow-orange-500/20">
            <div className="p-5 sm:p-8">
              <p className="inline-flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" /> HYDERABAD · FOR FACTORY & CORPORATE TEAMS
              </p>
              <h1 className="font-display font-black text-3xl sm:text-5xl leading-[1.05] mt-3 max-w-xl">
                Hot food at your desk — or at your bus stop.
              </h1>
              <p className="mt-2 text-white/85 font-medium max-w-lg text-sm sm:text-base">
                Order in 30 seconds. We deliver to your company gate or hand it over at your bus
                stop, right on time for your break.
              </p>

              {/* Mode toggle */}
              <div className="mt-5 grid sm:grid-cols-2 gap-3 max-w-2xl">
                <button
                  onClick={() => switchMode('company')}
                  className={`text-left rounded-2xl p-4 transition active:scale-[0.98] ${
                    mode === 'company'
                      ? 'bg-white text-stone-900 shadow-xl'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <span className="flex items-center gap-2 font-extrabold">
                    <Building2 className="w-5 h-5 text-orange-600" /> Company Delivery
                    {mode === 'company' && <Check className="w-4 h-4 ml-auto text-orange-600" />}
                  </span>
                  <span className={`block text-xs mt-1 font-medium ${mode === 'company' ? 'text-stone-500' : 'text-white/80'}`}>
                    Delivered to reception / canteen counter · Free above ₹299
                  </span>
                </button>
                <button
                  onClick={() => switchMode('bus')}
                  className={`text-left rounded-2xl p-4 transition active:scale-[0.98] ${
                    mode === 'bus'
                      ? 'bg-white text-stone-900 shadow-xl'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <span className="flex items-center gap-2 font-extrabold">
                    <Bus className="w-5 h-5 text-orange-600" /> Bus Delivery
                    {mode === 'bus' && <Check className="w-4 h-4 ml-auto text-orange-600" />}
                  </span>
                  <span className={`block text-xs mt-1 font-medium ${mode === 'bus' ? 'text-stone-500' : 'text-white/80'}`}>
                    Ready when your bus arrives · Packaged for travel, flat ₹20
                  </span>
                </button>
              </div>

              {/* Place + slot pickers */}
              <div className="mt-3 grid sm:grid-cols-2 gap-3 max-w-2xl">
                <label className="block">
                  <span className="text-[11px] font-extrabold tracking-wide text-white/90">
                    {mode === 'company' ? 'YOUR COMPANY / FACTORY' : 'YOUR BUS STOP'}
                  </span>
                  <select
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className="mt-1 w-full rounded-2xl bg-white text-stone-900 font-bold text-sm px-4 py-3 outline-none ring-orange-300 focus:ring-4"
                  >
                    {placeOptions.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] font-extrabold tracking-wide text-white/90">DELIVERY TIME</span>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    className="mt-1 w-full rounded-2xl bg-white text-stone-900 font-bold text-sm px-4 py-3 outline-none ring-orange-300 focus:ring-4"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* ticker */}
            <div className="bg-stone-900/25 py-2 overflow-hidden">
              <div className="flex whitespace-nowrap animate-ticker gap-0 w-max">
                {[0, 1].map((dup) => (
                  <span key={dup} className="text-xs font-bold flex">
                    {[
                      'Use code QUICK50 — 50% OFF your first orders',
                      'Free company delivery above ₹299',
                      'Breakfast from 7:30 AM near your bus stop',
                      'Bulk team orders: call 90000 12345',
                    ].map((t) => (
                      <span key={t} className="mx-6 inline-flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-yellow-300" /> {t}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ---------- Search + filters ---------- */}
          <section className="mt-5">
            <div className="flex gap-2">
              <label className="flex-1 flex items-center gap-2 bg-white rounded-2xl border border-stone-200 px-4 py-3 shadow-sm focus-within:ring-4 focus-within:ring-orange-200">
                <Search className="w-5 h-5 text-stone-400 shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={mode === 'company' ? 'Search biryani, thali, dosa…' : 'Search rolls, samosa, juice — easy to carry…'}
                  className="w-full bg-transparent outline-none font-semibold text-sm placeholder:text-stone-400"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="text-stone-400 hover:text-stone-700">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </label>
              <button
                onClick={() => setVegOnly(!vegOnly)}
                className={`shrink-0 rounded-2xl px-4 font-extrabold text-sm border transition active:scale-95 ${
                  vegOnly
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/25'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
                aria-pressed={vegOnly}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className={`w-3 h-3 rounded-[4px] border-2 grid place-items-center text-[9px] leading-none ${vegOnly ? 'border-white text-white' : 'border-emerald-600 text-emerald-600'}`}>●</span>
                  Veg only
                </span>
              </button>
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition active:scale-95 ${
                    category === c
                      ? 'bg-stone-900 text-white shadow-lg'
                      : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </section>

          {/* ---------- Menu ---------- */}
          <section className="mt-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display font-black text-2xl">
                  {mode === 'company' ? 'Today\'s Menu' : 'Travel-Friendly Menu'}
                </h2>
                <p className="text-sm text-stone-500 font-medium">
                  {filtered.length} items · {mode === 'company' ? `to ${place}` : `handing over at ${place}`}
                </p>
              </div>
              <p className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-stone-500">
                <Clock className="w-4 h-4 text-orange-600" /> {eta}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="mt-6 bg-white rounded-3xl border border-dashed border-stone-300 p-10 text-center">
                <p className="font-display font-black text-xl">Nothing matched that search</p>
                <p className="text-stone-500 font-medium text-sm mt-1">
                  Try another word, or clear the filters to see the full menu.
                </p>
                <button
                  onClick={() => { setQuery(''); setCategory('All'); setVegOnly(false); }}
                  className="mt-4 rounded-full bg-orange-600 text-white font-extrabold text-sm px-5 py-2.5 shadow-lg shadow-orange-600/25 active:scale-95 transition"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    qty={cart[item.id] ?? 0}
                    onChange={(q) => setQty(item, q)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* ---------- How it works ---------- */}
          <section className="mt-10 grid sm:grid-cols-3 gap-3">
            {[
              {
                icon: mode === 'company' ? Building2 : Bus,
                title: mode === 'company' ? '1 · Pick your company' : '1 · Pick your bus stop',
                text: mode === 'company'
                  ? 'Choose your workplace above so we know exactly where to bring the food.'
                  : 'Choose your stop above — we time the handover with your bus arrival.',
              },
              {
                icon: UtensilsCrossed,
                title: '2 · Order in seconds',
                text: 'Add thalis, biryani, rolls or snacks, apply QUICK50 and check out with UPI or cash.',
              },
              {
                icon: PackageCheck,
                title: mode === 'company' ? '3 · Delivered to your office' : '3 · Grab it & go',
                text: mode === 'company'
                  ? 'Hot delivery to your reception or canteen counter in 20–25 minutes.'
                  : 'Sealed, travel-proof packs waiting for you at your stop. Zero waiting.',
              },
            ].map((s) => (
              <div key={s.title} className="bg-white rounded-3xl border border-stone-200 p-5 shadow-sm">
                <span className="grid place-items-center w-11 h-11 rounded-2xl bg-orange-50 text-orange-600">
                  <s.icon className="w-5 h-5" />
                </span>
                <h3 className="font-extrabold mt-3">{s.title}</h3>
                <p className="text-sm text-stone-500 font-medium mt-1 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </section>

          <footer className="mt-10 text-center text-xs text-stone-400 font-medium pb-4">
            Quick Bite · Hyderabad · Company & Bus food delivery · Demo app — orders are saved on
            this device. Made for factory & corporate teams.
          </footer>
        </main>
      )}

      {/* ---------- Mobile bottom nav ---------- */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-stone-200">
        <div className="grid grid-cols-3 h-16">
          <button
            onClick={() => setView('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${view === 'home' ? 'text-orange-600' : 'text-stone-500'}`}
          >
            <Home className="w-5 h-5" /> Home
          </button>
          <button
            onClick={() => { setView('home'); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' })); }}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold text-stone-500"
          >
            <UtensilsCrossed className="w-5 h-5" /> Menu
          </button>
          <button
            onClick={() => setView('orders')}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${view === 'orders' ? 'text-orange-600' : 'text-stone-500'}`}
          >
            <ReceiptText className="w-5 h-5" /> My Orders
            {orders.length > 0 && (
              <span className="absolute top-2 right-[calc(50%-22px)] grid place-items-center min-w-4 h-4 px-1 rounded-full bg-orange-600 text-white text-[9px] font-black">
                {orders.length}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* floating cart bar (mobile) */}
      {cartCount > 0 && !cartOpen && (
        <button
          onClick={() => setCartOpen(true)}
          className="md:hidden fixed bottom-20 inset-x-4 z-40 rounded-2xl bg-stone-900 text-white shadow-2xl px-5 py-3.5 flex items-center justify-between active:scale-[0.98] transition"
        >
          <span className="font-extrabold text-sm">
            {cartCount} item{cartCount > 1 ? 's' : ''} · {inr(subtotal)}
          </span>
          <span className="font-extrabold text-sm text-amber-400">View cart →</span>
        </button>
      )}

      {/* ---------- Cart drawer ---------- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px]" onClick={() => setCartOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-full sm:max-w-md bg-white shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center gap-3 px-5 h-16 border-b border-stone-200 shrink-0">
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              <div className="leading-tight">
                <p className="font-display font-black text-lg">Your Cart</p>
                <p className="text-[11px] font-bold text-stone-500">
                  {mode === 'company' ? 'Company delivery' : 'Bus delivery'} · {place}
                </p>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="ml-auto grid place-items-center w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cartItems.length === 0 ? (
                <div className="text-center py-16">
                  <span className="mx-auto grid place-items-center w-16 h-16 rounded-full bg-orange-50 text-orange-600">
                    <ShoppingBag className="w-7 h-7" />
                  </span>
                  <p className="font-display font-black text-xl mt-4">Your cart is empty</p>
                  <p className="text-sm text-stone-500 font-medium mt-1">
                    Add a thali, biryani or samosa to get started.
                  </p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-full bg-orange-600 text-white font-extrabold text-sm px-5 py-2.5 shadow-lg shadow-orange-600/25 active:scale-95 transition"
                  >
                    Browse menu
                  </button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cartItems.map(({ item, qty }) => (
                      <li key={item.id} className="flex gap-3 bg-stone-50 rounded-2xl p-3 border border-stone-100">
                        <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover bg-stone-200" loading="lazy" />
                        <div className="flex-1 min-w-0">
                          <p className="font-extrabold text-sm truncate">{item.name}</p>
                          <p className="text-xs font-bold text-stone-500">
                            {inr(item.price)} × {qty} = <span className="text-stone-900">{inr(item.price * qty)}</span>
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <QtyStepper qty={qty} onChange={(q) => setQty(item, q)} small />
                            <button
                              onClick={() => setQty(item, 0)}
                              className="text-stone-400 hover:text-red-600"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo */}
                  <div className="mt-4">
                    <label className="text-xs font-extrabold text-stone-500 tracking-wide">
                      PROMO CODE <span className="text-orange-600">(try QUICK50)</span>
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        value={promo}
                        onChange={(e) => setPromo(e.target.value)}
                        placeholder="Enter code"
                        className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-bold text-sm outline-none focus:ring-4 focus:ring-orange-200 uppercase"
                      />
                      <button
                        onClick={applyPromo}
                        className="rounded-xl bg-stone-900 text-white font-extrabold text-sm px-4 active:scale-95 transition"
                      >
                        Apply
                      </button>
                    </div>
                    {promoApplied && (
                      <p className="mt-1.5 text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> QUICK50 applied — 50% off your food bill!
                      </p>
                    )}
                  </div>

                  {/* Bill */}
                  <div className="mt-4 bg-stone-50 border border-stone-200 rounded-2xl p-4 text-sm font-semibold space-y-1.5">
                    <Row label="Subtotal" value={inr(subtotal)} />
                    {discount > 0 && <Row label="Promo discount (QUICK50)" value={`− ${inr(discount)}`} accent />}
                    <Row
                      label={mode === 'company' ? 'Delivery (free above ₹299)' : 'Bus-stop delivery'}
                      value={deliveryFee === 0 ? 'FREE' : inr(deliveryFee)}
                    />
                    <Row label="GST (5%)" value={inr(gst)} />
                    <div className="border-t border-dashed border-stone-300 pt-2 mt-2 flex justify-between font-black text-base">
                      <span>To pay</span>
                      <span className="inline-flex items-center">
                        <IndianRupee className="w-4 h-4" />
                        {total.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {savings > 0 && (
                      <p className="text-emerald-600 font-extrabold text-xs pt-1">You save {inr(savings)} on this order</p>
                    )}
                    <p className="text-[11px] text-stone-400 font-medium">
                      {otherPlaceLabel}: {place} · {slot}
                    </p>
                  </div>

                  {/* Checkout form */}
                  <div className="mt-5 space-y-3">
                    <h3 className="font-display font-black text-lg">Delivery details</h3>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name *"
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-3 font-semibold text-sm outline-none focus:ring-4 focus:ring-orange-200"
                    />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
                      placeholder="Mobile number (10 digits) *"
                      inputMode="tel"
                      maxLength={11}
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-3 font-semibold text-sm outline-none focus:ring-4 focus:ring-orange-200"
                    />
                    <div>
                      <p className="text-xs font-extrabold text-stone-500 tracking-wide mb-1.5">PAYMENT</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(['UPI', 'Cash on delivery', 'Company credit'] as const).map((p) => (
                          <button
                            key={p}
                            onClick={() => setPayment(p)}
                            className={`rounded-xl border px-2 py-2.5 text-xs font-extrabold transition active:scale-95 ${
                              payment === p
                                ? 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-600/25'
                                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                    {error && (
                      <p className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold px-3.5 py-2.5">
                        {error}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="shrink-0 border-t border-stone-200 p-4 bg-white">
                <button
                  onClick={placeOrder}
                  className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black text-base py-3.5 shadow-xl shadow-orange-600/25 active:scale-[0.98] transition inline-flex items-center justify-center gap-2"
                >
                  <Wallet className="w-5 h-5" />
                  Place order · {inr(total)}
                </button>
                <p className="text-center text-[11px] font-semibold text-stone-400 mt-2">
                  {mode === 'company' ? `Arriving in 20–25 min at ${place}` : `Ready at ${place} for your bus`}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ---------- Order success / tracking ---------- */}
      {placed && (
        <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-[2px]" onClick={() => setPlaced(null)} />
          <div className="relative w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl p-6 max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setPlaced(null)}
              className="absolute right-4 top-4 grid place-items-center w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="mx-auto grid place-items-center w-16 h-16 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40">
              <Check className="w-8 h-8" />
            </span>
            <h3 className="font-display font-black text-2xl text-center mt-3">Order placed!</h3>
            <p className="text-center text-sm font-semibold text-stone-500">
              Order <span className="text-stone-900 font-black">#{placed.id}</span> · {placed.placedAt}
            </p>

            <div className="mt-4 bg-orange-50 border border-orange-200 rounded-2xl p-4 text-sm font-semibold space-y-1">
              <p className="flex gap-2">
                {placed.mode === 'company' ? <Building2 className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" /> : <Bus className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />}
                <span>
                  {placed.mode === 'company' ? 'Delivering to' : 'Handing over at'}: <b>{placed.place}</b>
                </span>
              </p>
              <p className="flex gap-2">
                <Clock className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>Time slot: <b>{placed.slot}</b></span>
              </p>
              <p className="flex gap-2">
                <Wallet className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                <span>{placed.payment} · <b>{inr(placed.total)}</b> to pay</span>
              </p>
            </div>

            <TrackingSteps mode={placed.mode} />

            <ul className="mt-4 space-y-1.5 text-sm font-semibold">
              {placed.items.map(({ item, qty }) => (
                <li key={item.id} className="flex justify-between">
                  <span>{item.name} <span className="text-stone-400">× {qty}</span></span>
                  <span>{inr(item.price * qty)}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => setPlaced(null)}
              className="mt-5 w-full rounded-2xl bg-stone-900 text-white font-black py-3.5 active:scale-[0.98] transition"
            >
              Done — back to menu
            </button>
            <p className="text-center text-[11px] font-semibold text-stone-400 mt-2">
              We\'ll SMS updates to {placed.phone}. This is a demo — no real payment is taken.
            </p>
          </div>
        </div>
      )}

      {/* toast */}
      {toast && (
        <div className="fixed bottom-36 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-stone-900 text-white text-sm font-bold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" /> {toast}
        </div>
      )}
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-stone-500">{label}</span>
      <span className={accent ? 'text-emerald-600 font-extrabold' : 'font-bold'}>{value}</span>
    </div>
  );
}

function QtyStepper({
  qty,
  onChange,
  small,
}: {
  qty: number;
  onChange: (q: number) => void;
  small?: boolean;
}) {
  const btn = small ? 'w-7 h-7' : 'w-9 h-9';
  return (
    <div className="inline-flex items-center gap-1 bg-white border border-stone-200 rounded-full p-1 shadow-sm">
      <button
        onClick={() => onChange(qty - 1)}
        className={`grid place-items-center ${btn} rounded-full bg-stone-100 hover:bg-stone-200 active:scale-90 transition`}
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="w-6 text-center font-black text-sm">{qty}</span>
      <button
        onClick={() => onChange(qty + 1)}
        className={`grid place-items-center ${btn} rounded-full bg-orange-600 text-white hover:bg-orange-500 active:scale-90 transition`}
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

function MenuCard({
  item,
  qty,
  onChange,
}: {
  item: MenuItem;
  qty: number;
  onChange: (q: number) => void;
}) {
  const off = item.mrp ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
  return (
    <article className="bg-white rounded-[24px] border border-stone-200 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition group">
      <div className="relative h-44 bg-stone-200 overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800&auto=format&fit=crop';
          }}
        />
        <span
          className={`absolute top-3 left-3 w-5 h-5 rounded-[5px] bg-white shadow grid place-items-center border-2 ${
            item.veg ? 'border-emerald-600' : 'border-red-600'
          }`}
          title={item.veg ? 'Veg' : 'Non-veg'}
        >
          <span className={`w-2 h-2 rounded-full ${item.veg ? 'bg-emerald-600' : 'bg-red-600'}`} />
        </span>
        {item.tag && (
          <span className="absolute top-3 right-3 rounded-full bg-stone-900/85 text-white text-[11px] font-extrabold px-2.5 py-1">
            {item.tag}
          </span>
        )}
        {off > 0 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-emerald-600 text-white text-[11px] font-black px-2.5 py-1 shadow">
            {off}% OFF
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-extrabold leading-snug">{item.name}</h3>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white text-xs font-black px-1.5 py-0.5">
            {item.rating.toFixed(1)} <Star className="w-3 h-3 fill-white" />
          </span>
        </div>
        <p className="text-[13px] text-stone-500 font-medium leading-relaxed mt-1 line-clamp-2 min-h-[42px]">
          {item.desc}
        </p>
        <p className="text-[11px] font-bold text-stone-400 mt-1">
          {item.reviews.toLocaleString('en-IN')} ratings · {item.time} · {item.kcal} kcal
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div className="leading-tight">
            <span className="font-black text-lg">{inr(item.price)}</span>
            {item.mrp && (
              <span className="ml-1.5 text-sm font-semibold text-stone-400 line-through">{inr(item.mrp)}</span>
            )}
          </div>
          {qty === 0 ? (
            <button
              onClick={() => onChange(1)}
              className="rounded-full bg-orange-600 text-white font-black text-sm px-5 py-2.5 shadow-lg shadow-orange-600/25 hover:bg-orange-500 active:scale-95 transition"
            >
              ADD +
            </button>
          ) : (
            <QtyStepper qty={qty} onChange={onChange} />
          )}
        </div>
      </div>
    </article>
  );
}

function TrackingSteps({ mode }: { mode: Mode }) {
  const steps =
    mode === 'company'
      ? ['Order confirmed', 'Preparing in kitchen', 'Out for delivery', 'Delivered to your office']
      : ['Order confirmed', 'Packing your food', 'Ready at bus stop', 'Handed over to you'];
  return (
    <div className="mt-5">
      <div className="flex items-center">
        {steps.map((_, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <span
              className={`grid place-items-center w-8 h-8 rounded-full shrink-0 text-xs font-black ${
                i === 0
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                  : 'bg-stone-100 text-stone-400 border border-stone-200'
              }`}
            >
              {i === 0 ? <Check className="w-4 h-4" /> : i + 1}
            </span>
            {i < steps.length - 1 && (
              <span className={`flex-1 h-1 mx-1 rounded-full ${i === 0 ? 'bg-orange-500' : 'bg-stone-200'}`} />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-1.5">
        {steps.map((s, i) => (
          <p key={s} className={`text-[10px] font-extrabold text-center w-16 ${i === 0 ? 'text-orange-700' : 'text-stone-400'}`}>
            {s}
          </p>
        ))}
      </div>
    </div>
  );
}

function OrdersView({
  orders,
  onBack,
  onTrack,
}: {
  orders: Order[];
  onBack: () => void;
  onTrack: (o: Order) => void;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 mt-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="grid place-items-center w-10 h-10 rounded-full bg-white border border-stone-200 shadow-sm font-black active:scale-95 transition"
          aria-label="Back to home"
        >
          ←
        </button>
        <div>
          <h1 className="font-display font-black text-2xl">My Orders</h1>
          <p className="text-sm text-stone-500 font-medium">{orders.length} order{orders.length !== 1 ? 's' : ''} on this device</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6 bg-white rounded-3xl border border-dashed border-stone-300 p-10 text-center">
          <span className="mx-auto grid place-items-center w-16 h-16 rounded-full bg-orange-50 text-orange-600">
            <ReceiptText className="w-7 h-7" />
          </span>
          <p className="font-display font-black text-xl mt-4">No orders yet</p>
          <p className="text-sm text-stone-500 font-medium mt-1">
            Your company and bus-stop orders will appear here.
          </p>
          <button
            onClick={onBack}
            className="mt-5 rounded-full bg-orange-600 text-white font-extrabold text-sm px-5 py-2.5 shadow-lg shadow-orange-600/25 active:scale-95 transition"
          >
            Order something tasty
          </button>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="bg-white rounded-3xl border border-stone-200 shadow-sm p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black">
                    #{o.id}
                    <span className={`ml-2 rounded-full text-[11px] font-extrabold px-2 py-0.5 ${o.mode === 'company' ? 'bg-orange-50 text-orange-700' : 'bg-sky-50 text-sky-700'}`}>
                      {o.mode === 'company' ? '🏢 Company' : '🚌 Bus stop'}
                    </span>
                  </p>
                  <p className="text-xs font-semibold text-stone-500 mt-0.5">
                    {o.placedAt} · {o.place} · {o.slot}
                  </p>
                </div>
                <span className="font-black">{inr(o.total)}</span>
              </div>
              <p className="text-sm font-medium text-stone-600 mt-2">
                {o.items.map((x) => `${x.item.name} × ${x.qty}`).join(', ')}
              </p>
              <button
                onClick={() => onTrack(o)}
                className="mt-3 rounded-full bg-stone-900 text-white text-sm font-extrabold px-4 py-2 active:scale-95 transition"
              >
                Track order
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
