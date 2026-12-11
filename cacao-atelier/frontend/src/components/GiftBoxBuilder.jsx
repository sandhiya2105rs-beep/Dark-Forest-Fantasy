import React, { useMemo, useState } from 'react';
import {
  Check,
  Gift,
  Layers,
  MessageSquareHeart,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { BOX_TIERS, CARD_STYLES, RIBBON_STYLES } from '../data/seedData';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

export default function GiftBoxBuilder() {
  const {
    state,
    addCustomBoxToCart,
    hasActiveDietaryRestrictions,
    dietarySafeMode,
    setDietarySafeMode,
    isProductSafeForUser,
    showToast,
  } = useStore();

  const [boxSize, setBoxSize] = useState(12);
  const [slots, setSlots] = useState(Array(12).fill(null));
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [formatFilter, setFormatFilter] = useState('all'); // 'all' | 'truffles' | 'bonbons'
  const [typeFilter, setTypeFilter] = useState('All');
  const [giftMessage, setGiftMessage] = useState('');
  const [cardStyleId, setCardStyleId] = useState(CARD_STYLES[0].id);
  const [ribbonStyleId, setRibbonStyleId] = useState(RIBBON_STYLES[0].id);

  const selectedTier = BOX_TIERS.find((t) => t.size === boxSize) || BOX_TIERS[1];

  // Eligible items for gift box slots: truffles & bonbons
  const boxEligibleProducts = useMemo(() => {
    return state.products.filter((p) => {
      if (p.format !== 'truffles' && p.format !== 'bonbons') return false;
      if (hasActiveDietaryRestrictions && dietarySafeMode && !isProductSafeForUser(p)) return false;
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;
      return true;
    });
  }, [state.products, formatFilter, typeFilter, hasActiveDietaryRestrictions, dietarySafeMode, isProductSafeForUser]);

  const placedIds = useMemo(() => new Set(slots.filter(Boolean)), [slots]);
  const filledCount = placedIds.size;

  const handleSizeChange = (newSize) => {
    setBoxSize(newSize);
    setSlots((prev) => {
      const next = Array(newSize).fill(null);
      for (let i = 0; i < Math.min(prev.length, newSize); i++) {
        next[i] = prev[i];
      }
      return next;
    });
    setActiveSlotIdx(0);
  };

  const handleSelectFlavor = (product) => {
    if (product.stock <= 0) {
      showToast('This flavor is currently out of stock.', 'error');
      return;
    }
    if (placedIds.has(product.id)) {
      // Remove if already placed (unique flavors rule)
      setSlots((prev) => prev.map((id) => (id === product.id ? null : id)));
      return;
    }

    // Place in active slot if empty, otherwise first empty slot
    setSlots((prev) => {
      const next = [...prev];
      let targetIdx = next[activeSlotIdx] === null ? activeSlotIdx : next.indexOf(null);
      if (targetIdx === -1) {
        // Box is full; replace currently highlighted slot
        targetIdx = activeSlotIdx;
      }
      next[targetIdx] = product.id;

      // Advance activeSlotIdx to next empty slot
      const nextEmpty = next.indexOf(null);
      if (nextEmpty !== -1) setActiveSlotIdx(nextEmpty);
      return next;
    });
  };

  const handleClearSlot = (idx) => {
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
    setActiveSlotIdx(idx);
  };

  const handleAutoFill = () => {
    const candidates = boxEligibleProducts.filter(
      (p) => p.stock > 0 && !placedIds.has(p.id)
    );
    if (candidates.length === 0) {
      showToast('No additional unique in-stock flavors match current filters.', 'error');
      return;
    }
    let idxCursor = 0;
    const nextSlots = [...slots];
    for (let i = 0; i < nextSlots.length; i++) {
      if (nextSlots[i] === null && idxCursor < candidates.length) {
        nextSlots[i] = candidates[idxCursor].id;
        idxCursor++;
      }
    }
    setSlots(nextSlots);
    const remainingEmpty = nextSlots.indexOf(null);
    if (remainingEmpty !== -1) {
      showToast(
        `Filled ${idxCursor} slots. Turn off Dietary Safe Mode or clear sub-filters for more unique flavors.`,
        'error'
      );
    } else {
      showToast(`Auto-filled your ${boxSize}-piece box with unique flavors!`);
    }
  };

  const handleAddBoxToCart = () => {
    if (filledCount < boxSize) {
      showToast(`Please fill all ${boxSize} slots (${boxSize - filledCount} remaining).`, 'error');
      return;
    }
    addCustomBoxToCart({
      boxSize,
      slotProductIds: slots,
      giftMessage,
      cardStyleId,
      ribbonStyleId,
    });
  };

  const activeCard = CARD_STYLES.find((c) => c.id === cardStyleId) || CARD_STYLES[0];
  const activeRibbon = RIBBON_STYLES.find((r) => r.id === ribbonStyleId) || RIBBON_STYLES[0];

  const gridColsClass =
    boxSize === 6
      ? 'grid-cols-3'
      : boxSize === 12
        ? 'grid-cols-3 sm:grid-cols-4'
        : 'grid-cols-4 sm:grid-cols-6';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#3B2117] text-[#FBF7F2] p-6 sm:p-8 border border-[#C89B3C]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C89B3C] font-semibold">
            <Gift className="w-4 h-4" />
            <span>Bespoke Chocolate Curation • Unique Flavors Only</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Custom Gift Box Builder
          </h1>
          <p className="text-xs sm:text-sm text-[#E8D5A7]/85">
            Select a 6, 12, or 24-piece box at fixed tier pricing. Fill every slot with a distinct truffle or bonbon, then personalize your greeting card and satin ribbon.
          </p>
        </div>

        {/* Tier Selector Pills */}
        <div className="grid grid-cols-3 gap-2.5">
          {BOX_TIERS.map((tier) => {
            const active = boxSize === tier.size;
            return (
              <button
                key={tier.size}
                type="button"
                onClick={() => handleSizeChange(tier.size)}
                className={`px-3.5 py-3 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#C89B3C] text-[#1A0F0A] border-[#C89B3C] shadow-lg'
                    : 'bg-white/10 text-[#FBF7F2] border-white/15 hover:bg-white/15'
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider">
                  {tier.size} Pieces
                </div>
                <div className="text-lg font-extrabold mt-0.5">₹{tier.price}</div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Box Tray + Gifting Customization */}
        <div className="xl:col-span-6 space-y-5">
          <div className="bg-white rounded-3xl border border-[#E6DACB] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                  {selectedTier.label}
                </h2>
                <p className="text-xs text-[#6B5344]">
                  {filledCount} of {boxSize} unique slots filled • Click any filled slot to remove
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoFill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C89B3C]/20 hover:bg-[#C89B3C]/30 border border-[#C89B3C]/45 text-xs font-semibold text-[#2C1810] cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5 text-[#8C641D]" />
                  <span>Auto-Fill</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSlots(Array(boxSize).fill(null));
                    setActiveSlotIdx(0);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#DCCFBE] hover:bg-[#F3ECE3] text-xs font-semibold text-[#5B4134] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Interactive Chocolate Tray Grid */}
            <div
              className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#2C1810] to-[#1A0F0A] border-2 shadow-inner"
              style={{ borderColor: activeRibbon.color }}
            >
              <div className={`grid ${gridColsClass} gap-2.5`}>
                {slots.map((productId, idx) => {
                  const product = productId
                    ? state.products.find((p) => p.id === productId)
                    : null;
                  const isActive = activeSlotIdx === idx;

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (product) handleClearSlot(idx);
                        else setActiveSlotIdx(idx);
                      }}
                      className={`relative aspect-square rounded-xl overflow-hidden flex flex-col items-center justify-center text-center transition cursor-pointer border ${
                        product
                          ? 'bg-[#1A0F0A] border-[#C89B3C]/70 hover:border-red-400 group'
                          : isActive
                            ? 'bg-white/15 border-[#C89B3C] border-dashed'
                            : 'bg-white/5 border-white/15 border-dashed hover:bg-white/10'
                      }`}
                      title={product ? `${product.name} (Click to remove)` : `Empty Slot ${idx + 1}`}
                    >
                      {product ? (
                        <>
                          <img
                            src={product.imageUrl || '/images/dark-truffle.jpg'}
                            alt={product.name}
                            className="w-full h-full object-cover object-center"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#120905]/95 via-[#120905]/30 to-transparent" />
                          <span className="absolute bottom-1 left-1 right-1 text-[9px] font-semibold text-[#FBF7F2] leading-tight line-clamp-2 drop-shadow">
                            {product.name}
                          </span>
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600/90 text-white hidden group-hover:flex items-center justify-center shadow">
                            <X className="w-2.5 h-2.5" />
                          </span>
                        </>
                      ) : (
                        <div className="text-[10px] font-semibold text-[#E8D5A7]/70">
                          #{idx + 1}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-[#EFE6DA] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C89B3C] to-[#8C641D] transition-all duration-300"
                  style={{ width: `${(filledCount / boxSize) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Gifting Customization */}
          <div className="bg-white rounded-3xl border border-[#E6DACB] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2">
              <MessageSquareHeart className="w-5 h-5 text-[#8F2D46]" />
              <h3 className="font-display text-2xl font-semibold text-[#21130D]">
                Gifting Personalization
              </h3>
            </div>

            {/* Greeting Card Style */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                Greeting Card Style
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {CARD_STYLES.map((card) => {
                  const selected = card.id === cardStyleId;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setCardStyleId(card.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        selected
                          ? 'bg-[#FBF7F2] border-[#C89B3C] ring-1 ring-[#C89B3C]'
                          : 'bg-white border-[#E6DACB] hover:border-[#C89B3C]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#21130D]">{card.name}</span>
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: card.accent }}
                        />
                      </div>
                      <div className="text-[11px] text-[#6B5344] mt-0.5">{card.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ribbon Style */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                Ribbon & Packaging Finish
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RIBBON_STYLES.map((rib) => {
                  const selected = rib.id === ribbonStyleId;
                  return (
                    <button
                      key={rib.id}
                      type="button"
                      onClick={() => setRibbonStyleId(rib.id)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        selected
                          ? 'bg-[#FBF7F2] border-[#2C1810] ring-1 ring-[#2C1810]'
                          : 'bg-white border-[#E6DACB]'
                      }`}
                    >
                      <div
                        className="h-2 rounded-full mb-1.5"
                        style={{ backgroundColor: rib.color }}
                      />
                      <div className="text-[11px] font-semibold text-[#21130D] leading-tight">
                        {rib.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gift Message */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                  Handwritten Card Message (Optional)
                </label>
                <span className="text-[11px] text-[#8B6D5C]">{giftMessage.length}/140</span>
              </div>
              <textarea
                rows={2}
                maxLength={140}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write a warm note for Diwali, a birthday, or an anniversary..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-sm focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            {/* Summary CTA */}
            <div className="pt-2 border-t border-[#EFE6DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#6B5344]">
                  {activeCard.name} • {activeRibbon.name}
                </div>
                <div className="text-xl font-bold text-[#21130D]">
                  ₹{selectedTier.price}{' '}
                  <span className="text-xs font-normal text-[#6B5344]">(Fixed Box Price)</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddBoxToCart}
                disabled={filledCount < boxSize}
                className={`px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition ${
                  filledCount === boxSize
                    ? 'bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] shadow-md cursor-pointer'
                    : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4 text-[#C89B3C]" />
                <span>
                  {filledCount === boxSize
                    ? `Add ${boxSize}-Piece Box to Cart`
                    : `Fill ${boxSize - filledCount} More Slots`}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Flavor Picker */}
        <div className="xl:col-span-6 bg-white rounded-3xl border border-[#E6DACB] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#C89B3C]" />
                <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                  Select Unique Flavors ({boxEligibleProducts.length} available)
                </h2>
              </div>
              <p className="text-xs text-[#6B5344]">
                Every slot in a custom box holds a distinct flavor. Click to place or remove.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {['all', 'truffles', 'bonbons'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    formatFilter === fmt
                      ? 'bg-[#2C1810] text-[#FBF7F2]'
                      : 'bg-[#F3ECE3] text-[#46281C]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Type sub-filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Dark', 'Milk', 'White', 'Ruby'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#C89B3C]/20 border-[#C89B3C] text-[#21130D] font-semibold'
                    : 'bg-[#FBF7F2] border-[#E5DACB] text-[#6B5344]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {hasActiveDietaryRestrictions && dietarySafeMode && boxEligibleProducts.length < boxSize && (
            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Only {boxEligibleProducts.length} unique flavors match your dietary filter (need {boxSize} for this box).
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDietarySafeMode(false)}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-semibold cursor-pointer shrink-0"
              >
                Show All Flavors
              </button>
            </div>
          )}

          {/* Flavor Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[680px] overflow-y-auto pr-1">
            {boxEligibleProducts.map((product) => {
              const inBox = placedIds.has(product.id);
              const outOfStock = product.stock <= 0;

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={outOfStock && !inBox}
                  onClick={() => handleSelectFlavor(product)}
                  className={`text-left p-3 rounded-2xl border flex items-center gap-3 transition ${
                    inBox
                      ? 'bg-[#FBF7F2] border-[#C89B3C] ring-1 ring-[#C89B3C] cursor-pointer'
                      : outOfStock
                        ? 'bg-stone-50 border-stone-200 opacity-55 cursor-not-allowed'
                        : 'bg-white border-[#E6DACB] hover:border-[#C89B3C] cursor-pointer'
                  }`}
                >
                  <ChocolateArtwork product={product} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C641D]">
                        {product.type} {product.cocoaPercent}%
                      </span>
                      {inBox ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#C89B3C] text-[#1A0F0A] text-[10px] font-bold">
                          <Check className="w-2.5 h-2.5" /> In Box
                        </span>
                      ) : outOfStock ? (
                        <span className="text-[10px] font-semibold text-red-600">Out of Stock</span>
                      ) : (
                        <span className="text-[10px] text-[#7D6353]">{product.stock} left</span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-[#21130D] leading-snug line-clamp-2 mt-0.5">
                      {product.name}
                    </div>
                    <div className="text-[11px] text-[#6B5344] truncate mt-0.5">
                      {product.flavorProfiles.join(' • ')}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
