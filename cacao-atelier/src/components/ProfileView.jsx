import React, { useState } from 'react';
import {
  Check,
  Heart,
  Leaf,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Star,
  ThermometerSun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useStore } from '../store/StoreContext';

const TASTE_OPTIONS = ['Fruity', 'Nutty', 'Smoky', 'Floral', 'Spiced', 'Caramel', 'Bold', 'Crunchy'];

export default function ProfileView() {
  const {
    state,
    setAuthModalOpen,
    signOutToGuest,
    activeDietary,
    updateDietaryPreferences,
    toggleTastePreference,
    addAddress,
    updateAddress,
    deleteAddress,
    cityWeatherData,
  } = useStore();

  const isCustomer = state.authMode === 'customer';
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [label, setLabel] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [pincode, setPincode] = useState('400050');
  const [occasion, setOccasion] = useState('Birthday');
  const [isDefault, setIsDefault] = useState(false);

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!label.trim() || !recipientName.trim() || !line1.trim()) return;
    addAddress({
      label: label.trim(),
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      city,
      pincode: pincode.trim() || '400001',
      occasion,
      isDefault,
    });
    setLabel('');
    setRecipientName('');
    setPhone('+91 ');
    setLine1('');
    setShowAddressForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Account Identity Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#3B2117] text-[#FBF7F2] p-6 sm:p-8 border border-[#C89B3C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C89B3C] font-semibold">
            <UserCheck className="w-4 h-4" />
            <span>{isCustomer ? 'Signed-In Customer Profile' : 'Guest Browsing Session'}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold">
            {isCustomer ? state.user?.name : 'Guest Chocolate Explorer'}
          </h1>
          <p className="text-xs sm:text-sm text-[#E8D5A7]/85">
            {isCustomer
              ? `${state.user?.email} • ${state.user?.phone} • Authenticated via ${state.user?.authMethod}`
              : 'Sign in to access your saved Gifting Book addresses, order history, and personal taste notes.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isCustomer ? (
            <button
              type="button"
              onClick={signOutToGuest}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Switch to Guest</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] text-sm font-semibold cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Allergy & Taste Preferences */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E6DACB] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-emerald-700" />
              <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                Dietary & Allergy Preferences
              </h2>
            </div>
            <p className="text-xs text-[#6B5344]">
              Enabled restrictions automatically filter the Catalog and Custom Gift Box Builder to safe selections.
            </p>

            <div className="space-y-2.5">
              {[
                {
                  key: 'nutFree',
                  title: 'Nut-Free Strict',
                  desc: 'Excludes hazelnuts, pistachios, almonds & pecans',
                },
                {
                  key: 'vegan',
                  title: '100% Vegan / Plant-Based',
                  desc: 'Dairy-free dark, coconut & oat ganaches only',
                },
                {
                  key: 'sugarFree',
                  title: 'Zero Added Sugar',
                  desc: 'Monk fruit & stevia-sweetened artisanal batches',
                },
              ].map((item) => {
                const enabled = activeDietary[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => updateDietaryPreferences({ [item.key]: !enabled })}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition cursor-pointer ${
                      enabled
                        ? 'bg-emerald-50 border-emerald-400'
                        : 'bg-[#FBF7F2] border-[#E5DACB] hover:border-[#C89B3C]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#21130D]">{item.title}</div>
                      <div className="text-xs text-[#6B5344]">{item.desc}</div>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                        enabled
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'bg-white border-[#CBBBA8]'
                      }`}
                    >
                      {enabled && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E6DACB] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#8F2D46]" />
              <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                Taste Profile Notes
              </h2>
            </div>
            {isCustomer ? (
              <div className="flex flex-wrap gap-2">
                {TASTE_OPTIONS.map((taste) => {
                  const selected = state.user?.tastePreferences?.includes(taste);
                  return (
                    <button
                      key={taste}
                      type="button"
                      onClick={() => toggleTastePreference(taste)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        selected
                          ? 'bg-[#2C1810] text-[#FBF7F2] border-[#2C1810]'
                          : 'bg-[#FBF7F2] text-[#5B4134] border-[#DCCFBE] hover:border-[#C89B3C]'
                      }`}
                    >
                      {taste}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#6B5344]">
                Sign in to save personal flavor notes for curated recommendations.
              </p>
            )}
          </div>
        </div>

        {/* Right: Saved Addresses & Gifting Book */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E6DACB] p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#C89B3C]" />
                <h2 className="font-display text-2xl font-semibold text-[#21130D]">
                  Saved Addresses & Gifting Book
                </h2>
              </div>
              <p className="text-xs text-[#6B5344] mt-0.5">
                Store multiple family & festive recipient addresses for 1-click weather-aware checkout.
              </p>
            </div>

            {isCustomer && (
              <button
                type="button"
                onClick={() => setShowAddressForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Recipient</span>
              </button>
            )}
          </div>

          {!isCustomer ? (
            <div className="p-8 rounded-2xl bg-[#FBF7F2] border border-dashed border-[#D8CBB8] text-center space-y-3">
              <p className="text-sm font-medium text-[#46281C]">
                Sign in to manage your Gifting Book of saved festive & birthday recipient addresses.
              </p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#C89B3C] text-[#1A0F0A] text-xs font-bold cursor-pointer"
              >
                Sign In to View Saved Addresses
              </button>
            </div>
          ) : (
            <>
              {showAddressForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="p-4 rounded-2xl bg-[#FBF7F2] border border-[#C89B3C]/50 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Address Label (e.g., Dad's Birthday — Pune)"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Recipient Full Name"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    />
                    <input
                      type="tel"
                      placeholder="Phone (+91 ...)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    />
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    >
                      <option value="Diwali">Diwali Gifting</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Anniversary">Anniversary</option>
                      <option value="Corporate">Corporate</option>
                      <option value="Self-Care">Self-Care</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Street Address, Apartment, Landmark"
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-center">
                    <select
                      value={city}
                      onChange={(e) => {
                        const selected = cityWeatherData.find((c) => c.city === e.target.value);
                        setCity(e.target.value);
                        if (selected) setPincode(`${selected.pincodePrefix}001`);
                      }}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    >
                      {cityWeatherData.map((c) => (
                        <option key={c.city} value={c.city}>
                          {c.city} ({c.tempC}°C)
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      placeholder="Pincode"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#DCCFBE] text-xs"
                    />

                    <label className="flex items-center gap-2 text-xs text-[#46281C] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDefault}
                        onChange={(e) => setIsDefault(e.target.checked)}
                      />
                      <span>Set as default</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-3.5 py-2 rounded-xl border border-[#DCCFBE] text-xs font-semibold text-[#5B4134] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#2C1810] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                    >
                      Save to Gifting Book
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {state.user?.savedAddresses?.map((addr) => {
                  const weather = cityWeatherData.find((c) => c.city === addr.city);
                  const tempC = weather?.tempC ?? 28;
                  return (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        addr.isDefault
                          ? 'bg-[#FBF7F2] border-[#C89B3C]'
                          : 'bg-white border-[#E6DACB]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-sm text-[#21130D]">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="px-2 py-0.5 rounded-full bg-[#C89B3C]/20 text-[#8C641D] text-[10px] font-bold inline-flex items-center gap-1">
                              <Star className="w-3 h-3 fill-current" /> Default
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-[#F3ECE3] text-[#5B4134] text-[10px] font-semibold">
                            {addr.occasion}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 ${
                              tempC > 25 ? 'bg-amber-100 text-amber-800' : 'bg-sky-50 text-sky-800'
                            }`}
                          >
                            <ThermometerSun className="w-3 h-3" /> {addr.city} • {tempC}°C
                          </span>
                        </div>
                        <div className="text-xs text-[#46281C]">
                          {addr.recipientName} • {addr.phone}
                        </div>
                        <div className="text-xs text-[#6B5344]">
                          {addr.line1}, {addr.city} {addr.pincode}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => updateAddress(addr.id, { isDefault: true })}
                            className="px-3 py-1.5 rounded-lg border border-[#DCCFBE] text-xs font-semibold text-[#46281C] hover:bg-[#F3ECE3] cursor-pointer"
                          >
                            Make Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          className="p-2 rounded-lg text-[#8B6D5C] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete address"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
