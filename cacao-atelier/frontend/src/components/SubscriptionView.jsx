import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CalendarHeart,
  Check,
  MapPin,
  PauseCircle,
  PlayCircle,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import { SUBSCRIPTION_TIERS } from '../data/seedData';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

export default function SubscriptionView() {
  const {
    state,
    changeSubscriptionTier,
    swapSubscriptionFlavor,
    toggleSkipNextCycle,
    togglePauseSubscription,
    updateSubscriptionAddress,
  } = useStore();

  const sub = state.subscription;
  const activeTier = SUBSCRIPTION_TIERS.find((t) => t.id === sub.tierId) || SUBSCRIPTION_TIERS[0];
  const [swappingSlotIdx, setSwappingSlotIdx] = useState(null);

  const isCustomer = state.authMode === 'customer';
  const addresses = isCustomer ? state.user?.savedAddresses || [] : [];

  const swapCandidates = useMemo(() => {
    return state.products.filter(
      (p) =>
        (p.format === 'truffles' || p.format === 'bonbons') &&
        p.stock > 0 &&
        !sub.selectedFlavors.includes(p.id)
    );
  }, [state.products, sub.selectedFlavors]);

  const swapsRemaining = Math.max(0, 3 - (sub.swappedCountThisCycle || 0));

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#3B2117] text-[#FBF7F2] p-6 sm:p-8 border border-[#C89B3C]/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C89B3C] font-semibold">
            <CalendarHeart className="w-4 h-4" />
            <span>Monthly Tasting Club • Curated Cold-Chain Box</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Monthly Artisanal Subscription
          </h1>
          <p className="text-xs sm:text-sm text-[#E8D5A7]/85">
            Receive 12 freshly tempered single-origin truffles & bonbons on the 5th of every month. Swap up to 3 flavors before dispatch or skip a cycle anytime.
          </p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-2xl p-4 space-y-2 min-w-[260px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#E8D5A7]">Status</span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-bold ${
                sub.paused
                  ? 'bg-stone-500 text-white'
                  : sub.skippedNextCycle
                    ? 'bg-amber-400 text-[#1A0F0A]'
                    : 'bg-emerald-400 text-[#1A0F0A]'
              }`}
            >
              {sub.paused ? 'Paused' : sub.skippedNextCycle ? 'Skipping Jan Cycle' : 'Active'}
            </span>
          </div>
          <div className="text-sm font-semibold">Next Dispatch: {sub.nextDeliveryDate}</div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={toggleSkipNextCycle}
              disabled={sub.paused}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{sub.skippedNextCycle ? 'Unskip Cycle' : 'Skip Next'}</span>
            </button>
            <button
              type="button"
              onClick={togglePauseSubscription}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              {sub.paused ? (
                <>
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Tier Selection */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SUBSCRIPTION_TIERS.map((tier) => {
          const active = tier.id === sub.tierId;
          return (
            <div
              key={tier.id}
              className={`p-5 rounded-2xl border flex flex-col justify-between transition ${
                active
                  ? 'bg-white border-[#C89B3C] ring-2 ring-[#C89B3C]/25 shadow-md'
                  : 'bg-white border-[#E6DACB] hover:border-[#C89B3C]/60'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C641D]">
                    {tier.pieces} Pieces / Month
                  </span>
                  {active && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C89B3C] text-[#1A0F0A] text-[10px] font-bold">
                      <Check className="w-3 h-3" /> Current Plan
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#21130D]">{tier.name}</h2>
                <p className="text-xs text-[#6B5344]">{tier.tagline}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#EFE6DA] flex items-center justify-between">
                <div className="text-xl font-bold text-[#21130D]">
                  ₹{tier.price}
                  <span className="text-xs font-normal text-[#6B5344]"> / mo</span>
                </div>
                <button
                  type="button"
                  disabled={active}
                  onClick={() => {
                    changeSubscriptionTier(tier.id);
                    setSwappingSlotIdx(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-[#F3ECE3] text-[#8B6D5C] cursor-default'
                      : 'bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] cursor-pointer'
                  }`}
                >
                  {active ? 'Selected' : 'Switch Plan'}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Delivery Address & Next Month's Box Customization */}
      <div className="bg-white rounded-3xl border border-[#E6DACB] p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EFE6DA]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C89B3C]" />
              <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                Upcoming Box Lineup — {activeTier.name}
              </h2>
            </div>
            <p className="text-xs text-[#6B5344] mt-0.5">
              {swapsRemaining} of 3 flavor swaps remaining for the {sub.nextDeliveryDate} cycle.
            </p>
          </div>

          {isCustomer && addresses.length > 0 && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#8C641D]" />
              <select
                value={sub.addressId}
                onChange={(e) => updateSubscriptionAddress(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-semibold text-[#21130D]"
              >
                {addresses.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    Deliver to: {addr.label} ({addr.city})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Inline Swap Panel */}
        {swappingSlotIdx !== null && (
          <div className="p-4 rounded-2xl bg-[#FBF7F2] border border-[#C89B3C] space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-[#21130D]">
                Choose a replacement for Slot #{swappingSlotIdx + 1}:
              </div>
              <button
                type="button"
                onClick={() => setSwappingSlotIdx(null)}
                className="p-1 text-[#6B5344] hover:text-[#21130D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {swapCandidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => {
                    swapSubscriptionFlavor(swappingSlotIdx, cand.id);
                    setSwappingSlotIdx(null);
                  }}
                  className="p-2.5 rounded-xl bg-white border border-[#E6DACB] hover:border-[#C89B3C] flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <ChocolateArtwork product={cand} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#21130D] truncate">{cand.name}</div>
                    <div className="text-[10px] text-[#6B5344]">
                      {cand.type} {cand.cocoaPercent}% • {cand.origin}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 12-Piece Box Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sub.selectedFlavors.map((pid, idx) => {
            const product = state.products.find((p) => p.id === pid);
            if (!product) return null;
            const isBeingSwapped = swappingSlotIdx === idx;

            return (
              <div
                key={`${pid}-${idx}`}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  isBeingSwapped ? 'bg-[#FBF7F2] border-[#C89B3C]' : 'bg-white border-[#E6DACB]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ChocolateArtwork product={product} size="sm" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-[#8C641D]">
                      Slot #{idx + 1} • {product.type} {product.cocoaPercent}%
                    </div>
                    <div className="text-xs font-bold text-[#21130D] truncate">{product.name}</div>
                    <div className="text-[10px] text-[#6B5344] truncate">
                      {product.flavorProfiles.join(' • ')}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={swapsRemaining <= 0}
                  onClick={() => setSwappingSlotIdx(isBeingSwapped ? null : idx)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition ${
                    swapsRemaining <= 0
                      ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                      : 'bg-[#F3ECE3] hover:bg-[#C89B3C]/25 text-[#2C1810] cursor-pointer'
                  }`}
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Swap</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
