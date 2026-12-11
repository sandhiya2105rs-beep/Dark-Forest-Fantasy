import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Snowflake,
  Smartphone,
  Tag,
  ThermometerSun,
  Trash2,
  X,
} from 'lucide-react';
import { PROMO_CODES } from '../data/seedData';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

export default function CartCheckoutDrawer() {
  const { cartDrawerOpen } = useStore();
  if (!cartDrawerOpen) return null;
  return <CartCheckoutDrawerBody />;
}

function CartCheckoutDrawerBody() {
  const {
    state,
    setCartDrawerOpen,
    updateCartItemQty,
    removeCartItem,
    applyPromoCode,
    clearPromoCode,
    placeOrder,
    cityWeatherData,
    showToast,
  } = useStore();

  const isCustomer = state.authMode === 'customer';
  const savedAddresses = isCustomer ? state.user?.savedAddresses || [] : [];
  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || 'custom');
  const [recipientName, setRecipientName] = useState(defaultAddr?.recipientName || '');
  const [street, setStreet] = useState(defaultAddr?.line1 || '');
  const [city, setCity] = useState(defaultAddr?.city || 'Mumbai');
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '400050');

  const [liveWeatherMap, setLiveWeatherMap] = useState({});
  const [fetchingWeather, setFetchingWeather] = useState(false);

  // null = follow weather automatically (>25°C); boolean = explicit user choice
  const [coldPackOverride, setColdPackOverride] = useState(null);

  const [promoInput, setPromoInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('ananya@okhdfcbank');
  const [cardLast4, setCardLast4] = useState('4829');
  const [bankName, setBankName] = useState('HDFC Bank');

  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddressId(addrId);
    setColdPackOverride(null);
    if (addrId !== 'custom') {
      const found = savedAddresses.find((a) => a.id === addrId);
      if (found) {
        setRecipientName(found.recipientName);
        setStreet(found.line1);
        setCity(found.city);
        setPincode(found.pincode);
      }
    }
  };

  const cityInfo = useMemo(() => {
    const base = cityWeatherData.find((c) => c.city === city) || cityWeatherData[0];
    if (liveWeatherMap[city] !== undefined) {
      return {
        ...base,
        tempC: liveWeatherMap[city],
        condition: liveWeatherMap[city] > 25 ? 'Live Warm Weather' : 'Live Mild Weather',
        isLive: true,
      };
    }
    return base;
  }, [city, cityWeatherData, liveWeatherMap]);

  const isHotDestination = cityInfo.tempC > 25;
  const coldPackOptIn = coldPackOverride !== null ? coldPackOverride : isHotDestination;

  const handleFetchLiveWeather = async () => {
    setFetchingWeather(true);
    try {
      const resp = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${cityInfo.lat}&longitude=${cityInfo.lon}&current=temperature_2m`
      );
      if (!resp.ok) throw new Error('Weather API unavailable');
      const data = await resp.json();
      const temp = Math.round(data?.current?.temperature_2m);
      if (!Number.isNaN(temp)) {
        setLiveWeatherMap((prev) => ({ ...prev, [city]: temp }));
        setColdPackOverride(null);
        showToast(`Live temperature for ${city}: ${temp}°C`);
      }
    } catch {
      showToast(`Using local climate forecast for ${city}: ${cityInfo.tempC}°C`);
    } finally {
      setFetchingWeather(false);
    }
  };

  // Totals calculation
  const subtotal = state.cart.reduce((sum, item) => {
    if (item.kind === 'custom-box') return sum + item.unitPrice * item.qty;
    const product = state.products.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

  const promo = state.appliedPromo ? PROMO_CODES[state.appliedPromo] : null;
  let discount = 0;
  if (promo && promo.type === 'percent' && subtotal >= promo.minOrder) {
    discount = Math.round((subtotal * promo.value) / 100);
  }
  const freeShipPromo = promo?.type === 'freeship';
  const shippingFee = subtotal === 0 || freeShipPromo || subtotal >= 1800 ? 0 : 75;
  const coldPackFee = subtotal === 0 || !coldPackOptIn || freeShipPromo ? 0 : 149;
  const total = Math.max(0, subtotal - discount + shippingFee + coldPackFee);

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (state.cart.length === 0) return;

    const finalName = recipientName.trim() || 'Guest Recipient';
    const finalStreet = street.trim() || '42 MG Road';
    const fullAddress = `${finalStreet}, ${city} ${pincode}`;

    const paymentLabel =
      paymentMethod === 'upi'
        ? `UPI (${upiId || 'customer@upi'})`
        : paymentMethod === 'card'
          ? `Card (•••• ${cardLast4 || '4829'})`
          : paymentMethod === 'netbanking'
            ? `Net Banking (${bankName})`
            : 'Cash on Delivery (COD)';

    placeOrder({
      recipientName: finalName,
      deliveryAddress: fullAddress,
      city,
      cityTempC: cityInfo.tempC,
      coldChainIncluded: coldPackOptIn,
      paymentMethod: paymentLabel,
      subtotal,
      discount,
      coldPackFee,
      shippingFee,
      total,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#120905]/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-[#FBF7F2] h-full flex flex-col shadow-2xl border-l border-[#C89B3C]/30">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#1A0F0A] text-[#FBF7F2] flex items-center justify-between border-b border-[#C89B3C]/30">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C89B3C]" />
            <div>
              <h2 className="font-display text-2xl font-semibold leading-none">
                Your Chocolatier Bag
              </h2>
              <p className="text-[11px] text-[#E8D5A7]/80 mt-0.5">
                Weather-aware cold-chain checkout
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-2 rounded-lg text-[#E8D5A7] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {state.cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EFE6DA] flex items-center justify-center text-[#8C641D]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-display text-2xl text-[#21130D]">Your bag is empty</h3>
              <p className="text-xs text-[#6B5344] max-w-xs mx-auto">
                Explore single-origin bars and truffles, or curate a custom 6, 12, or 24-piece gift box.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {state.cart.map((item) => {
                  if (item.kind === 'custom-box') {
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-white border border-[#C89B3C]/45 shadow-sm space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C641D]">
                              Custom Curated Box
                            </span>
                            <h4 className="font-display text-lg font-semibold text-[#21130D]">
                              {item.name}
                            </h4>
                            <p className="text-xs text-[#6B5344]">
                              {item.cardStyle} • {item.ribbonStyle}
                            </p>
                            {item.giftMessage && (
                              <p className="text-[11px] italic text-[#46281C] mt-1 bg-[#FBF7F2] px-2.5 py-1 rounded-lg border border-[#EFE6DA]">
                                “{item.giftMessage}”
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.id)}
                            className="p-1.5 text-[#8B6D5C] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#F0E6D8]">
                          <div className="flex items-center border border-[#DCCFBE] rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.id, -1)}
                              className="p-1.5 hover:bg-[#F3ECE3] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-bold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.id, 1)}
                              className="p-1.5 hover:bg-[#F3ECE3] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-sm font-bold text-[#21130D]">
                            ₹{item.unitPrice * item.qty}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  const product = state.products.find((p) => p.id === item.productId);
                  if (!product) return null;

                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-white border border-[#E6DACB] flex items-center gap-3.5"
                    >
                      <ChocolateArtwork product={product} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-[#21130D] truncate">
                          {product.name}
                        </div>
                        <div className="text-[11px] text-[#6B5344]">
                          ₹{product.price} each • {product.stock} in batch
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border border-[#DCCFBE] rounded-lg">
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.id, -1)}
                              className="p-1 hover:bg-[#F3ECE3] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartItemQty(item.id, 1)}
                              className="p-1 hover:bg-[#F3ECE3] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item.id)}
                            className="p-1 text-[#8B6D5C] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-sm font-bold text-[#21130D]">
                        ₹{product.price * item.qty}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Box */}
              <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6B5344] inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#C89B3C]" />
                    Promo Code
                  </span>
                  <span className="text-[11px] text-[#8B6D5C]">
                    Try: <code className="font-semibold text-[#2C1810]">COCOA10</code>,{' '}
                    <code className="font-semibold text-[#2C1810]">FESTIVE15</code>,{' '}
                    <code className="font-semibold text-[#2C1810]">FREESHIP</code>
                  </span>
                </div>
                {state.appliedPromo ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <span className="font-semibold inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      {state.appliedPromo} applied ({PROMO_CODES[state.appliedPromo]?.label})
                    </span>
                    <button
                      type="button"
                      onClick={clearPromoCode}
                      className="text-emerald-800 underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (applyPromoCode(promoInput)) setPromoInput('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2C1810] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Delivery Address + Weather-Aware Shipping */}
              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                    Delivery Recipient & Location
                  </h3>

                  {isCustomer && savedAddresses.length > 0 && (
                    <select
                      value={selectedAddressId}
                      onChange={(e) => handleSelectSavedAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#C89B3C]/60 text-xs font-semibold text-[#21130D]"
                    >
                      {savedAddresses.map((addr) => (
                        <option key={addr.id} value={addr.id}>
                          {addr.label} — {addr.recipientName} ({addr.city})
                        </option>
                      ))}
                      <option value="custom">+ Enter a different recipient address</option>
                    </select>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Recipient Name"
                      className="px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="Pincode (e.g., 302001)"
                      className="px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Street Address, House/Apt No."
                    className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                  />

                  <div className="flex items-center gap-2">
                    <select
                      value={city}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCity(val);
                        setColdPackOverride(null);
                        const match = cityWeatherData.find((c) => c.city === val);
                        if (match) setPincode(`${match.pincodePrefix}001`);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-medium"
                    >
                      {cityWeatherData.map((c) => (
                        <option key={c.city} value={c.city}>
                          {c.city}, {c.state} ({c.tempC}°C)
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleFetchLiveWeather}
                      disabled={fetchingWeather}
                      title="Refresh live temperature via Open-Meteo"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F3ECE3] hover:bg-[#E8DDD0] text-[11px] font-semibold text-[#46281C] cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${fetchingWeather ? 'animate-spin' : ''}`} />
                      <span>Live Temp</span>
                    </button>
                  </div>

                  {/* Weather-Aware Cold Pack Add-on */}
                  <div
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      isHotDestination
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-sky-50/70 border-sky-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        {isHotDestination ? (
                          <ThermometerSun className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        ) : (
                          <Snowflake className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="text-xs font-bold text-[#21130D]">
                            {city} Forecast: {cityInfo.tempC}°C ({cityInfo.condition})
                          </div>
                          <div className="text-[11px] text-[#5B4134] mt-0.5">
                            {isHotDestination
                              ? 'Temp exceeds 25°C — Insulated Thermal Box + Gel Ice Packs auto-added to prevent cocoa butter bloom.'
                              : 'Cool transit weather — Insulated cooling is optional for this destination.'}
                          </div>
                        </div>
                      </div>

                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#21130D] shrink-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={coldPackOptIn}
                          onChange={(e) => setColdPackOverride(e.target.checked)}
                        />
                        <span>{freeShipPromo ? 'Free' : '₹149'}</span>
                      </label>
                    </div>

                    {isHotDestination && !coldPackOptIn && (
                      <div className="flex items-center gap-1.5 text-[11px] text-red-700 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Melt-risk waiver: Chocolates ship without cold-pack insulation.</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Gateway */}
                <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                    Payment Gateway
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'upi', label: 'UPI', icon: Smartphone },
                      { id: 'card', label: 'Cards', icon: CreditCard },
                      { id: 'netbanking', label: 'Net Banking', icon: Building2 },
                      { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
                    ].map((pm) => {
                      const Icon = pm.icon;
                      const active = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-[#2C1810] text-[#FBF7F2] border-[#2C1810]'
                              : 'bg-[#FBF7F2] text-[#46281C] border-[#DCCFBE]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-[11px]">{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'upi' && (
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Enter UPI ID (e.g., name@okhdfcbank)"
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                    />
                  )}
                  {paymentMethod === 'card' && (
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        defaultValue="4532 •••• •••• 4829"
                        onChange={(e) => setCardLast4(e.target.value.slice(-4))}
                        className="col-span-2 px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                      />
                      <input
                        type="text"
                        defaultValue="09/29"
                        className="px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                      />
                    </div>
                  )}
                  {paymentMethod === 'netbanking' && (
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
                    >
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                    </select>
                  )}
                  {paymentMethod === 'cod' && (
                    <p className="text-[11px] text-[#6B5344]">
                      Pay via cash or UPI scan upon cold-chain doorstep delivery.
                    </p>
                  )}
                </div>
              </form>
            </>
          )}
        </div>

        {/* Sticky Order Summary Footer */}
        {state.cart.length > 0 && (
          <div className="p-5 bg-white border-t border-[#E6DACB] space-y-3 shadow-inner">
            <div className="space-y-1 text-xs text-[#5B4134]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#21130D]">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Promo Discount ({state.appliedPromo})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Insulated Cold-Chain Pack</span>
                <span className="font-semibold text-[#21130D]">
                  {coldPackOptIn ? (coldPackFee === 0 ? 'Complimentary' : `₹${coldPackFee}`) : 'Waived'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Express Delivery {subtotal >= 1800 && '(Free ₹1,800+)'}</span>
                <span className="font-semibold text-[#21130D]">
                  {shippingFee === 0 ? 'Free' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#21130D] pt-2 border-t border-[#EFE6DA]">
                <span>Total Payable</span>
                <span>₹{total}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3.5 rounded-xl bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] font-semibold text-sm shadow-lg transition cursor-pointer"
            >
              Place Order & Track Live • ₹{total}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
