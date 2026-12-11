import React from 'react';

export default function ChocolateArtwork({
  product,
  size = 'md',
  showNameOverlay = false,
  className = '',
}) {
  if (!product) return null;

  const imgSrc = product.imageUrl || '/images/dark-truffle.jpg';

  if (size === 'card') {
    return (
      <div
        className={`relative w-full h-48 overflow-hidden bg-[#1A0F0A] select-none ${className}`}
      >
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        {/* Subtle artisanal vignette + bottom scrim for exact chocolate name */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#140A06] via-[#140A06]/35 to-black/10" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#1A0F0A]/80 backdrop-blur-sm border border-[#C89B3C]/45 text-[10px] font-bold uppercase tracking-wider text-[#E8D5A7]">
            {product.type} • {product.cocoaPercent}% Cacao
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#FBF7F2]/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-[#2C1810] capitalize">
            {product.format}
          </span>
        </div>

        {/* Exact chocolate name anchored directly on the image */}
        {showNameOverlay && (
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C89B3C]">
              {product.origin}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FBF7F2] leading-tight drop-shadow-sm mt-0.5">
              {product.name}
            </h3>
          </div>
        )}
      </div>
    );
  }

  const dims =
    size === 'sm'
      ? 'w-12 h-12 rounded-xl'
      : size === 'lg'
        ? 'w-32 h-32 sm:w-36 sm:h-36 rounded-2xl'
        : 'w-16 h-16 rounded-2xl';

  return (
    <div
      className={`${dims} relative shrink-0 overflow-hidden bg-[#1A0F0A] border border-[#C89B3C]/35 shadow-md ${className}`}
    >
      <img
        src={imgSrc}
        alt={product.name}
        loading="lazy"
        className="w-full h-full object-cover object-center"
      />
      {showNameOverlay && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120905]/95 via-[#120905]/70 to-transparent px-2 py-1.5">
          <p className="text-[10px] font-semibold text-[#FBF7F2] leading-tight line-clamp-2">
            {product.name}
          </p>
        </div>
      )}
    </div>
  );
}
