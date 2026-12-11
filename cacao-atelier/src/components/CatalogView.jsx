import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Filter,
  Gift,
  Leaf,
  Minus,
  Plus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Wine,
} from 'lucide-react';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

const TYPES = ['All', 'Dark', 'Milk', 'White', 'Ruby'];
const FORMATS = [
  { id: 'All', label: 'All Formats' },
  { id: 'truffles', label: 'Truffles' },
  { id: 'bonbons', label: 'Bonbons' },
  { id: 'bars', label: 'Artisan Bars' },
  { id: 'spreads', label: 'Spreads' },
];
const COCOA_RANGES = [
  { id: 'All', label: 'Any Cocoa %' },
  { id: '34-54', label: '34% – 54% (White & Ruby)' },
  { id: '55-69', label: '55% – 69% (Balanced)' },
  { id: '70-79', label: '70% – 79% (Bold Dark)' },
  { id: '80-90', label: '80% – 90% (Intense Reserve)' },
];
const PRICE_RANGES = [
  { id: 'All', label: 'Any Price' },
  { id: 'under-200', label: 'Under ₹200 (Single Pieces)' },
  { id: '200-500', label: '₹200 – ₹500 (Bars)' },
  { id: '500-plus', label: '₹500+ (Spreads & Jars)' },
];
const OCCASIONS = ['All', 'Diwali', 'Birthday', 'Anniversary', 'Corporate', 'Self-Care'];
const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured curation' },
  { id: 'price-low', label: 'Price: Low to High' },
  { id: 'price-high', label: 'Price: High to Low' },
  { id: 'cocoa-high', label: 'Cacao: Intense to Mild' },
  { id: 'cocoa-low', label: 'Cacao: Mild to Intense' },
  { id: 'name-az', label: 'Name: A to Z' },
];

export default function CatalogView() {
  const {
    state,
    setActiveTab,
    setSelectedProductId,
    addProductToCart,
    dietarySafeMode,
    setDietarySafeMode,
    activeDietary,
    hasActiveDietaryRestrictions,
    isProductSafeForUser,
    updateDietaryPreferences,
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedFormat, setSelectedFormat] = useState('All');
  const [selectedCocoa, setSelectedCocoa] = useState('All');
  const [selectedOrigin, setSelectedOrigin] = useState('All');
  const [selectedPrice, setSelectedPrice] = useState('All');
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [qtyById, setQtyById] = useState({});

  const origins = useMemo(() => {
    const unique = Array.from(new Set(state.products.map((p) => p.origin)));
    return ['All', ...unique];
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = state.products.filter((p) => {
      if (hasActiveDietaryRestrictions && dietarySafeMode && !isProductSafeForUser(p)) {
        return false;
      }
      if (selectedType !== 'All' && p.type !== selectedType) return false;
      if (selectedFormat !== 'All' && p.format !== selectedFormat) return false;
      if (selectedOrigin !== 'All' && p.origin !== selectedOrigin) return false;
      if (selectedOccasion !== 'All' && !p.occasions.includes(selectedOccasion)) return false;

      if (selectedCocoa !== 'All') {
        const [min, max] = selectedCocoa.split('-').map(Number);
        if (p.cocoaPercent < min || p.cocoaPercent > max) return false;
      }

      if (selectedPrice === 'under-200' && p.price >= 200) return false;
      if (selectedPrice === '200-500' && (p.price < 200 || p.price > 500)) return false;
      if (selectedPrice === '500-plus' && p.price <= 500) return false;

      if (q) {
        const haystack = [
          p.name,
          p.subtitle,
          p.origin,
          p.type,
          p.format,
          p.tastingNotes,
          ...p.ingredients,
          ...p.occasions,
          ...p.flavorProfiles,
          ...p.pairings,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-low':
        return [...filtered].sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
      case 'price-high':
        return [...filtered].sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
      case 'cocoa-high':
        return [...filtered].sort((a, b) => b.cocoaPercent - a.cocoaPercent || a.name.localeCompare(b.name));
      case 'cocoa-low':
        return [...filtered].sort((a, b) => a.cocoaPercent - b.cocoaPercent || a.name.localeCompare(b.name));
      case 'name-az':
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return filtered;
    }
  }, [
    state.products,
    search,
    selectedType,
    selectedFormat,
    selectedOrigin,
    selectedCocoa,
    selectedPrice,
    selectedOccasion,
    sortBy,
    hasActiveDietaryRestrictions,
    dietarySafeMode,
    isProductSafeForUser,
  ]);

  const resetFilters = () => {
    setSearch('');
    setSelectedType('All');
    setSelectedFormat('All');
    setSelectedCocoa('All');
    setSelectedOrigin('All');
    setSelectedPrice('All');
    setSelectedOccasion('All');
    setSortBy('featured');
  };

  const cardQty = (product) => qtyById[product.id] || 1;

  const changeCardQty = (product, delta) => {
    setQtyById((prev) => {
      const current = prev[product.id] || 1;
      const max = Math.max(1, product.stock);
      return { ...prev, [product.id]: Math.min(max, Math.max(1, current + delta)) };
    });
  };

  const addFromCard = (product) => {
    addProductToCart(product.id, cardQty(product));
    setQtyById((prev) => ({ ...prev, [product.id]: 1 }));
  };

  return (
    <div className="space-y-6">
      {/* Artisanal Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1A0F0A] via-[#2C1810] to-[#422316] text-[#FBF7F2] p-6 sm:p-9 border border-[#C89B3C]/30 shadow-xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-[#C89B3C]/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C89B3C]/15 border border-[#C89B3C]/35 text-[#E8D5A7] text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>Small-Batch Single-Origin Chocolates • Cold-Chain Protected</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
              Tempered by Hand. <span className="text-[#E8D5A7] italic">Curated for Gifting.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#E8D5A7]/85 max-w-xl">
              Explore 35 small-batch truffles, bonbons, bean-to-bar slabs, and nut-gianduja spreads crafted from Idukki, Coorg, Madagascar & Ecuador cacao.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] font-semibold text-sm shadow-lg transition cursor-pointer"
            >
              <Gift className="w-4 h-4" />
              <span>Build a Custom 6 / 12 / 24 Box</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('subscription')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-[#FBF7F2] font-medium text-sm transition cursor-pointer"
            >
              <Wine className="w-4 h-4 text-[#E8D5A7]" />
              <span>Monthly Tasting Club</span>
            </button>
          </div>
        </div>
      </section>

      {/* Smart Search + Quick Dietary Pills */}
      <section className="bg-white rounded-2xl border border-[#E6DACB] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Instant Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8B6D5C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ingredient, occasion (Diwali), origin, or flavor..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-sm text-[#21130D] placeholder:text-[#8B6D5C]/70 focus:outline-none focus:border-[#C89B3C]"
            />
          </div>

          {/* Quick Dietary Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#6B5344] inline-flex items-center gap-1 mr-1">
              <Leaf className="w-3.5 h-3.5 text-emerald-700" />
              Dietary:
            </span>
            {[
              { key: 'nutFree', label: 'Nut-Free' },
              { key: 'vegan', label: 'Vegan' },
              { key: 'sugarFree', label: 'Sugar-Free' },
            ].map((pref) => {
              const active = activeDietary[pref.key];
              return (
                <button
                  key={pref.key}
                  type="button"
                  onClick={() => updateDietaryPreferences({ [pref.key]: !active })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-900 text-emerald-50 border-emerald-900'
                      : 'bg-[#FBF7F2] text-[#46281C] border-[#DCCFBE] hover:border-[#C89B3C]'
                  }`}
                >
                  {pref.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2 border-t border-[#F0E6D8]">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Chocolate Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Types' : t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Format
            </label>
            <select
              value={selectedFormat}
              onChange={(e) => setSelectedFormat(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Cocoa %
            </label>
            <select
              value={selectedCocoa}
              onChange={(e) => setSelectedCocoa(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {COCOA_RANGES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Origin
            </label>
            <select
              value={selectedOrigin}
              onChange={(e) => setSelectedOrigin(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {origins.map((o) => (
                <option key={o} value={o}>
                  {o === 'All' ? 'All Origins' : o}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Occasion
            </label>
            <select
              value={selectedOccasion}
              onChange={(e) => setSelectedOccasion(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {OCCASIONS.map((oc) => (
                <option key={oc} value={oc}>
                  {oc === 'All' ? 'All Occasions' : oc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#7D6353] mb-1">
              Price Range
            </label>
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium text-[#21130D]"
            >
              {PRICE_RANGES.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Dietary Safe Mode Banner */}
        {hasActiveDietaryRestrictions && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-medium">
              <SlidersHorizontal className="w-4 h-4 text-emerald-700" />
              <span>
                Dietary Safe Mode is{' '}
                <strong>{dietarySafeMode ? 'ON' : 'OFF (showing all items with warnings)'}</strong> —{' '}
                {[
                  activeDietary.nutFree && 'Nut-Free',
                  activeDietary.vegan && 'Vegan',
                  activeDietary.sugarFree && 'Sugar-Free',
                ]
                  .filter(Boolean)
                  .join(' • ')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDietarySafeMode(!dietarySafeMode)}
              className="px-3 py-1 rounded-lg bg-white border border-emerald-300 font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
            >
              {dietarySafeMode ? 'Show All Items' : 'Filter to Safe Only'}
            </button>
          </div>
        )}
      </section>

      {/* Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <p className="text-sm text-[#5B4134] font-medium">
          Showing <span className="font-bold text-[#21130D]">{filteredProducts.length}</span> artisanal creations
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs text-[#6B5344]">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#8C641D]" />
            <span className="font-semibold hidden sm:inline">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#21130D] focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {(search ||
            selectedType !== 'All' ||
            selectedFormat !== 'All' ||
            selectedCocoa !== 'All' ||
            selectedOrigin !== 'All' ||
            selectedOccasion !== 'All' ||
            selectedPrice !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#8C641D] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Reset all filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6DACB] p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#2C1810]">No chocolates match your current filters</p>
          <p className="text-sm text-[#6B5344]">
            Try clearing your search query or toggling off Dietary Safe Mode to inspect all varieties.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#2C1810] text-[#FBF7F2] text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const safeForUser = isProductSafeForUser(product);
            const isOut = product.stock <= 0;
            const isLow = product.stock > 0 && product.stock <= product.lowStockThreshold;

            return (
              <article
                key={product.id}
                className={`group bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
                  !safeForUser ? 'border-amber-300 bg-amber-50/25' : 'border-[#E6DACB] hover:border-[#C89B3C]'
                }`}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedProductId(product.id)}
                    className="block w-full text-left cursor-pointer focus:outline-none"
                  >
                    <ChocolateArtwork product={product} size="card" showNameOverlay />
                  </button>

                  <div className="p-4 sm:p-5 space-y-3">
                    <p className="text-xs text-[#6B5344] line-clamp-2 leading-relaxed">
                      {product.subtitle}
                    </p>

                  {/* Origin & Flavor Tags */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#2C1810]/5 text-[#46281C] font-medium">
                      {product.origin}
                    </span>
                    {product.flavorProfiles.slice(0, 2).map((fp) => (
                      <span
                        key={fp}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#C89B3C]/12 text-[#7A5414] font-medium"
                      >
                        {fp}
                      </span>
                    ))}
                    {product.dietary.vegan && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium">
                        Vegan
                      </span>
                    )}
                    {product.dietary.nutFree && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 font-medium">
                        Nut-Free
                      </span>
                    )}
                    {product.dietary.sugarFree && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 font-medium">
                        Sugar-Free
                      </span>
                    )}
                  </div>

                  {/* Allergen warning if Dietary Safe Mode is off */}
                  {!safeForUser && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-100/80 border border-amber-300 text-[11px] text-amber-900 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                      <span>
                        Outside dietary filter ({product.allergens.join(', ') || 'Contains sugar/dairy'})
                      </span>
                    </div>
                  )}
                  </div>
                </div>

                {/* Footer Price + Stock + Easy Ordering */}
                <div className="px-4 sm:px-5 py-4 bg-[#FBF7F2] border-t border-[#EFE6DA] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-[#21130D]">₹{product.price}</span>
                        <span className="text-[11px] text-[#7D6353]">
                          {product.format === 'spreads' ? 'per jar' : product.format === 'bars' ? 'per bar' : 'per piece'}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium">
                        {isOut ? (
                          <span className="text-red-600 font-semibold">Out of Stock</span>
                        ) : isLow ? (
                          <span className="text-amber-700 inline-flex items-center gap-1 font-semibold">
                            <AlertTriangle className="w-3 h-3" /> Only {product.stock} left
                          </span>
                        ) : (
                          <span className="text-emerald-700">{product.stock} in this batch</span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedProductId(product.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D8CBB8] bg-white hover:bg-[#F3ECE3] text-[11px] font-semibold text-[#2C1810] transition cursor-pointer shrink-0"
                    >
                      Details
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl border border-[#DCCFBE] bg-white h-10 shrink-0">
                      <button
                        type="button"
                        onClick={() => changeCardQty(product, -1)}
                        disabled={isOut || cardQty(product) <= 1}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="px-2.5 h-full text-[#46281C] hover:bg-[#F3ECE3] rounded-l-xl disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-[#21130D] tabular-nums">
                        {cardQty(product)}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeCardQty(product, 1)}
                        disabled={isOut || cardQty(product) >= product.stock}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="px-2.5 h-full text-[#46281C] hover:bg-[#F3ECE3] rounded-r-xl disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isOut}
                      onClick={() => addFromCard(product)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 px-3 h-10 rounded-xl text-xs font-semibold transition ${
                        isOut
                          ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                          : 'bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] cursor-pointer shadow-sm'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isOut ? 'Out of Stock' : 'Add to Cart'}</span>
                      {!isOut && (
                        <span className="ml-auto text-[11px] font-bold text-[#E8D5A7]">
                          ₹{product.price * cardQty(product)}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
