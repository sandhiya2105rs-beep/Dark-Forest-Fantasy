import React from 'react';

/* ------------------------------------------------------------------
   Bespoke, deterministic chocolate artwork.
   Every chocolate gets its own vector "studio shot" built from its
   cacao %, chocolate type, origin and flavour garnish — no two cards
   share a stock photo. The exact product name is typeset over the art
   on the catalogue card.
------------------------------------------------------------------- */

const MOTIF_BY_ID = {
  'tr-01': 'salt',
  'tr-02': 'cardamom',
  'tr-03': 'berry',
  'tr-04': 'coffee',
  'tr-05': 'hazelnut',
  'tr-06': 'saffron',
  'tr-07': 'chilli',
  'tr-08': 'passion',
  'tr-09': 'nib',
  'tr-10': 'coconut',
  'tr-11': 'vanilla',
  'tr-12': 'caramel',
  'bn-01': 'tea',
  'bn-02': 'citrus',
  'bn-03': 'strawberry',
  'bn-04': 'pecan',
  'bn-05': 'matcha',
  'bn-06': 'mango',
  'bn-07': 'almond',
  'bn-08': 'fig',
  'bn-09': 'sesame',
  'bn-10': 'mint',
  'bn-11': 'blackcurrant',
  'bn-12': 'wafer',
  'bn-13': 'cherry',
  'bn-14': 'lavender',
  'br-01': 'nib',
  'br-02': 'cocoa',
  'br-03': 'pistachio',
  'br-04': 'rose',
  'br-05': 'almond',
  'br-06': 'biscuit',
  'sp-01': 'hazelnut',
  'sp-02': 'caramel',
  'sp-03': 'coffee',
};

const DEFAULT_MOTIF = {
  truffles: 'cocoa',
  bonbons: 'gold',
  bars: 'nib',
  spreads: 'hazelnut',
};

/* ------------------------------- colour ------------------------------- */

function clampChannel(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function hexToRgb(hex) {
  const clean = String(hex || '#2C1810').replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function mix(hexA, hexB, ratio = 0.5) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  return `rgb(${clampChannel(a.r + (b.r - a.r) * t)}, ${clampChannel(
    a.g + (b.g - a.g) * t
  )}, ${clampChannel(a.b + (b.b - a.b) * t)})`;
}

function isLight(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 170;
}

function paletteFor(product) {
  const shell = product.swatchColor || '#2B1710';
  const accent = product.accentColor || '#C89B3C';
  const lightShell = isLight(shell);

  const deep = mix(shell, '#0C0604', lightShell ? 0.28 : 0.58);
  const shellTop = mix(shell, '#FFF6E3', lightShell ? 0.4 : 0.34);
  const shellBottom = mix(shell, '#000000', lightShell ? 0.18 : 0.42);
  const glow = mix(accent, '#FFFFFF', 0.25);

  return {
    shell,
    accent,
    deep,
    shellTop,
    shellBottom,
    glow,
    ink: isLight(accent) ? '#241007' : '#FBF7F2',
    isLightShell: lightShell,
  };
}

/* ----------------------------- randomness ----------------------------- */

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* ------------------------------ garnish ------------------------------- */

const GARNISH_COLORS = {
  berry: '#C22A4A',
  berryLight: '#E85C77',
  leaf: '#4F7A45',
  leafLight: '#7FA66B',
  citrus: '#EE8326',
  citrusLight: '#FFB45C',
  saffron: '#D8401E',
  coffee: '#4A2A19',
  nut: '#C58A52',
  nutLight: '#E4B57E',
  mint: '#6FA968',
  tea: '#7C8F4C',
  rose: '#DE6E92',
  pink: '#F0A4BE',
  gold: '#E8C978',
  cream: '#F4E6CD',
  dark: '#3A1D12',
  fig: '#6A2E49',
  figInside: '#C05F72',
  mango: '#F0A51F',
  mangoLight: '#FFD05E',
  chilli: '#C13322',
  purple: '#8E73A3',
  cherry: '#7A1526',
  sesame: '#E9D9B4',
  wafer: '#D8A768',
  biscuit: '#C99560',
  honey: '#E3AE4A',
  matcha: '#7FA454',
  pistachio: '#8FA95A',
};

function Salt({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -6 L4.5 0 L0 6 L-4.5 0 Z" fill={GARNISH_COLORS.cream} opacity="0.92" />
      <path d="M0 -6 L4.5 0 L0 1.5 Z" fill="#FFFFFF" opacity="0.75" />
    </g>
  );
}

function BerryCluster({ x, y, s = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <ellipse cx="2" cy="9" rx="16" ry="4" fill="#000" opacity="0.22" />
      <circle cx="-8" cy="0" r="8.5" fill={GARNISH_COLORS.berry} />
      <circle cx="7" cy="4" r="7.5" fill={GARNISH_COLORS.berry} />
      <circle cx="1" cy="-8" r="6.5" fill={GARNISH_COLORS.berryLight} />
      <circle cx="-10.5" cy="-2.5" r="2" fill="#FFF" opacity="0.55" />
      <circle cx="0" cy="-10" r="1.6" fill="#FFF" opacity="0.6" />
      <path d="M2 -14 C 6 -21 14 -22 18 -20 C 14 -15 8 -12 2 -14 Z" fill={GARNISH_COLORS.leaf} />
      <path d="M2 -14 C 6 -18 11 -19 15 -19" stroke={GARNISH_COLORS.leafLight} strokeWidth="1" fill="none" />
    </g>
  );
}

function Nut({ x, y, s = 1, rot = 0, color = GARNISH_COLORS.nut }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="12" ry="4" fill="#000" opacity="0.2" />
      <ellipse cx="0" cy="0" rx="10" ry="7" fill={color} />
      <ellipse cx="-2.5" cy="-2" rx="6" ry="3.5" fill={mix(color, '#FFFFFF', 0.3)} opacity="0.8" />
      <path d="M-7 2 Q0 5 7 1" stroke={mix(color, '#000000', 0.35)} strokeWidth="1" fill="none" opacity="0.6" />
    </g>
  );
}

function Pistachio({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="10" ry="4" fill="#000" opacity="0.2" />
      <path d="M-9 0 C -9 -8 9 -9 9 0 C 9 5 -9 5 -9 0 Z" fill="#C9B98B" />
      <path d="M-6 0 C -6 -6 6 -7 6 0 C 6 3 -6 3 -6 0 Z" fill={GARNISH_COLORS.pistachio} />
      <path d="M-3 -3 L2 2" stroke="#6F8A42" strokeWidth="1.2" />
    </g>
  );
}

function Citrus({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="12" rx="18" ry="5" fill="#000" opacity="0.2" />
      <circle cx="0" cy="0" r="17" fill={GARNISH_COLORS.citrus} />
      <circle cx="0" cy="0" r="14" fill={GARNISH_COLORS.citrusLight} />
      <circle cx="0" cy="0" r="13" fill={GARNISH_COLORS.citrus} opacity="0.35" />
      <g stroke={GARNISH_COLORS.cream} strokeWidth="1.4" opacity="0.85">
        <line x1="0" y1="-12" x2="0" y2="12" />
        <line x1="-12" y1="0" x2="12" y2="0" />
        <line x1="-8.5" y1="-8.5" x2="8.5" y2="8.5" />
        <line x1="-8.5" y1="8.5" x2="8.5" y2="-8.5" />
      </g>
      <circle cx="-5" cy="-6" r="2.5" fill="#FFF" opacity="0.5" />
    </g>
  );
}

function Chilli({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="18" rx="18" ry="5" fill="#000" opacity="0.2" />
      <path
        d="M-14 -12 C -18 4 -8 18 8 14 C 20 11 18 0 8 2 C 2 3 0 -3 4 -8 C 6 -11 2 -14 -2 -13 C -7 -12 -12 -16 -14 -12 Z"
        fill={GARNISH_COLORS.chilli}
      />
      <path d="M-14 -12 C -12 -6 -8 0 -2 2" stroke="#E9694D" strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M-16 -15 C -13 -22 -4 -22 0 -18" stroke={GARNISH_COLORS.leaf} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Saffron({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity="0.95">
      {[-10, -3, 5, 12].map((offset, i) => (
        <path
          key={i}
          d={`M${offset} 4 C ${offset + 4} -3, ${offset + 10} -8, ${offset + 16} -14`}
          stroke={i % 2 ? GARNISH_COLORS.saffron : '#E86A33'}
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
}

function CoffeeBean({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="10" ry="4" fill="#000" opacity="0.25" />
      <ellipse cx="0" cy="0" rx="9" ry="6.5" fill={GARNISH_COLORS.coffee} />
      <path d="M-6 0 C -3 -4 3 4 6 0" stroke="#7C4A2B" strokeWidth="1.8" fill="none" />
    </g>
  );
}

function CoconutFlake({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-12 0 C -10 -7 2 -9 12 -4 C 8 1 0 4 -12 0 Z" fill="#F6ECD9" />
      <path d="M-9 -1 C -4 -4 4 -5 9 -3" stroke="#D9C4A4" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function VanillaPod({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 22 C -6 10 -5 -8 2 -20 C 6 -8 6 8 4 22 Z" fill="#342016" />
      <path d="M2 -18 C 4 -4 4 8 2 18" stroke="#7C5438" strokeWidth="1.4" fill="none" />
      <path d="M1 -16 L1 16" stroke="#1E110B" strokeWidth="2" opacity="0.6" />
    </g>
  );
}

function CaramelDrizzle({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M-22 2 C -14 -8 -4 -8 2 0 C 8 8 18 8 24 -2 C 20 10 8 14 0 8 C -8 2 -16 2 -24 10 Z"
        fill={GARNISH_COLORS.honey}
        opacity="0.95"
      />
      <path d="M-16 3 C -8 -3 0 2 8 5" stroke="#FFF1C4" strokeWidth="1.4" fill="none" opacity="0.7" />
    </g>
  );
}

function TeaLeaf({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-14 2 C -6 -10 8 -12 16 -4 C 8 6 -4 8 -14 2 Z" fill={GARNISH_COLORS.tea} />
      <path d="M-12 2 C -2 -3 8 -5 14 -4" stroke="#C7CF9A" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function RosePetal({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -10 C 10 -8 12 4 2 10 C -8 6 -10 -6 0 -10 Z" fill={GARNISH_COLORS.rose} opacity="0.92" />
      <path d="M0 -6 C 5 -4 5 3 1 6 C -4 4 -4 -3 0 -6 Z" fill={GARNISH_COLORS.pink} opacity="0.85" />
    </g>
  );
}

function CinnamonStick({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x="-8" y="-16" width="16" height="34" rx="7" fill="#8A5430" />
      <ellipse cx="0" cy="-15" rx="8" ry="4" fill="#B77A4C" />
      <ellipse cx="0" cy="-15" rx="4.5" ry="2.2" fill="#5C3219" />
      <path d="M-7 -8 L-7 14 M-2 -10 L-2 15 M4 -9 L4 14" stroke="#5C3219" strokeWidth="1.2" opacity="0.55" />
    </g>
  );
}

function Fig({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <circle cx="0" cy="0" r="13" fill={GARNISH_COLORS.fig} />
      <circle cx="0" cy="0" r="9" fill={GARNISH_COLORS.figInside} />
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={Math.cos(angle) * 6}
            cy={Math.sin(angle) * 6}
            r="1"
            fill="#F7D9A8"
            opacity="0.8"
          />
        );
      })}
      <circle cx="0" cy="0" r="1.8" fill="#F7D9A8" />
    </g>
  );
}

function SesameSeed({ x, y, s = 1, rot = 0 }) {
  return <ellipse cx={x} cy={y} rx={2.2 * s} ry={1.3 * s} fill={GARNISH_COLORS.sesame} transform={`rotate(${rot} ${x} ${y})`} />;
}

function MintLeaf({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 12 C -12 6 -12 -8 0 -16 C 12 -8 12 6 0 12 Z" fill={GARNISH_COLORS.mint} />
      <path d="M0 9 L0 -12" stroke="#B9D9A6" strokeWidth="1.4" />
      <path d="M0 -2 L-6 -6 M0 2 L6 -2 M0 6 L-5 3" stroke="#B9D9A6" strokeWidth="1" opacity="0.8" />
    </g>
  );
}

function LavenderSprig({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 18 C -2 6 2 -6 4 -18" stroke={GARNISH_COLORS.leaf} strokeWidth="2" fill="none" />
      {[-12, -6, 0, 6, 12].map((offset, i) => (
        <g key={i}>
          <ellipse cx={offset % 2 ? 6 : -3} cy={offset} rx="3.4" ry="2" fill={GARNISH_COLORS.purple} transform={`rotate(${offset % 2 ? 32 : -32} ${offset % 2 ? 6 : -3} ${offset})`} />
          <circle cx={offset % 2 ? 5 : -2} cy={offset - 1.5} r="1.4" fill="#C1AAD1" opacity="0.8" />
        </g>
      ))}
    </g>
  );
}

function WaferShard({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-12 6 L4 -12 L15 -2 L2 12 Z" fill={GARNISH_COLORS.wafer} />
      <path d="M-6 2 L3 -6 M-1 6 L7 0 M2 10 L9 4" stroke="#A9763F" strokeWidth="1.2" />
    </g>
  );
}

function Cherry({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="9" rx="12" ry="4" fill="#000" opacity="0.22" />
      <circle cx="0" cy="0" r="10" fill={GARNISH_COLORS.cherry} />
      <circle cx="-3" cy="-3" r="3" fill="#B84A5C" opacity="0.7" />
      <path d="M0 -9 C 2 -18 10 -22 16 -24" stroke="#5E7A4A" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Almond({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="12" ry="4" fill="#000" opacity="0.2" />
      <path d="M0 -9 C 9 -8 10 3 0 9 C -10 3 -9 -8 0 -9 Z" fill={GARNISH_COLORS.nutLight} />
      <path d="M0 -7 C -3 0 -3 5 0 7" stroke="#B57F4C" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function MangoSlice({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-14 2 C -14 -10 0 -14 10 -9 C 15 -6 14 6 2 9 C -6 11 -14 9 -14 2 Z" fill={GARNISH_COLORS.mango} />
      <path d="M-9 2 C -9 -6 0 -9 7 -6 C 10 -4 9 4 1 6 C -5 7 -9 6 -9 2 Z" fill={GARNISH_COLORS.mangoLight} />
      <path d="M-6 2 C -2 0 2 1 5 3" stroke="#FFF3C8" strokeWidth="1.2" fill="none" opacity="0.8" />
    </g>
  );
}

function Blackcurrant({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <circle cx="-6" cy="0" r="6.5" fill="#43204B" />
      <circle cx="5" cy="3" r="6" fill="#5A2A62" />
      <circle cx="1" cy="-6" r="5.5" fill="#36173E" />
      <circle cx="-8" cy="-2" r="1.8" fill="#C7A5CE" opacity="0.7" />
    </g>
  );
}

function PassionFruit({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <circle cx="0" cy="0" r="15" fill="#7A2C3E" />
      <circle cx="0" cy="0" r="12" fill="#E7A63B" />
      <circle cx="0" cy="0" r="9" fill="#F4C964" opacity="0.9" />
      {Array.from({ length: 7 }).map((_, i) => {
        const angle = (i / 7) * Math.PI * 2;
        return <ellipse key={i} cx={Math.cos(angle) * 5} cy={Math.sin(angle) * 5} rx="1.8" ry="1.2" fill="#3A1D12" transform={`rotate(${(angle * 180) / Math.PI} ${Math.cos(angle) * 5} ${Math.sin(angle) * 5})`} />;
      })}
    </g>
  );
}

function MatchaMound({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="6" rx="18" ry="6" fill="#000" opacity="0.18" />
      <path d="M-16 5 C -14 -6 -4 -12 4 -10 C 14 -8 18 0 16 6 C 8 10 -8 10 -16 5 Z" fill={GARNISH_COLORS.matcha} />
      <path d="M-12 -1 C -6 -7 4 -8 10 -4" stroke="#A9C47A" strokeWidth="1.4" fill="none" />
      <circle cx="0" cy="-8" r="1.4" fill="#D4E5B0" />
    </g>
  );
}

function PistachioCluster({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Pistachio x={-8} y={2} rot={-18} />
      <Pistachio x={6} y={5} rot={14} />
      <Pistachio x={0} y={-8} rot={4} />
    </g>
  );
}

function CardamomPod({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 -12 C 8 -8 9 4 2 12 C -6 8 -8 -4 0 -12 Z" fill="#8FA463" />
      <path d="M1 -10 C 5 -4 5 4 2 9" stroke="#D4E0A6" strokeWidth="1.4" fill="none" />
      <path d="M0 -15 L0 -11" stroke="#5F7038" strokeWidth="2" />
    </g>
  );
}

function HoneyDrip({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-16 2 C -12 -8 -2 -10 4 -4 C 8 -10 18 -8 20 0 C 16 3 10 4 6 2 C 2 8 -8 8 -16 2 Z" fill={GARNISH_COLORS.honey} opacity="0.9" />
      <path d="M-8 0 C -4 -4 4 -4 8 -1" stroke="#FFF0BC" strokeWidth="1.4" fill="none" opacity="0.8" />
    </g>
  );
}

function Nib({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-6 -5 L3 -7 L7 0 L1 6 L-6 4 Z" fill="#4A2A1A" />
      <path d="M-3 -4 L2 -5 L4 0 L0 4 L-4 2 Z" fill="#6B4029" opacity="0.8" />
    </g>
  );
}

function BiscuitCrumb({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-7 -4 L5 -6 L8 4 L-4 7 Z" fill={GARNISH_COLORS.biscuit} />
      <circle cx="0" cy="0" r="1" fill="#8A5A2B" opacity="0.7" />
      <circle cx="3" cy="2" r="0.8" fill="#8A5A2B" opacity="0.7" />
    </g>
  );
}

function Strawberry({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 12 C -12 4 -12 -8 0 -10 C 12 -8 12 4 0 12 Z" fill={GARNISH_COLORS.berry} />
      <path d="M0 10 C -8 4 -8 -4 0 -7 C 8 -4 8 4 0 10 Z" fill={GARNISH_COLORS.berryLight} opacity="0.7" />
      <circle cx="-3" cy="1" r="0.9" fill="#F7DEC3" />
      <circle cx="3" cy="2" r="0.9" fill="#F7DEC3" />
      <circle cx="0" cy="6" r="0.9" fill="#F7DEC3" />
      <path d="M-7 -8 L0 -14 L7 -8 L0 -6 Z" fill={GARNISH_COLORS.leaf} />
    </g>
  );
}

function renderGarnish(motif) {
  switch (motif) {
    case 'salt':
      return (
        <g>
          <Salt x={118} y={205} s={1.3} rot={12} />
          <Salt x={292} y={196} s={1.1} rot={-20} />
          <Salt x={254} y={215} s={0.9} rot={36} />
          <Salt x={150} y={182} s={0.8} rot={8} />
          <Salt x={304} y={224} s={0.8} rot={52} />
        </g>
      );
    case 'berry':
      return (
        <g>
          <BerryCluster x={112} y={196} s={1.35} rotate={-14} />
          <BerryCluster x={288} y={207} s={1.05} rotate={18} />
          <BerryCluster x={258} y={172} s={0.75} rotate={40} />
        </g>
      );
    case 'hazelnut':
      return (
        <g>
          <Nut x={114} y={202} s={1.25} rot={-16} />
          <Nut x={292} y={196} s={1.1} rot={18} />
          <Nut x={268} y={219} s={0.9} rot={42} color={GARNISH_COLORS.nutLight} />
          <Nut x={146} y={222} s={0.8} rot={-38} />
        </g>
      );
    case 'cardamom':
      return (
        <g>
          <CardamomPod x={120} y={200} s={1.25} rot={-26} />
          <CardamomPod x={292} y={202} s={1.05} rot={22} />
          <CardamomPod x={264} y={175} s={0.8} rot={46} />
          <CardamomPod x={146} y={226} s={0.75} rot={-52} />
        </g>
      );
    case 'saffron':
      return (
        <g>
          <Saffron x={116} y={206} s={1.35} rot={-12} />
          <Saffron x={286} y={198} s={1.2} rot={14} />
          <PistachioCluster x={294} y={220} s={0.7} rot={12} />
          <Pistachio x={128} y={228} s={0.8} rot={-30} />
        </g>
      );
    case 'coffee':
      return (
        <g>
          <CoffeeBean x={112} y={204} s={1.25} rot={-22} />
          <CoffeeBean x={292} y={198} s={1.1} rot={16} />
          <CoffeeBean x={268} y={222} s={0.9} rot={44} />
          <CoffeeBean x={142} y={228} s={0.8} rot={-40} />
        </g>
      );
    case 'coconut':
      return (
        <g>
          <CoconutFlake x={112} y={204} s={1.25} rot={-18} />
          <CoconutFlake x={294} y={198} s={1.15} rot={16} />
          <CoconutFlake x={270} y={224} s={0.9} rot={44} />
          <CoconutFlake x={146} y={226} s={0.8} rot={-38} />
        </g>
      );
    case 'vanilla':
      return (
        <g>
          <VanillaPod x={114} y={206} s={1.15} rot={-18} />
          <VanillaPod x={294} y={200} s={1.05} rot={18} />
          <VanillaPod x={270} y={226} s={0.8} rot={58} />
        </g>
      );
    case 'caramel':
      return (
        <g>
          <CaramelDrizzle x={126} y={206} s={1.25} rot={-10} />
          <CaramelDrizzle x={286} y={200} s={1.05} rot={14} />
          <Salt x={158} y={218} s={0.9} rot={20} />
          <Salt x={298} y={224} s={0.8} rot={-24} />
        </g>
      );
    case 'tea':
      return (
        <g>
          <TeaLeaf x={116} y={204} s={1.25} rot={-16} />
          <TeaLeaf x={292} y={198} s={1.1} rot={18} />
          <TeaLeaf x={266} y={224} s={0.85} rot={44} />
        </g>
      );
    case 'citrus':
      return (
        <g>
          <Citrus x={112} y={202} s={1.1} rot={-12} />
          <Citrus x={296} y={208} s={0.85} rot={16} />
          <Citrus x={266} y={174} s={0.55} rot={34} />
        </g>
      );
    case 'passion':
      return (
        <g>
          <PassionFruit x={114} y={202} s={1.2} rot={-12} />
          <PassionFruit x={292} y={202} s={0.95} rot={16} />
          <RosePetal x={266} y={172} s={0.9} rot={28} />
          <RosePetal x={146} y={226} s={0.7} rot={-30} />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <Strawberry x={116} y={202} s={1.25} rot={-12} />
          <Strawberry x={292} y={200} s={1.05} rot={14} />
          <RosePetal x={266} y={172} s={0.9} rot={32} />
          <RosePetal x={146} y={226} s={0.75} rot={-26} />
        </g>
      );
    case 'pecan':
      return (
        <g>
          <Nut x={112} y={202} s={1.25} rot={-18} />
          <Nut x={294} y={198} s={1.1} rot={16} />
          <Nut x={268} y={224} s={0.9} rot={44} />
        </g>
      );
    case 'matcha':
      return (
        <g>
          <MatchaMound x={118} y={208} s={1.2} rot={-12} />
          <MatchaMound x={292} y={204} s={1} rot={12} />
          <Pistachio x={264} y={170} s={0.7} rot={28} />
        </g>
      );
    case 'mango':
      return (
        <g>
          <MangoSlice x={112} y={202} s={1.25} rot={-14} />
          <MangoSlice x={294} y={202} s={1.05} rot={16} />
          <PassionFruit x={266} y={226} s={0.6} rot={30} />
        </g>
      );
    case 'almond':
      return (
        <g>
          <Almond x={112} y={202} s={1.25} rot={-20} />
          <Almond x={294} y={200} s={1.1} rot={18} />
          <Almond x={266} y={224} s={0.9} rot={44} />
          <Salt x={150} y={218} s={0.85} rot={18} />
        </g>
      );
    case 'fig':
      return (
        <g>
          <Fig x={114} y={202} s={1.25} rot={-10} />
          <Fig x={294} y={200} s={1} rot={12} />
          <CinnamonStick x={266} y={176} s={0.8} rot={26} />
        </g>
      );
    case 'sesame':
      return (
        <g>
          <SesameSeed x={112} y={204} s={1.4} rot={-14} />
          <SesameSeed x={124} y={214} s={1.1} rot={26} />
          <SesameSeed x={284} y={198} s={1.4} rot={18} />
          <SesameSeed x={296} y={210} s={1.2} rot={-22} />
          <SesameSeed x={264} y={224} s={1.1} rot={44} />
          <SesameSeed x={146} y={226} s={1} rot={-38} />
          <SesameSeed x={276} y={182} s={0.9} rot={8} />
        </g>
      );
    case 'mint':
      return (
        <g>
          <MintLeaf x={114} y={200} s={1.15} rot={-18} />
          <MintLeaf x={294} y={200} s={1} rot={16} />
          <MintLeaf x={266} y={226} s={0.75} rot={40} />
        </g>
      );
    case 'blackcurrant':
      return (
        <g>
          <Blackcurrant x={114} y={202} s={1.3} rot={-12} />
          <Blackcurrant x={294} y={202} s={1.1} rot={16} />
          <TeaLeaf x={266} y={174} s={0.6} rot={28} />
        </g>
      );
    case 'wafer':
      return (
        <g>
          <WaferShard x={114} y={202} s={1.25} rot={-12} />
          <WaferShard x={294} y={202} s={1.05} rot={16} />
          <WaferShard x={266} y={224} s={0.85} rot={44} />
        </g>
      );
    case 'cherry':
      return (
        <g>
          <Cherry x={114} y={202} s={1.2} rot={-14} />
          <Cherry x={294} y={202} s={1} rot={14} />
          <Cherry x={266} y={176} s={0.65} rot={34} />
        </g>
      );
    case 'lavender':
      return (
        <g>
          <LavenderSprig x={114} y={204} s={1.2} rot={-24} />
          <LavenderSprig x={294} y={202} s={1.05} rot={22} />
          <HoneyDrip x={266} y={226} s={0.7} rot={12} />
        </g>
      );
    case 'pistachio':
      return (
        <g>
          <PistachioCluster x={124} y={204} s={1.05} rot={-10} />
          <PistachioCluster x={288} y={204} s={0.9} rot={16} />
          <Pistachio x={264} y={172} s={0.6} rot={30} />
        </g>
      );
    case 'rose':
      return (
        <g>
          <RosePetal x={116} y={202} s={1.15} rot={-24} />
          <RosePetal x={292} y={200} s={1} rot={26} />
          <BerryCluster x={268} y={224} s={0.65} rotate={16} />
        </g>
      );
    case 'biscuit':
      return (
        <g>
          <BiscuitCrumb x={114} y={204} s={1.2} rot={-14} />
          <BiscuitCrumb x={294} y={200} s={1.05} rot={18} />
          <BiscuitCrumb x={266} y={226} s={0.9} rot={44} />
          <BiscuitCrumb x={146} y={226} s={0.7} rot={-34} />
        </g>
      );
    case 'cocoa':
      return (
        <g>
          <Nib x={114} y={204} s={1.15} rot={-16} />
          <Nib x={294} y={200} s={1} rot={18} />
          <Nib x={266} y={224} s={0.85} rot={44} />
          <Salt x={148} y={218} s={0.7} rot={8} />
        </g>
      );
    case 'chilli':
      return (
        <g>
          <Chilli x={114} y={202} s={1.1} rot={-10} />
          <Chilli x={294} y={202} s={0.9} rot={18} />
          <Citrus x={266} y={174} s={0.5} rot={26} />
        </g>
      );
    case 'nib':
      return (
        <g>
          <Nib x={114} y={204} s={1.2} rot={-18} />
          <Nib x={294} y={200} s={1.05} rot={16} />
          <Nib x={266} y={224} s={0.9} rot={42} />
          <Nib x={146} y={226} s={0.75} rot={-36} />
        </g>
      );
    case 'gold':
      return (
        <g>
          <Salt x={114} y={204} s={1.2} rot={12} />
          <Salt x={294} y={200} s={1.05} rot={-18} />
          <Salt x={266} y={224} s={0.9} rot={36} />
          <Salt x={148} y={226} s={0.75} rot={-28} />
        </g>
      );
    default:
      return (
        <g>
          <Salt x={114} y={204} s={1.2} rot={12} />
          <Salt x={294} y={200} s={1.05} rot={-18} />
        </g>
      );
  }
}

/* ---------------------------- chocolate ------------------------------ */

function Truffle({ palette, uid }) {
  const { shellTop, shellBottom, accent, glow } = palette;
  return (
    <g>
      {/* back pieces */}
      <g opacity="0.9">
        <circle cx="152" cy="138" r="30" fill={`url(#${uid}-shellBack)`} />
        <circle cx="152" cy="138" r="30" fill={`url(#${uid}-dust)`} opacity="0.5" />
        <circle cx="252" cy="142" r="26" fill={`url(#${uid}-shellBack)`} />
      </g>

      {/* main truffle */}
      <circle cx="200" cy="150" r="55" fill={`url(#${uid}-shellMain)`} />
      <circle cx="200" cy="150" r="55" fill={`url(#${uid}-dust)`} />
      <ellipse cx="181" cy="128" rx="22" ry="12" fill={glow} opacity="0.3" transform="rotate(-28 181 128)" />
      <ellipse cx="178" cy="124" rx="9" ry="5" fill="#FFF8E7" opacity="0.55" transform="rotate(-28 178 124)" />
      <path d="M162 158 C 176 174 224 176 240 158" stroke={shellBottom} strokeWidth="2" fill="none" opacity="0.5" />

      {/* cocoa dust speckles */}
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const radius = 25 + (i % 4) * 6;
        return (
          <circle
            key={i}
            cx={200 + Math.cos(angle) * radius}
            cy={150 + Math.sin(angle) * radius}
            r={i % 3 === 0 ? 1.8 : 1.1}
            fill={i % 2 ? shellTop : accent}
            opacity={0.35 + (i % 3) * 0.12}
          />
        );
      })}
      <ellipse cx="200" cy="205" rx="60" ry="10" fill="#000" opacity="0.28" />
    </g>
  );
}

function Bonbon({ palette, uid }) {
  const { accent, glow } = palette;
  return (
    <g>
      {/* back bonbon */}
      <g transform="translate(252 138) scale(0.62)">
        <path d="M-58 38 C -58 -26 -30 -54 0 -54 C 30 -54 58 -26 58 38 Z" fill={`url(#${uid}-shellBack)`} />
        <ellipse cx="0" cy="38" rx="58" ry="11" fill="#000" opacity="0.3" />
        <path d="M-34 6 C -16 -20 12 -24 38 -6" stroke={accent} strokeWidth="2.4" fill="none" opacity="0.55" />
      </g>

      {/* main bonbon */}
      <path d="M142 184 C 142 116 166 86 200 86 C 234 86 258 116 258 184 Z" fill={`url(#${uid}-shellMain)`} />
      <ellipse cx="200" cy="184" rx="58" ry="12" fill={`url(#${uid}-shellBase)`} />
      <ellipse cx="200" cy="181" rx="58" ry="12" fill={`url(#${uid}-shellMain)`} />

      {/* painted gold swirls */}
      <path d="M152 156 C 168 124 214 118 246 140" stroke={accent} strokeWidth="2.6" fill="none" opacity="0.66" />
      <path d="M164 176 C 182 148 222 144 248 162" stroke={accent} strokeWidth="1.6" fill="none" opacity="0.42" />
      <path d="M176 104 C 190 100 206 100 218 106" stroke={glow} strokeWidth="1.5" fill="none" opacity="0.7" />
      {[
        [160, 166],
        [230, 128],
        [248, 172],
        [182, 120],
        [218, 160],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 2.4 : 3.1} fill={accent} opacity="0.75" />
      ))}

      <ellipse cx="177" cy="116" rx="16" ry="8" fill="#FFF8E7" opacity="0.4" transform="rotate(-24 177 116)" />
      <ellipse cx="200" cy="205" rx="62" ry="10" fill="#000" opacity="0.26" />
    </g>
  );
}

function ChocolateBar({ palette, uid }) {
  const { shell, shellTop, accent, glow } = palette;
  return (
    <g transform="translate(200 148) rotate(-7)">
      {/* shadow */}
      <rect x="-64" y="-78" width="132" height="164" rx="12" fill="#000" opacity="0.3" transform="translate(7 10)" />

      {/* main slab */}
      <rect x="-66" y="-82" width="132" height="164" rx="12" fill={`url(#${uid}-barShell)`} />
      <rect x="-66" y="-82" width="132" height="164" rx="12" fill="none" stroke={shellTop} strokeWidth="1" opacity="0.35" />

      {/* embossed squares */}
      {Array.from({ length: 4 }).map((_, row) =>
        Array.from({ length: 3 }).map((__, col) => {
          const x = -54 + col * 38;
          const y = -68 + row * 37;
          return (
            <g key={`${row}-${col}`}>
              <rect x={x} y={y} width="30" height="28" rx="4" fill={shell} />
              <rect x={x + 2} y={y + 2} width="26" height="24" rx="3" fill={shellTop} opacity="0.25" />
              <path d={`M${x + 4} ${y + 24} L${x + 4} ${y + 4} L${x + 26} ${y + 4}`} stroke={glow} strokeWidth="0.8" opacity="0.35" fill="none" />
            </g>
          );
        })
      )}

      {/* broken shard */}
      <g transform="translate(78 42) rotate(12)">
        <path d="M-14 18 L-20 -12 L4 -24 L26 -8 L20 16 Z" fill={`url(#${uid}-barShell)`} />
        <path d="M-20 -12 L4 -24 L26 -8" stroke={shellTop} strokeWidth="1" opacity="0.4" fill="none" />
      </g>

      <ellipse cx="0" cy="92" rx="74" ry="10" fill="#000" opacity="0.3" />
      <path d="M-54 -74 L-12 -78" stroke={accent} strokeWidth="1.6" opacity="0.5" />
      <circle cx="46" cy="62" r="3" fill={accent} opacity="0.55" />
    </g>
  );
}

function SpreadJar({ palette, uid }) {
  const { shell, accent, glow } = palette;
  return (
    <g>
      <ellipse cx="200" cy="246" rx="62" ry="12" fill="#000" opacity="0.3" />

      {/* jar body */}
      <rect x="148" y="112" width="104" height="126" rx="20" fill="#2A1A12" opacity="0.5" transform="translate(5 6)" />
      <rect x="148" y="112" width="104" height="126" rx="20" fill={`url(#${uid}-glass)`} />
      <rect x="148" y="112" width="104" height="126" rx="20" fill="none" stroke="#E9D8BE" strokeWidth="1.2" opacity="0.35" />

      {/* spread fill */}
      <rect x="154" y="144" width="92" height="88" rx="14" fill={`url(#${uid}-spreadFill)`} />
      <path d="M160 178 C 176 164 194 196 212 180 C 226 168 236 178 242 172" stroke={glow} strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M160 204 C 178 190 198 216 220 200 C 232 192 240 198 244 196" stroke={accent} strokeWidth="1.4" fill="none" opacity="0.4" />

      {/* label */}
      <rect x="164" y="160" width="72" height="54" rx="7" fill="#F5EBDC" opacity="0.95" />
      <rect x="168" y="164" width="64" height="46" rx="5" fill="none" stroke={accent} strokeWidth="1" opacity="0.8" />
      <path d="M200 174 C 192 178 190 188 198 192 C 206 190 208 180 200 174 Z" fill={shell} />
      <path d="M195 190 C 195 186 198 184 200 184 C 202 184 205 186 205 190" stroke={accent} strokeWidth="1.2" fill="none" />
      <path d="M180 198 L220 198" stroke={accent} strokeWidth="1" opacity="0.6" />
      <circle cx="200" cy="204" r="2" fill={accent} />

      {/* lid */}
      <rect x="142" y="96" width="116" height="26" rx="9" fill={`url(#${uid}-lid)`} />
      <rect x="142" y="96" width="116" height="9" rx="4.5" fill="#F0D28A" opacity="0.5" />
      <rect x="150" y="105" width="100" height="9" rx="4" fill="#7A5A1E" opacity="0.35" />
      <ellipse cx="200" cy="96" rx="50" ry="6" fill="#F3D996" opacity="0.7" />

      {/* glass highlight */}
      <path d="M160 128 L160 222" stroke="#FFF7E8" strokeWidth="5" opacity="0.16" strokeLinecap="round" />
      <path d="M234 130 L234 184" stroke="#FFF7E8" strokeWidth="2" opacity="0.14" strokeLinecap="round" />
    </g>
  );
}

/* ------------------------------- scene ------------------------------- */

function ChocolateScene({ product, detailed = false }) {
  const palette = paletteFor(product);
  const motif = MOTIF_BY_ID[product.id] || DEFAULT_MOTIF[product.format] || 'cocoa';
  const seed = hashString(product.id || product.name || 'cacao');
  const rand = seededRandom(seed);

  const sparkles = Array.from({ length: detailed ? 22 : 12 }).map(() => ({
    x: 24 + rand() * 352,
    y: 16 + rand() * 200,
    r: 0.7 + rand() * 1.8,
    o: 0.15 + rand() * 0.55,
  }));

  const { accent } = palette;
  const uid = `art-${String(product.id || 'piece').replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
      role="img"
      aria-label={`${product.name} — ${product.type} chocolate, ${product.cocoaPercent}% cacao from ${product.origin}`}
    >
      <defs>
        <radialGradient id={`${uid}-sceneBg`} cx="50%" cy="30%" r="78%">
          <stop offset="0%" stopColor={mix(accent, '#1A0F0A', 0.72)} />
          <stop offset="48%" stopColor={mix(accent, '#140A06', 0.88)} />
          <stop offset="100%" stopColor="#0C0604" />
        </radialGradient>
        <radialGradient id={`${uid}-spotlight`} cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="55%" stopColor={accent} stopOpacity="0.1" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shellMain`} cx="38%" cy="30%" r="78%">
          <stop offset="0%" stopColor={palette.shellTop} />
          <stop offset="46%" stopColor={palette.shell} />
          <stop offset="100%" stopColor={palette.shellBottom} />
        </radialGradient>
        <radialGradient id={`${uid}-shellBack`} cx="42%" cy="34%" r="75%">
          <stop offset="0%" stopColor={mix(palette.shell, '#FFF6E3', 0.22)} />
          <stop offset="100%" stopColor={palette.deep} />
        </radialGradient>
        <radialGradient id={`${uid}-shellBase`} cx="50%" cy="20%" r="80%">
          <stop offset="0%" stopColor={mix(palette.shell, '#FFF6E3', 0.16)} />
          <stop offset="100%" stopColor={palette.deep} />
        </radialGradient>
        <linearGradient id={`${uid}-barShell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.shellTop} />
          <stop offset="42%" stopColor={palette.shell} />
          <stop offset="100%" stopColor={palette.shellBottom} />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0DFC7" stopOpacity="0.28" />
          <stop offset="40%" stopColor="#8A6A4C" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#E7D2B4" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${uid}-spreadFill`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={mix(palette.shell, '#FFF6E3', 0.22)} />
          <stop offset="100%" stopColor={palette.deep} />
        </linearGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8C978" />
          <stop offset="55%" stopColor={mix(accent, '#C89B3C', 0.45)} />
          <stop offset="100%" stopColor="#7A5A1E" />
        </linearGradient>
        <radialGradient id={`${uid}-dust`} cx="48%" cy="36%" r="62%">
          <stop offset="60%" stopColor={palette.shell} stopOpacity="0" />
          <stop offset="88%" stopColor={palette.deep} stopOpacity="0.55" />
          <stop offset="100%" stopColor={palette.deep} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* backdrop */}
      <rect width="400" height="300" fill={`url(#${uid}-sceneBg)`} />
      <rect width="400" height="300" fill={`url(#${uid}-spotlight)`} />

      {/* art-deco frame */}
      <g opacity="0.55">
        <rect x="12" y="12" width="376" height="276" rx="3" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.55" />
        <rect x="18" y="18" width="364" height="264" rx="2" fill="none" stroke={accent} strokeWidth="0.4" strokeOpacity="0.28" />
        <path d="M12 40 L12 12 L40 12 M388 40 L388 12 L360 12 M12 260 L12 288 L40 288 M388 260 L388 288 L360 288" stroke={accent} strokeWidth="1.2" fill="none" strokeOpacity="0.85" />
      </g>

      {/* halo */}
      <g opacity="0.5">
        <circle cx="200" cy="140" r="108" fill="none" stroke={accent} strokeWidth="0.7" strokeDasharray="1 7" strokeOpacity="0.55" />
        <circle cx="200" cy="140" r="88" fill="none" stroke={accent} strokeWidth="0.5" strokeOpacity="0.35" />
        <path d="M200 32 L200 48 M200 232 L200 248 M92 140 L108 140 M292 140 L308 140" stroke={accent} strokeWidth="1" strokeOpacity="0.5" />
      </g>

      {/* gold dust */}
      <g>
        {sparkles.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 4 === 0 ? '#FFF7E4' : accent} opacity={s.o} />
        ))}
      </g>

      {/* pedestal / plate */}
      <ellipse cx="200" cy="222" rx="112" ry="22" fill={mix(palette.shell, '#000000', 0.55)} opacity="0.55" />
      <ellipse cx="200" cy="219" rx="92" ry="16" fill="none" stroke={accent} strokeWidth="0.8" strokeOpacity="0.35" />

      {/* chocolate + garnish */}
      <g className="art-piece">
        {product.format === 'bars' ? (
          <ChocolateBar palette={palette} uid={uid} />
        ) : product.format === 'spreads' ? (
          <SpreadJar palette={palette} uid={uid} />
        ) : product.format === 'bonbons' ? (
          <Bonbon palette={palette} uid={uid} />
        ) : (
          <Truffle palette={palette} uid={uid} />
        )}
        {renderGarnish(motif)}
      </g>

      {/* soft vignette */}
      <rect width="400" height="300" fill={`url(#${uid}-spotlight)`} opacity="0.35" />
      <rect width="400" height="300" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="14" />

      {/* tiny signature */}
      <g opacity="0.75">
        <path d="M186 286 L200 279 L214 286" stroke={accent} strokeWidth="0.8" fill="none" />
        <circle cx="200" cy="292" r="1.6" fill={accent} />
      </g>
    </svg>
  );
}

/* ----------------------------- component ----------------------------- */

export default function ChocolateArtwork({
  product,
  size = 'md',
  showNameOverlay = false,
  className = '',
}) {
  if (!product) return null;

  if (size === 'card') {
    return (
      <div
        className={`relative w-full h-56 sm:h-60 overflow-hidden bg-[#140A06] select-none ${className}`}
      >
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.045]">
          <ChocolateScene product={product} detailed />
        </div>

        {/* Vignette + scrim so the exact chocolate name stays legible */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_36%,transparent_38%,rgba(10,5,3,0.55)_100%)] pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0F0805] via-[#0F0805]/55 to-transparent pointer-events-none" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#1A0F0A]/80 backdrop-blur-sm border border-[#C89B3C]/45 text-[10px] font-bold uppercase tracking-wider text-[#E8D5A7]">
            {product.type} • {product.cocoaPercent}% Cacao
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#FBF7F2]/92 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-[#2C1810] capitalize">
            {product.format}
          </span>
        </div>

        {/* Exact chocolate name anchored directly on the artwork */}
        {showNameOverlay && (
          <div className="absolute bottom-0 left-0 right-0 p-4 pt-10">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-px w-7 bg-[#C89B3C]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C89B3C]">
                {product.origin}
              </span>
            </div>
            <h3
              className="font-display text-[22px] sm:text-2xl font-semibold text-[#FBF7F2] leading-[1.12] drop-shadow-sm"
              title={product.name}
            >
              {product.name}
            </h3>
          </div>
        )}
      </div>
    );
  }

  if (size === 'fill') {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#140A06] ${className}`}>
        <ChocolateScene product={product} />
        {showNameOverlay && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120905]/95 via-[#120905]/60 to-transparent px-2 py-1.5">
            <p className="text-[10px] font-semibold text-[#FBF7F2] leading-tight line-clamp-2">
              {product.name}
            </p>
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
      <ChocolateScene product={product} />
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
