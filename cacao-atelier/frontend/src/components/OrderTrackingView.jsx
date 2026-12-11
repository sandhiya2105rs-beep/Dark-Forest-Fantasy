import React from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Snowflake,
  Truck,
} from 'lucide-react';
import { ORDER_STAGES } from '../data/seedData';
import { useStore } from '../store/StoreContext';

const STAGE_META = {
  'Order Confirmed': {
    icon: CheckCircle2,
    desc: 'Payment verified and artisanal batch tickets assigned in kitchen.',
  },
  'Chocolatier Packing': {
    icon: ChefHat,
    desc: 'Hand-packed in velvet-lined boxes with weather-calibrated insulation.',
  },
  'Cold-Chain Transit': {
    icon: Truck,
    desc: 'Dispatched inside temperature-controlled 16°C cold-chain courier.',
  },
  Delivered: {
    icon: PackageCheck,
    desc: 'Handed over safely to recipient in pristine tempered condition.',
  },
};

export default function OrderTrackingView() {
  const { state, activeOrderId, setActiveOrderId, toggleAdminView, setActiveTab } = useStore();

  const orders = state.orders || [];
  const selectedOrder = orders.find((o) => o.id === activeOrderId) || orders[0];

  if (!selectedOrder) {
    return (
      <div className="bg-white rounded-3xl border border-[#E6DACB] p-12 text-center space-y-4">
        <h2 className="font-display text-3xl text-[#21130D]">No orders placed yet</h2>
        <p className="text-sm text-[#6B5344]">
          Add chocolates or a custom gift box to your bag and place an order to see live cold-chain tracking.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className="px-5 py-2.5 rounded-xl bg-[#2C1810] text-[#FBF7F2] text-sm font-semibold cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const currentStageIdx = ORDER_STAGES.indexOf(selectedOrder.status);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#3B2117] text-[#FBF7F2] p-6 sm:p-8 border border-[#C89B3C]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C89B3C] font-semibold">
            <Snowflake className="w-4 h-4" />
            <span>Live Cold-Chain Telemetry</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">Order Tracking</h1>
          <p className="text-xs sm:text-sm text-[#E8D5A7]/85">
            Track your chocolates dynamically from Chocolatier Packing to Cold-Chain Transit and Delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleAdminView(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C89B3C]/20 hover:bg-[#C89B3C]/30 border border-[#C89B3C]/50 text-[#E8D5A7] text-xs font-semibold cursor-pointer self-start sm:self-auto"
        >
          <ShieldCheck className="w-4 h-4 text-[#C89B3C]" />
          <span>Advance Status in Admin View</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Order List */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E6DACB] p-4 shadow-sm space-y-3">
          <div className="px-2 pt-1 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#21130D]">
              Recent Orders ({orders.length})
            </h2>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {orders.map((ord) => {
              const selected = ord.id === selectedOrder.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setActiveOrderId(ord.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                    selected
                      ? 'bg-[#FBF7F2] border-[#C89B3C] ring-1 ring-[#C89B3C]'
                      : 'bg-white border-[#E6DACB] hover:border-[#C89B3C]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#21130D]">{ord.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ord.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ord.status === 'Cold-Chain Transit'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#5B4134] mt-1 truncate">
                    To: {ord.recipientName} • {ord.city}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#7D6353] mt-1.5">
                    <span>{ord.items.length} item(s)</span>
                    <span className="font-bold text-[#21130D]">₹{ord.total}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Step-by-Step Cold-Chain Progress Tracker */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl border border-[#E6DACB] p-6 shadow-sm space-y-6">
            {/* Order Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EFE6DA]">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-3xl font-semibold text-[#21130D]">
                    {selectedOrder.id}
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#2C1810] text-[#FBF7F2] text-xs font-semibold">
                    {selectedOrder.status}
                  </span>
                </div>
                <p className="text-xs text-[#6B5344] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C89B3C]" />
                  <span>
                    Recipient: <strong>{selectedOrder.recipientName}</strong> — {selectedOrder.deliveryAddress}
                  </span>
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-1">
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    selectedOrder.coldChainIncluded
                      ? 'bg-sky-50 border border-sky-200 text-sky-900'
                      : 'bg-[#F3ECE3] text-[#5B4134]'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>
                    {selectedOrder.coldChainIncluded
                      ? `16°C Cold-Chain Protected (${selectedOrder.city} ${selectedOrder.cityTempC}°C)`
                      : `Ambient Transit (${selectedOrder.city} ${selectedOrder.cityTempC}°C)`}
                  </span>
                </div>
                <div className="text-[11px] text-[#7D6353]">
                  Paid via {selectedOrder.paymentMethod}
                </div>
              </div>
            </div>

            {/* 4-Stage Progress Stepper */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {ORDER_STAGES.map((stage, idx) => {
                  const meta = STAGE_META[stage];
                  const Icon = meta.icon;
                  const completed = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  const timestamp = selectedOrder.stageTimestamps?.[stage];

                  return (
                    <div
                      key={stage}
                      className={`relative p-4 rounded-2xl border transition ${
                        isCurrent
                          ? 'bg-[#FBF7F2] border-[#C89B3C] ring-2 ring-[#C89B3C]/25 shadow-sm'
                          : completed
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-stone-50/70 border-[#E6DACB] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            isCurrent
                              ? 'bg-[#C89B3C] text-[#1A0F0A]'
                              : completed
                                ? 'bg-emerald-700 text-white'
                                : 'bg-stone-200 text-stone-500'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-bold text-[#7D6353]">
                          Step {idx + 1}/4
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#21130D]">{stage}</div>
                      <p className="text-[11px] text-[#6B5344] mt-1 leading-relaxed">{meta.desc}</p>
                      <div className="mt-2.5 pt-2 border-t border-black/5 flex items-center gap-1 text-[10px] font-semibold text-[#5B4134]">
                        <Clock className="w-3 h-3" />
                        <span>{timestamp || 'Pending'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Itemized Summary */}
            <div className="bg-[#FBF7F2] rounded-2xl border border-[#E6DACB] p-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B5344]">
                Order Contents & Totals
              </h3>
              <div className="space-y-2.5">
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 text-xs pb-2 border-b border-[#EFE6DA] last:border-b-0 last:pb-0"
                  >
                    <div>
                      <div className="font-semibold text-[#21130D]">
                        {item.qty} × {item.name}
                      </div>
                      {item.summary && <div className="text-[#6B5344] mt-0.5">{item.summary}</div>}
                      {item.giftMessage && (
                        <div className="italic text-[#46281C] mt-0.5">“{item.giftMessage}”</div>
                      )}
                    </div>
                    <div className="font-bold text-[#21130D] shrink-0">
                      ₹{item.unitPrice * item.qty}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#DFD2C1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B4134]">
                <div className="flex flex-wrap gap-3">
                  <span>Subtotal: ₹{selectedOrder.subtotal}</span>
                  {selectedOrder.discount > 0 && (
                    <span className="text-emerald-700 font-semibold">
                      Discount: -₹{selectedOrder.discount}
                    </span>
                  )}
                  <span>Cold-Pack: ₹{selectedOrder.coldPackFee}</span>
                  <span>Shipping: ₹{selectedOrder.shippingFee}</span>
                </div>
                <div className="text-base font-bold text-[#21130D]">
                  Total Paid: ₹{selectedOrder.total}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
