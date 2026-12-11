import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  BOX_TIERS,
  CARD_STYLES,
  CITY_WEATHER_DATA,
  DEFAULT_USER,
  ORDER_STAGES,
  PROMO_CODES,
  RIBBON_STYLES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SUBSCRIPTION,
  SUBSCRIPTION_TIERS,
} from '../data/seedData';

const STORAGE_KEY = 'cacao_atelier_state_v1';
const API_BASE = 'http://localhost:5000';
const ADMIN_KEY = 'cacao-admin-2026';
const CART_SESSION_KEY = 'cacao-default-session';

const StoreContext = createContext(null);

function formatNowLabel() {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[now.getMonth()];
  let hours = now.getHours();
  const mins = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month}, ${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
}

function getInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
        const imageById = new Map(SEED_PRODUCTS.map((sp) => [sp.id, sp.imageUrl]));
        return {
          ...parsed,
          products: parsed.products.map((p) => ({
            ...p,
            imageUrl: imageById.get(p.id) || p.imageUrl || '/images/dark-truffle.jpg',
          })),
        };
      }
    }
  } catch {
    // Fallback to seed state if localStorage is corrupted
  }

  return {
    products: SEED_PRODUCTS,
    orders: SEED_ORDERS,
    cart: [],
    appliedPromo: null,
    authMode: 'guest', // 'guest' | 'customer'
    hasChosenEntry: false,
    user: DEFAULT_USER,
    guestDietary: { nutFree: false, vegan: false, sugarFree: false },
    subscription: SEED_SUBSCRIPTION,
  };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(getInitialState);
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.pathname === '/admin');
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'builder' | 'tracking' | 'subscription' | 'profile'
  const [authModalOpen, setAuthModalOpen] = useState(() => !getInitialState().hasChosenEntry);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [activeOrderId, setActiveOrderId] = useState(() => getInitialState().orders[0]?.id || null);
  const [dietarySafeMode, setDietarySafeMode] = useState(true);
  const [toast, setToast] = useState(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const fetchBackendItems = async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/items`);
      if (!resp.ok) throw new Error(`Backend responded with HTTP ${resp.status}`);
      const apiItems = await resp.json();
      if (!Array.isArray(apiItems)) throw new Error('Unexpected response format from /api/items');

      setState((prev) => {
        const byTitle = new Map(prev.products.map((p) => [p.name.toLowerCase(), p]));
        const synced = [...prev.products];

        apiItems.forEach((item) => {
          const key = (item.title || '').trim().toLowerCase();
          const existing = byTitle.get(key);
          if (existing) {
            const idx = synced.findIndex((p) => p.id === existing.id);
            if (idx !== -1) {
              synced[idx] = {
                ...synced[idx],
                backendId: item.id,
                price: item.price ?? synced[idx].price,
                cocoaPercent: item.cocoa_percent ?? synced[idx].cocoaPercent,
              };
            }
          } else {
            const fmt = (item.category || 'truffles').toLowerCase();
            synced.unshift({
              id: `api-${item.id}`,
              backendId: item.id,
              name: item.title,
              subtitle: `Freshly synced from backend database (${item.category || 'Artisanal'})`,
              type: (item.cocoa_percent || 70) >= 65 ? 'Dark' : 'Milk',
              cocoaPercent: item.cocoa_percent || 70,
              format: ['truffles', 'bonbons', 'bars', 'spreads'].includes(fmt) ? fmt : 'truffles',
              origin: 'Idukki, India',
              price: item.price || 165,
              stock: 25,
              lowStockThreshold: 10,
              dietary: { nutFree: true, vegan: false, sugarFree: false },
              allergens: ['Dairy'],
              flavorProfiles: ['Roasted', 'Balanced'],
              tastingNotes: 'Small-batch artisanal creation loaded from SQLite backend.',
              ingredients: ['Single-Origin Cacao', 'Cocoa Butter', 'Raw Cane Sugar'],
              occasions: ['Diwali', 'Birthday', 'Self-Care'],
              pairings: ['Single-Origin Filter Coffee'],
              swatchColor: '#2B1710',
              accentColor: '#C89B3C',
              imageUrl: '/images/dark-truffle.jpg',
            });
          }
        });

        return { ...prev, products: synced };
      });
      setBackendConnected(true);
    } catch (err) {
      setProductsError(err.message || 'Unable to reach backend API');
      setBackendConnected(false);
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    fetchBackendItems();
    fetch(`${API_BASE}/api/orders`)
      .then((r) => (r.ok ? r.json() : null))
      .then((dbOrders) => {
        if (Array.isArray(dbOrders) && dbOrders.length > 0) {
          setState((prev) => {
            const seen = new Set(dbOrders.map((o) => o.id));
            const merged = [...dbOrders, ...prev.orders.filter((o) => !seen.has(o.id))];
            return { ...prev, orders: merged };
          });
        }
      })
      .catch(() => {});
  }, []);

  // Sync cart to SQLite backend
  useEffect(() => {
    fetch(`${API_BASE}/api/cart/${CART_SESSION_KEY}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: state.cart }),
    }).catch(() => {});
  }, [state.cart]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync across tabs if user opens /admin in another tab
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname === '/admin');
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((current) => (current && Date.now() - current.id >= 2900 ? null : current));
    }, 3100);
  };

  const toggleAdminView = (forceAdmin) => {
    const next = typeof forceAdmin === 'boolean' ? forceAdmin : !isAdminRoute;
    setIsAdminRoute(next);
    const targetPath = next ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  // Effective dietary restrictions (only active if signed in or guest opted in)
  const activeDietary = useMemo(() => {
    if (state.authMode === 'customer' && state.user) {
      return state.user.dietaryPreferences;
    }
    return state.guestDietary;
  }, [state.authMode, state.user, state.guestDietary]);

  const hasActiveDietaryRestrictions = Boolean(
    activeDietary.nutFree || activeDietary.vegan || activeDietary.sugarFree
  );

  const isProductSafeForUser = (product) => {
    if (activeDietary.nutFree && !product.dietary.nutFree) return false;
    if (activeDietary.vegan && !product.dietary.vegan) return false;
    if (activeDietary.sugarFree && !product.dietary.sugarFree) return false;
    return true;
  };

  // Auth Actions
  const continueAsGuest = () => {
    setState((prev) => ({
      ...prev,
      authMode: 'guest',
      hasChosenEntry: true,
    }));
    setAuthModalOpen(false);
    showToast('Browsing as Guest — sign in anytime for saved addresses & preferences.');
  };

  const signInCustomer = ({ name, email, phone, authMethod = 'email', isNew = false }) => {
    setState((prev) => {
      const existingUser = prev.user || DEFAULT_USER;
      const updatedUser = isNew
        ? {
            ...DEFAULT_USER,
            id: `usr-${Date.now()}`,
            name: name?.trim() || 'Artisanal Guest',
            email: email?.trim() || existingUser.email,
            phone: phone?.trim() || existingUser.phone,
            authMethod,
            savedAddresses: [
              {
                id: `addr-${Date.now()}`,
                label: 'Primary Delivery Address',
                recipientName: name?.trim() || 'Artisanal Guest',
                phone: phone?.trim() || '+91 98204 51120',
                line1: '24 Lavelle Road',
                city: 'Bengaluru',
                pincode: '560001',
                occasion: 'Self-Care',
                isDefault: true,
              },
            ],
          }
        : {
            ...existingUser,
            name: name?.trim() || existingUser.name,
            email: email?.trim() || existingUser.email,
            phone: phone?.trim() || existingUser.phone,
            authMethod,
          };

      return {
        ...prev,
        authMode: 'customer',
        hasChosenEntry: true,
        user: updatedUser,
      };
    });
    setDietarySafeMode(true);
    setAuthModalOpen(false);
    showToast(`Welcome back, ${name?.trim() || state.user?.name || 'Chocolate Connoisseur'}!`);
  };

  const signOutToGuest = () => {
    setState((prev) => ({
      ...prev,
      authMode: 'guest',
      hasChosenEntry: true,
    }));
    showToast('Switched to Guest mode.');
  };

  // Profile: Dietary & Taste Preferences
  const updateDietaryPreferences = (nextDietary) => {
    setState((prev) => {
      if (prev.authMode === 'customer') {
        return {
          ...prev,
          user: {
            ...prev.user,
            dietaryPreferences: { ...prev.user.dietaryPreferences, ...nextDietary },
          },
        };
      }
      return {
        ...prev,
        guestDietary: { ...prev.guestDietary, ...nextDietary },
      };
    });
    setDietarySafeMode(true);
    showToast('Dietary preferences updated across catalog.');
  };

  const toggleTastePreference = (taste) => {
    setState((prev) => {
      if (prev.authMode !== 'customer') return prev;
      const current = prev.user.tastePreferences || [];
      const exists = current.includes(taste);
      const next = exists ? current.filter((t) => t !== taste) : [...current, taste];
      return {
        ...prev,
        user: { ...prev.user, tastePreferences: next },
      };
    });
  };

  // Profile: Gifting Book Addresses
  const addAddress = (address) => {
    setState((prev) => {
      const id = `addr-${Date.now()}`;
      const existing = prev.user.savedAddresses || [];
      const normalized = address.isDefault
        ? existing.map((a) => ({ ...a, isDefault: false }))
        : existing;
      return {
        ...prev,
        user: {
          ...prev.user,
          savedAddresses: [...normalized, { ...address, id }],
        },
      };
    });
    showToast('Recipient added to Gifting Book.');
  };

  const updateAddress = (id, patch) => {
    setState((prev) => {
      const updated = prev.user.savedAddresses.map((addr) => {
        if (patch.isDefault) {
          return addr.id === id ? { ...addr, ...patch, isDefault: true } : { ...addr, isDefault: false };
        }
        return addr.id === id ? { ...addr, ...patch } : addr;
      });
      return {
        ...prev,
        user: { ...prev.user, savedAddresses: updated },
      };
    });
    showToast('Address updated.');
  };

  const deleteAddress = (id) => {
    setState((prev) => {
      const remaining = prev.user.savedAddresses.filter((a) => a.id !== id);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return {
        ...prev,
        user: { ...prev.user, savedAddresses: remaining },
      };
    });
    showToast('Address removed from Gifting Book.');
  };

  // Cart Actions
  const addProductToCart = (productId, qty = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) {
      showToast('This batch is currently out of stock.', 'error');
      return;
    }

    setState((prev) => {
      const existingIndex = prev.cart.findIndex(
        (item) => item.kind === 'product' && item.productId === productId
      );
      if (existingIndex >= 0) {
        const currentQty = prev.cart[existingIndex].qty;
        const nextQty = Math.min(product.stock, currentQty + qty);
        const nextCart = [...prev.cart];
        nextCart[existingIndex] = { ...nextCart[existingIndex], qty: nextQty };
        return { ...prev, cart: nextCart };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          {
            id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: 'product',
            productId,
            qty: Math.min(product.stock, qty),
          },
        ],
      };
    });
    showToast(`Added ${product.name} to cart.`);
  };

  const addCustomBoxToCart = ({ boxSize, slotProductIds, giftMessage, cardStyleId, ribbonStyleId }) => {
    const tier = BOX_TIERS.find((t) => t.size === boxSize);
    if (!tier || slotProductIds.length !== boxSize) return;

    const card = CARD_STYLES.find((c) => c.id === cardStyleId) || CARD_STYLES[0];
    const ribbon = RIBBON_STYLES.find((r) => r.id === ribbonStyleId) || RIBBON_STYLES[0];

    setState((prev) => ({
      ...prev,
      cart: [
        ...prev.cart,
        {
          id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'custom-box',
          boxSize,
          name: `${tier.label} (${boxSize} Pieces)`,
          unitPrice: tier.price,
          qty: 1,
          slotProductIds,
          giftMessage: giftMessage.trim(),
          cardStyle: card.name,
          ribbonStyle: ribbon.name,
        },
      ],
    }));
    showToast(`Added custom ${boxSize}-piece box to cart!`);
    setCartDrawerOpen(true);
  };

  const updateCartItemQty = (cartItemId, delta) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((item) => {
          if (item.id !== cartItemId) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (item.kind === 'product') {
            const product = prev.products.find((p) => p.id === item.productId);
            const maxStock = product ? product.stock : 99;
            return { ...item, qty: Math.min(maxStock, nextQty) };
          }
          return { ...item, qty: Math.min(5, nextQty) };
        })
        .filter(Boolean);
      return { ...prev, cart: nextCart };
    });
  };

  const removeCartItem = (cartItemId) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.id !== cartItemId),
    }));
  };

  const applyPromoCode = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    const promo = PROMO_CODES[code];
    if (!promo) {
      showToast('Invalid promo code. Try COCOA10, FESTIVE15, or FREESHIP.', 'error');
      return false;
    }
    setState((prev) => ({ ...prev, appliedPromo: promo.code }));
    showToast(`Promo ${promo.code} applied: ${promo.label}`);
    return true;
  };

  const clearPromoCode = () => {
    setState((prev) => ({ ...prev, appliedPromo: null }));
  };

  // Checkout -> Place Order, deduct inventory, create tracked order
  const placeOrder = ({
    recipientName,
    deliveryAddress,
    city,
    cityTempC,
    coldChainIncluded,
    paymentMethod,
    subtotal,
    discount,
    coldPackFee,
    shippingFee,
    total,
  }) => {
    if (state.cart.length === 0) return null;

    const orderId = `ORD-${Math.floor(8500 + Math.random() * 1490)}`;
    const timestamp = formatNowLabel();

    const orderItems = state.cart.map((item) => {
      if (item.kind === 'custom-box') {
        return {
          kind: 'custom-box',
          name: item.name,
          qty: item.qty,
          unitPrice: item.unitPrice,
          summary: `${item.boxSize} unique selections • ${item.cardStyle} • ${item.ribbonStyle}`,
          giftMessage: item.giftMessage,
          slotProductIds: item.slotProductIds,
        };
      }
      const product = state.products.find((p) => p.id === item.productId);
      return {
        kind: 'product',
        productId: item.productId,
        name: product?.name || 'Artisanal Chocolate',
        qty: item.qty,
        unitPrice: product?.price || 0,
      };
    });

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      customerName: state.authMode === 'customer' ? state.user.name : recipientName || 'Guest Customer',
      isGuest: state.authMode === 'guest',
      recipientName,
      deliveryAddress,
      city,
      cityTempC,
      coldChainIncluded,
      paymentMethod,
      status: 'Order Confirmed',
      stageTimestamps: {
        'Order Confirmed': timestamp,
      },
      subtotal,
      discount,
      coldPackFee,
      shippingFee,
      total,
      items: orderItems,
    };

    // Compute stock deductions across both individual products and custom boxes
    const deductions = {};
    state.cart.forEach((item) => {
      if (item.kind === 'product') {
        deductions[item.productId] = (deductions[item.productId] || 0) + item.qty;
      } else if (item.kind === 'custom-box') {
        item.slotProductIds.forEach((pid) => {
          deductions[pid] = (deductions[pid] || 0) + item.qty;
        });
      }
    });

    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        deductions[p.id] ? { ...p, stock: Math.max(0, p.stock - deductions[p.id]) } : p
      ),
      orders: [newOrder, ...prev.orders],
      cart: [],
      appliedPromo: null,
    }));

    setActiveOrderId(orderId);
    setCartDrawerOpen(false);
    setActiveTab('tracking');
    showToast(`Order ${orderId} confirmed! Cold-chain tracking is live.`);

    fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch(() => {});

    return orderId;
  };

  // Admin: Stock & Order Management
  const syncBackendStock = (product, nextStock) => {
    if (!product?.backendId) return;
    fetch(`${API_BASE}/api/items/${product.backendId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY },
      body: JSON.stringify({ stock: nextStock }),
    }).catch(() => {});
  };

  const adjustProductStock = (productId, delta) => {
    const target = state.products.find((p) => p.id === productId);
    const nextStock = target ? Math.max(0, target.stock + delta) : 0;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      ),
    }));
    if (target) syncBackendStock(target, nextStock);
  };

  const restockProductBatch = (productId, batchAmount = 25) => {
    const product = state.products.find((p) => p.id === productId);
    const nextStock = product ? product.stock + batchAmount : batchAmount;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: p.stock + batchAmount } : p
      ),
    }));
    if (product) syncBackendStock(product, nextStock);
    showToast(`Restocked +${batchAmount} units of ${product?.name || 'batch'}.`);
  };

  const addBackendProduct = async ({ title, category, cocoa_percent, price, stock, image_url }) => {
    try {
      const resp = await fetch(`${API_BASE}/api/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY },
        body: JSON.stringify({ title, category, cocoa_percent, price, stock, image_url }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to create product');
      }
      await fetchBackendItems();
      showToast(`Added "${title}" to SQLite catalog.`);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    }
  };

  const deleteBackendProduct = async (product) => {
    if (!product?.backendId) {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== product.id),
      }));
      showToast(`Removed "${product.name}".`);
      return;
    }
    try {
      const resp = await fetch(`${API_BASE}/api/items/${product.backendId}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': ADMIN_KEY },
      });
      if (!resp.ok) throw new Error('Failed to delete product');
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== product.id),
      }));
      showToast(`Deleted "${product.name}" from SQLite.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const restockAllLowInventory = () => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.stock <= p.lowStockThreshold ? { ...p, stock: p.stock + 25 } : p
      ),
    }));
    showToast('Restocked all low-inventory batches (+25 each).');
  };

  const updateOrderStatus = (orderId, nextStatus) => {
    if (!ORDER_STAGES.includes(nextStatus)) return;
    const nowLabel = formatNowLabel();
    const existingOrder = state.orders.find((o) => o.id === orderId);
    const targetIdx = ORDER_STAGES.indexOf(nextStatus);
    const updatedTimestamps = { ...(existingOrder?.stageTimestamps || {}) };
    ORDER_STAGES.slice(0, targetIdx + 1).forEach((stage) => {
      if (!updatedTimestamps[stage]) {
        updatedTimestamps[stage] = nowLabel;
      }
    });

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId
          ? { ...ord, status: nextStatus, stageTimestamps: updatedTimestamps }
          : ord
      ),
    }));

    fetch(`${API_BASE}/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY },
      body: JSON.stringify({ status: nextStatus, stageTimestamps: updatedTimestamps }),
    }).catch(() => {});

    showToast(`${orderId} updated to "${nextStatus}".`);
  };

  // Subscription: Monthly Tasting Club
  const changeSubscriptionTier = (tierId) => {
    const tier = SUBSCRIPTION_TIERS.find((t) => t.id === tierId);
    if (!tier) return;
    setState((prev) => ({
      ...prev,
      subscription: {
        ...prev.subscription,
        tierId: tier.id,
        selectedFlavors: tier.defaultFlavors,
        swappedCountThisCycle: 0,
        active: true,
        paused: false,
      },
    }));
    showToast(`Switched Monthly Tasting Club to ${tier.name}.`);
  };

  const swapSubscriptionFlavor = (slotIndex, newProductId) => {
    setState((prev) => {
      const sub = prev.subscription;
      if (sub.selectedFlavors.includes(newProductId)) {
        showToast('Flavor is already included in this month’s box.', 'error');
        return prev;
      }
      if (sub.swappedCountThisCycle >= 3) {
        showToast('Maximum 3 flavor swaps per cycle reached.', 'error');
        return prev;
      }
      const nextFlavors = [...sub.selectedFlavors];
      nextFlavors[slotIndex] = newProductId;
      return {
        ...prev,
        subscription: {
          ...sub,
          selectedFlavors: nextFlavors,
          swappedCountThisCycle: sub.swappedCountThisCycle + 1,
        },
      };
    });
    showToast('Monthly tasting flavor swapped!');
  };

  const toggleSkipNextCycle = () => {
    setState((prev) => {
      const nextSkipped = !prev.subscription.skippedNextCycle;
      showToast(nextSkipped ? 'Next monthly delivery skipped.' : 'Next monthly delivery resumed.');
      return {
        ...prev,
        subscription: {
          ...prev.subscription,
          skippedNextCycle: nextSkipped,
        },
      };
    });
  };

  const togglePauseSubscription = () => {
    setState((prev) => {
      const nextPaused = !prev.subscription.paused;
      showToast(nextPaused ? 'Subscription paused.' : 'Subscription reactivated.');
      return {
        ...prev,
        subscription: {
          ...prev.subscription,
          paused: nextPaused,
        },
      };
    });
  };

  const updateSubscriptionAddress = (addressId) => {
    setState((prev) => ({
      ...prev,
      subscription: {
        ...prev.subscription,
        addressId,
      },
    }));
    showToast('Subscription delivery address updated.');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: SEED_PRODUCTS,
      orders: SEED_ORDERS,
      cart: [],
      appliedPromo: null,
      authMode: 'guest',
      hasChosenEntry: true,
      user: DEFAULT_USER,
      guestDietary: { nutFree: false, vegan: false, sugarFree: false },
      subscription: SEED_SUBSCRIPTION,
    });
    setActiveOrderId(SEED_ORDERS[0].id);
    showToast('Demo data restored to fresh defaults.');
  };

  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

  const value = {
    state,
    isAdminRoute,
    toggleAdminView,
    activeTab,
    setActiveTab,
    authModalOpen,
    setAuthModalOpen,
    cartDrawerOpen,
    setCartDrawerOpen,
    selectedProductId,
    setSelectedProductId,
    activeOrderId,
    setActiveOrderId,
    dietarySafeMode,
    setDietarySafeMode,
    activeDietary,
    hasActiveDietaryRestrictions,
    isProductSafeForUser,
    toast,
    showToast,
    cartCount,
    continueAsGuest,
    signInCustomer,
    signOutToGuest,
    updateDietaryPreferences,
    toggleTastePreference,
    addAddress,
    updateAddress,
    deleteAddress,
    addProductToCart,
    addCustomBoxToCart,
    updateCartItemQty,
    removeCartItem,
    applyPromoCode,
    clearPromoCode,
    placeOrder,
    adjustProductStock,
    restockProductBatch,
    restockAllLowInventory,
    updateOrderStatus,
    changeSubscriptionTier,
    swapSubscriptionFlavor,
    toggleSkipNextCycle,
    togglePauseSubscription,
    updateSubscriptionAddress,
    resetDemoData,
    cityWeatherData: CITY_WEATHER_DATA,
    productsLoading,
    productsError,
    backendConnected,
    fetchBackendItems,
    addBackendProduct,
    deleteBackendProduct,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
