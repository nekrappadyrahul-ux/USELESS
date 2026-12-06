import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { useStore } from '../store/useStore';

interface CartDrawerProps {
  onNavigate: (to: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigate }) => {
  const isOpen = useStore((s) => s.isCartDrawerOpen);
  const setOpen = useStore((s) => s.setCartDrawerOpen);
  const cart = useStore((s) => s.cart);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);

  const hydratedItems = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter((x): x is { product: Product; quantity: number } => Boolean(x));

  const totalCount = hydratedItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = hydratedItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            aria-label="Shopping Cart"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#292929] bg-[#0A0A0A]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#292929] bg-[#050505] px-6 py-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 text-[#C5FF00]" />
                <span className="font-display text-sm font-bold uppercase tracking-[0.16em] text-white">
                  YOUR CART ({totalCount})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center border border-[#292929] bg-[#111111] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            {hydratedItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center border border-[#292929] bg-[#111111]">
                  <ShoppingBag className="h-7 w-7 text-[#A1A1AA]" />
                </div>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                  CART STATUS: VOID
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">
                  Your cart is full of nothing.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                  Ironically, nothing is our signature experience. Add a few
                  impossible inventions to make it official.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate('/marketplace');
                  }}
                  className="mt-6 bg-[#C5FF00] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div data-lenis-prevent className="flex-1 divide-y divide-[#292929] overflow-y-auto px-6">
                  {hydratedItems.map(({ product, quantity }) => (
                    <div key={product.id} className="flex gap-4 py-5">
                      <img
                        src={product.images?.cutout.w512 ?? product.image}
                        alt={product.name}
                        onClick={() => {
                          setOpen(false);
                          onNavigate(`/product/${product.id}`);
                        }}
                        className="h-20 w-20 shrink-0 cursor-pointer border border-[#292929] bg-[#111111] object-contain p-1"
                      />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] text-[#A1A1AA]">
                              {product.id} · {formatINR(product.price)} each
                            </p>
                            <h4
                              onClick={() => {
                                setOpen(false);
                                onNavigate(`/product/${product.id}`);
                              }}
                              className="cursor-pointer truncate font-display text-sm font-semibold text-white hover:text-[#C5FF00]"
                            >
                              {product.name}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#292929] bg-[#111111]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, -1)}
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs text-white">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, 1)}
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-display text-sm font-semibold text-[#C5FF00]">
                            {formatINR(product.price * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary Footer */}
                <div className="border-t border-[#292929] bg-[#050505] p-6">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-[#A1A1AA]">
                      <span>Subtotal</span>
                      <span className="font-mono text-white">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#A1A1AA]">
                      <span>Invisible Packaging &amp; Air</span>
                      <span className="font-mono text-[#C5FF00]">FREE</span>
                    </div>
                    <div className="flex justify-between border-t border-[#292929] pt-3 text-sm font-semibold text-white">
                      <span className="font-display uppercase tracking-[0.12em]">
                        Total
                      </span>
                      <span className="font-display text-lg text-[#C5FF00]">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onNavigate('/checkout');
                      }}
                      className="w-full bg-[#C5FF00] py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
                    >
                      PROCEED TO DEMO CHECKOUT
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onNavigate('/cart');
                        }}
                        className="border border-[#292929] bg-[#111111] py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white hover:border-[#C5FF00] cursor-pointer"
                      >
                        Full Cart View
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="border border-[#292929] bg-[#111111] py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
