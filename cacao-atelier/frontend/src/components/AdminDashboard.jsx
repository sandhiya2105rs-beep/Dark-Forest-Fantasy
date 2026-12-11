import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  Minus,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Snowflake,
  Trash2,
  Truck,
} from 'lucide-react';
import { ORDER_STAGES } from '../data/seedData';
import { useStore } from '../store/StoreContext';
import ChocolateArtwork from './ChocolateArtwork';

export default function AdminDashboard() {
  const {
    state,
    adjustProductStock,
    restockProductBatch,
    restockAllLowInventory,
    updateOrderStatus,
    toggleAdminView,
    setActiveTab,
    setActiveOrderId,
    resetDemoData,
    addBackendProduct,
    deleteBackendProduct,
  } = useStore();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Truffles');
  const [newCocoa, setNewCocoa] = useState(72);
  const [newPrice, setNewPrice] = useState(175);
  const [newStock, setNewStock] = useState(25);
  const [newImage, setNewImage] = useState('/images/dark-truffle.jpg');

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const ok = await addBackendProduct({
      title: newTitle.trim(),
      category: newCategory,
      cocoa_percent: Number(newCocoa),
      price: Number(newPrice),
      stock: Number(newStock),
      image_url: newImage,
    });
    if (ok) {
      setNewTitle('');
      setShowAddForm(false);
    }
  };

  const [adminTab, setAdminTab] = useState('inventory'); // 'inventory' | 'orders'
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'low' | 'out'
  const [search, setSearch] = useState('');

  const lowStockProducts = useMemo(
    () => state.products.filter((p) => p.stock <= p.lowStockThreshold),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (stockFilter === 'low' && (p.stock <= 0 || p.stock > p.lowStockThreshold)) return false;
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (q && !`${p.name} ${p.origin} ${p.format} ${p.type}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.products, stockFilter, search]);

  const totalRevenue = state.orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = state.orders.filter((o) => o.status !== 'Delivered').length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#1A0F0A] text-[#FBF7F2] p-6 sm:p-8 border border-[#C89B3C]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#C89B3C] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Chocolatier Operations Console (/admin)</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Admin Inventory & Orders View
          </h1>
          <p className="text-xs sm:text-sm text-[#E8D5A7]/85">
            Monitor batch stock levels, restock low-inventory chocolate varieties, and update cold-chain order statuses in real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
          <button
            type="button"
            onClick={() => toggleAdminView(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] text-xs font-bold cursor-pointer"
          >
            <span>Return to Storefront</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#6B5344] font-semibold">
            <span>Total Order Revenue</span>
            <IndianRupee className="w-4 h-4 text-[#C89B3C]" />
          </div>
          <div className="text-2xl font-bold text-[#21130D] mt-1">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#7D6353] mt-0.5">Across {state.orders.length} orders</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#6B5344] font-semibold">
            <span>Active Fulfillments</span>
            <Truck className="w-4 h-4 text-sky-700" />
          </div>
          <div className="text-2xl font-bold text-[#21130D] mt-1">{activeOrdersCount}</div>
          <div className="text-[11px] text-[#7D6353] mt-0.5">Pending cold-chain delivery</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#6B5344] font-semibold">
            <span>Low-Inventory Batches</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{lowStockProducts.length}</div>
          <div className="text-[11px] text-[#7D6353] mt-0.5">At or below batch threshold</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6DACB] p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-[#6B5344] font-semibold">
            <span>Total Catalog SKUs</span>
            <Boxes className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-[#21130D] mt-1">{state.products.length}</div>
          <div className="text-[11px] text-[#7D6353] mt-0.5">
            {state.products.reduce((s, p) => s + p.stock, 0)} total units in cold room
          </div>
        </div>
      </section>

      {/* Admin View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-[#EFE6DA] border border-[#D8CBB8]">
          <button
            type="button"
            onClick={() => setAdminTab('inventory')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              adminTab === 'inventory'
                ? 'bg-[#2C1810] text-[#FBF7F2] shadow-sm'
                : 'text-[#5B4134] hover:text-[#21130D]'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Inventory & Batch Restock ({lowStockProducts.length} low)</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('orders')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              adminTab === 'orders'
                ? 'bg-[#2C1810] text-[#FBF7F2] shadow-sm'
                : 'text-[#5B4134] hover:text-[#21130D]'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Customer Orders ({state.orders.length})</span>
          </button>
        </div>

        {adminTab === 'inventory' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] text-xs font-bold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Chocolate</span>
            </button>
            {lowStockProducts.length > 0 && (
              <button
                type="button"
                onClick={restockAllLowInventory}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Restock All Low Batches (+25 each)</span>
              </button>
            )}
          </div>
        )}
      </div>

      {adminTab === 'inventory' && showAddForm && (
        <form
          onSubmit={handleAddProduct}
          className="bg-white rounded-2xl border border-[#C89B3C] p-5 shadow-sm grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-[#46281C] mb-1">Product Name</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Wayanad 75% Pepper Truffle"
              className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#46281C] mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
            >
              <option value="Truffles">Truffles</option>
              <option value="Bonbons">Bonbons</option>
              <option value="Bars">Bars</option>
              <option value="Spreads">Spreads</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#46281C] mb-1">Cocoa % / Price ₹</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={newCocoa}
                onChange={(e) => setNewCocoa(e.target.value)}
                className="w-1/2 px-2 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
              />
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-1/2 px-2 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#46281C] mb-1">Stock / Image</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="w-1/3 px-2 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
              />
              <select
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                className="w-2/3 px-2 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
              >
                <option value="/images/dark-truffle.jpg">Dark Truffle</option>
                <option value="/images/hazelnut-bonbon.jpg">Hazelnut Bonbon</option>
                <option value="/images/ruby-berry.jpg">Ruby Berry</option>
                <option value="/images/white-saffron.jpg">White Saffron</option>
                <option value="/images/citrus-matcha.jpg">Citrus Matcha</option>
                <option value="/images/dark-bar.jpg">Dark Bar</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] text-xs font-bold cursor-pointer"
          >
            Save to SQLite
          </button>
        </form>
      )}

      {/* INVENTORY MANAGEMENT VIEW */}
      {adminTab === 'inventory' ? (
        <div className="bg-white rounded-3xl border border-[#E6DACB] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#8B6D5C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search variety, origin, format..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              {[
                { id: 'all', label: `All (${state.products.length})` },
                { id: 'low', label: `Low Stock (${lowStockProducts.filter((p) => p.stock > 0).length})` },
                { id: 'out', label: `Out of Stock (${state.products.filter((p) => p.stock === 0).length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStockFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    stockFilter === f.id
                      ? 'bg-[#2C1810] text-[#FBF7F2] border-[#2C1810]'
                      : 'bg-[#FBF7F2] text-[#5B4134] border-[#DCCFBE]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE6DA] text-[11px] uppercase tracking-wider text-[#7D6353]">
                  <th className="py-3 px-3">Chocolate Variety</th>
                  <th className="py-3 px-3">Category & Origin</th>
                  <th className="py-3 px-3">Unit Price</th>
                  <th className="py-3 px-3">Batch Status</th>
                  <th className="py-3 px-3 text-right">Stock Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4ECE1] text-sm">
                {filteredProducts.map((product) => {
                  const isOut = product.stock <= 0;
                  const isLow = product.stock > 0 && product.stock <= product.lowStockThreshold;
                  return (
                    <tr key={product.id} className="hover:bg-[#FBF7F2]/70">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <ChocolateArtwork product={product} size="sm" />
                          <div>
                            <div className="font-semibold text-[#21130D]">{product.name}</div>
                            <div className="text-[11px] text-[#6B5344] capitalize">
                              {product.format} • {product.cocoaPercent}% cacao
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-[#5B4134]">
                        <div className="font-semibold">{product.type}</div>
                        <div className="text-[11px] text-[#7D6353]">{product.origin}</div>
                      </td>
                      <td className="py-3 px-3 text-xs font-bold text-[#21130D]">₹{product.price}</td>
                      <td className="py-3 px-3">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold">
                            Out of Stock (0)
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Low: {product.stock}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {product.stock} units
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustProductStock(product.id, -1)}
                            className="p-1.5 rounded-lg border border-[#DCCFBE] bg-white hover:bg-[#F3ECE3] cursor-pointer"
                            title="Decrease by 1"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustProductStock(product.id, 1)}
                            className="p-1.5 rounded-lg border border-[#DCCFBE] bg-white hover:bg-[#F3ECE3] cursor-pointer"
                            title="Increase by 1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => restockProductBatch(product.id, 25)}
                            className="px-3 py-1.5 rounded-lg bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] text-xs font-semibold cursor-pointer"
                          >
                            Restock +25
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBackendProduct(product)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* INCOMING ORDERS MANAGEMENT VIEW */
        <div className="space-y-4">
          {state.orders.map((order) => {
            const currentIdx = ORDER_STAGES.indexOf(order.status);
            const nextStage = currentIdx < ORDER_STAGES.length - 1 ? ORDER_STAGES[currentIdx + 1] : null;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-[#E6DACB] p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EFE6DA]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-2xl font-semibold text-[#21130D]">
                        {order.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'Cold-Chain Transit'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {order.status}
                      </span>
                      {order.coldChainIncluded && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-xs font-semibold">
                          <Snowflake className="w-3 h-3" /> Cold-Pack ({order.cityTempC}°C)
                        </span>
                      )}
                      {order.isGuest && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F3ECE3] text-[#6B5344] text-[10px] font-bold">
                          Guest Order
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#5B4134]">
                      Customer: <strong>{order.customerName}</strong> • Recipient:{' '}
                      <strong>{order.recipientName}</strong> ({order.deliveryAddress})
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {nextStage && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, nextStage)}
                        className="px-4 py-2 rounded-xl bg-[#C89B3C] hover:bg-[#D8AC4D] text-[#1A0F0A] text-xs font-bold shadow-sm cursor-pointer"
                      >
                        Advance to: {nextStage} →
                      </button>
                    )}

                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#FBF7F2] border border-[#DCCFBE] text-xs font-semibold text-[#21130D]"
                    >
                      {ORDER_STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveOrderId(order.id);
                        toggleAdminView(false);
                        setActiveTab('tracking');
                      }}
                      className="px-3 py-2 rounded-xl border border-[#DCCFBE] hover:bg-[#F3ECE3] text-xs font-semibold text-[#46281C] cursor-pointer"
                    >
                      View Tracker
                    </button>
                  </div>
                </div>

                {/* Items */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5B4134]">
                  <div className="space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx}>
                        <span className="font-semibold text-[#21130D]">
                          {item.qty} × {item.name}
                        </span>
                        {item.summary && <span className="text-[#7D6353]"> — {item.summary}</span>}
                      </div>
                    ))}
                  </div>
                  <div className="text-right">
                    <div className="text-base font-bold text-[#21130D]">₹{order.total}</div>
                    <div className="text-[11px] text-[#7D6353]">{order.paymentMethod}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
