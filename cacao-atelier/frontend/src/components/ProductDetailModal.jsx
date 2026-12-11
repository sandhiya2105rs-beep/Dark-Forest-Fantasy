import React, { useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Leaf,
  Minus,
  Plus,
  ShieldAlert,
  Sparkles,
  Wine,
  X,
} from 'lucide-react';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

export default function ProductDetailModal() {
  const { state, selectedProductId, setSelectedProductId, addProductToCart, isProductSafeForUser } =
    useStore();
  const [qty, setQty] = useState(1);

  const product = state.products.find((p) => p.id === selectedProductId);
  if (!product) return null;

  const isOut = product.stock <= 0;
  const safe = isProductSafeForUser(product);

  const handleClose = () => {
    setQty(1);
    setSelectedProductId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120905]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FBF7F2] border border-[#C89B3C]/40 shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute right-4 top-4 p-2 rounded-full bg-white/90 hover:bg-white text-[#2C1810] shadow-sm border border-[#E5DACB] cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-br from-[#2C1810] to-[#1A0F0A] text-[#FBF7F2] flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <ChocolateArtwork product={product} size="lg" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[#C89B3C] text-[#1A0F0A] font-bold">
                {product.type} • {product.cocoaPercent}% Cacao
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[#E8D5A7] capitalize">
                {product.format}
              </span>
              <span className="inline-flex items-center gap-1 text-[#E8D5A7]">
                <Globe className="w-3.5 h-3.5" /> {product.origin}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight">{product.name}</h2>
            <p className="text-xs sm:text-sm text-[#E8D5A7]/85">{product.subtitle}</p>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {!safe && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-amber-100 border border-amber-300 text-xs text-amber-950 font-medium">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Note: This creation does not match one or more of your saved dietary filters.
              </span>
            </div>
          )}

          {/* Tasting Notes */}
          <div className="bg-white rounded-2xl border border-[#E6DACB] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8C641D]">
              <Sparkles className="w-4 h-4" />
              <span>Chocolatier Tasting Notes</span>
            </div>
            <p className="text-sm text-[#2C1810] leading-relaxed">{product.tastingNotes}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {product.flavorProfiles.map((flavor) => (
                <span
                  key={flavor}
                  className="px-2.5 py-1 rounded-lg bg-[#C89B3C]/15 text-[#7A5414] text-xs font-semibold"
                >
                  {flavor}
                </span>
              ))}
            </div>
          </div>

          {/* Pairings + Ingredients */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8C641D]">
                <Wine className="w-4 h-4" />
                <span>Recommended Pairings</span>
              </div>
              <ul className="space-y-1.5">
                {product.pairings.map((pair) => (
                  <li key={pair} className="text-sm text-[#2C1810] flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
                    <span>{pair}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8C641D]">
                <Leaf className="w-4 h-4" />
                <span>Ingredients & Allergens</span>
              </div>
              <p className="text-xs text-[#5B4134] leading-relaxed">
                {product.ingredients.join(', ')}
              </p>
              <div className="text-xs font-semibold text-[#46281C] pt-1">
                Allergens:{' '}
                <span className="font-normal text-[#7D6353]">
                  {product.allergens.length > 0 ? product.allergens.join(', ') : 'None (Nut & Dairy Free)'}
                </span>
              </div>
            </div>
          </div>

          {/* Price + Quantity + Add to Cart */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#E6DACB]">
            <div>
              <div className="text-2xl font-bold text-[#21130D]">₹{product.price}</div>
              <div className="text-xs text-[#6B5344]">
                {isOut ? 'Currently out of stock' : `${product.stock} pieces available in current batch`}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#DCCFBE] rounded-xl bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#46281C] hover:bg-[#F3ECE3] rounded-l-xl cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-[#21130D]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="p-2.5 text-[#46281C] hover:bg-[#F3ECE3] rounded-r-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOut}
                onClick={() => {
                  addProductToCart(product.id, qty);
                  handleClose();
                }}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition ${
                  isOut
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] cursor-pointer shadow-md'
                }`}
              >
                {isOut ? 'Out of Stock' : `Add to Cart • ₹${product.price * qty}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
