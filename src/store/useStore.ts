import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PRODUCTS, Product } from '../data/products';

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'accent' | 'neutral' | 'warning';
}

export interface DemoOrderReceipt {
  orderRef: string;
  customerName: string;
  customerEmail: string;
  deliveryAddress: string;
  deliverySpeed: string;
  paymentMethod: string;
  items: { productId: string; name: string; quantity: number; price: number }[];
  subtotal: number;
  demoFee: number;
  total: number;
  timestamp: string;
}

interface UselessStoreState {
  cart: CartItem[];
  wishlistIds: string[];
  toasts: ToastMessage[];
  lastOrder: DemoOrderReceipt | null;
  isCartDrawerOpen: boolean;
  isWishlistDrawerOpen: boolean;

  setCartDrawerOpen: (open: boolean) => void;
  setWishlistDrawerOpen: (open: boolean) => void;

  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, delta: number) => void;
  setItemQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  toggleWishlist: (product: Product | string) => void;
  clearWishlist: () => void;

  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  setLastOrder: (order: DemoOrderReceipt | null) => void;
}

function readLegacyIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function readLegacyCart(): CartItem[] {
  try {
    const raw = localStorage.getItem('useless_cart_v1');
    if (!raw) return [];
    const parsed: { id: string; quantity: number }[] = JSON.parse(raw);
    return parsed
      .filter((e) => e.quantity > 0 && PRODUCTS.some((p) => p.id === e.id))
      .map((e) => ({ productId: e.id, quantity: e.quantity }));
  } catch {
    return [];
  }
}

export const useStore = create<UselessStoreState>()(
  persist(
    (set, get) => ({
      cart: readLegacyCart(),
      wishlistIds: readLegacyIds('useless_wishlist_v1'),
      toasts: [],
      lastOrder: null,
      isCartDrawerOpen: false,
      isWishlistDrawerOpen: false,

      setCartDrawerOpen: (open) => set({ isCartDrawerOpen: open }),
      setWishlistDrawerOpen: (open) => set({ isWishlistDrawerOpen: open }),

      addToCart: (product, quantity = 1) => {
        const safeQty = Math.max(1, Math.min(99, Math.floor(quantity)));
        set((state) => {
          const existing = state.cart.find((c) => c.productId === product.id);
          const nextCart = existing
            ? state.cart.map((c) =>
                c.productId === product.id
                  ? { ...c, quantity: Math.min(99, c.quantity + safeQty) }
                  : c
              )
            : [...state.cart, { productId: product.id, quantity: safeQty }];
          return { cart: nextCart };
        });
        get().addToast({
          title: 'Are you sure you don’t need this? Great. Added.',
          description: `${product.name} × ${safeQty}`,
          tone: 'accent',
        });
      },

      updateQuantity: (productId, delta) => {
        const product = PRODUCTS.find((p) => p.id === productId);
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.productId === productId
                ? { ...item, quantity: Math.min(99, item.quantity + delta) }
                : item
            )
            .filter((item) => item.quantity > 0),
        }));
        if (product) {
          get().addToast({
            title: 'Cart Updated',
            description: product.name,
            tone: 'neutral',
          });
        }
      },

      setItemQuantity: (productId, quantity) => {
        const clamped = Math.max(1, Math.min(99, Math.floor(quantity || 1)));
        set((state) => ({
          cart: state.cart.map((item) =>
            item.productId === productId ? { ...item, quantity: clamped } : item
          ),
        }));
      },

      removeFromCart: (productId) => {
        const product = PRODUCTS.find((p) => p.id === productId);
        set((state) => ({
          cart: state.cart.filter((item) => item.productId !== productId),
        }));
        get().addToast({
          title: 'Removed from Cart',
          description: product?.name || productId,
          tone: 'warning',
        });
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productOrId) => {
        const id =
          typeof productOrId === 'string' ? productOrId : productOrId.id;
        const product =
          typeof productOrId === 'string'
            ? PRODUCTS.find((p) => p.id === id)
            : productOrId;
        const exists = get().wishlistIds.includes(id);

        set((state) => ({
          wishlistIds: exists
            ? state.wishlistIds.filter((w) => w !== id)
            : [...state.wishlistIds, id],
        }));

        get().addToast({
          title: exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
          description: product?.name || id,
          tone: exists ? 'neutral' : 'accent',
        });
      },

      clearWishlist: () => {
        set({ wishlistIds: [] });
        get().addToast({
          title: 'Wishlist Cleared',
          description: 'All zero-utility saves removed.',
          tone: 'neutral',
        });
      },

      addToast: (toast) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 2800);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: 'useless_store_v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cart: state.cart,
        wishlistIds: state.wishlistIds,
        lastOrder: state.lastOrder,
      }),
    }
  )
);
