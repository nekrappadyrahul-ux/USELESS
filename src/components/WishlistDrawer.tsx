import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { useStore } from '../store/useStore';

interface WishlistDrawerProps {
  onNavigate: (to: string) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  onNavigate,
}) => {
  const isOpen = useStore((s) => s.isWishlistDrawerOpen);
  const setOpen = useStore((s) => s.setWishlistDrawerOpen);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  const items = wishlistIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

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
            aria-label="Wishlist"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#292929] bg-[#0A0A0A]"
          >
            <div className="flex items-center justify-between border-b border-[#292929] bg-[#050505] px-6 py-4">
              <div className="flex items-center gap-3">
                <Heart className="h-4 w-4 fill-[#C5FF00] text-[#C5FF00]" />
                <span className="font-display text-sm font-bold uppercase tracking-[0.16em] text-white">
                  WISHLIST ({items.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close wishlist"
                className="flex h-8 w-8 items-center justify-center border border-[#292929] bg-[#111111] text-white hover:border-[#C5FF00] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center border border-[#292929] bg-[#111111]">
                  <Heart className="h-7 w-7 text-[#A1A1AA]" />
                </div>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                  WISHLIST EMPTY
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-white">
                  Things I Don&apos;t Need (Yet): 0
                </h3>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Tap the heart icon on any impossible invention to bookmark it
                  here.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate('/marketplace');
                  }}
                  className="mt-6 bg-[#C5FF00] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                >
                  Explore Catalogue
                </button>
              </div>
            ) : (
              <>
                <div data-lenis-prevent className="flex-1 divide-y divide-[#292929] overflow-y-auto px-6">
                  {items.map((product) => (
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
                              {product.id}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                onNavigate(`/product/${product.id}`);
                              }}
                              className="truncate text-left font-display text-sm font-semibold text-white hover:text-[#C5FF00] cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <p className="font-mono text-xs text-[#C5FF00]">
                              {formatINR(product.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product)}
                            aria-label={`Remove ${product.name}`}
                            className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => addToCart(product, 1)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#C5FF00] py-2 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-[#050505] hover:bg-white cursor-pointer"
                          >
                            <ShoppingBag className="h-3 w-3" />
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onNavigate(`/product/${product.id}`);
                            }}
                            className="inline-flex items-center justify-center border border-[#292929] bg-[#111111] px-2.5 py-2 text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white cursor-pointer"
                            aria-label={`Open ${product.name}`}
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#292929] bg-[#050505] p-6">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate('/wishlist');
                    }}
                    className="w-full border border-[#292929] bg-[#111111] py-3 font-display text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                  >
                    OPEN FULL WISHLIST PAGE
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
