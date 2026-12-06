import React from 'react';
import { ArrowLeft, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { useStore } from '../store/useStore';

interface WishlistPageProps {
  onNavigate: (to: string) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onNavigate }) => {
  const wishlistIds = useStore((s) => s.wishlistIds);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);
  const clearWishlist = useStore((s) => s.clearWishlist);

  const items = wishlistIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <section className="min-h-screen bg-[#050505] pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
              WISHLIST // SAVED INVENTIONS ({items.length})
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              THINGS YOU MAY SOON REGRET
            </h1>
          </div>

          <div className="flex gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearWishlist}
                className="border border-[#292929] bg-[#0A0A0A] px-4 py-2 font-mono text-xs uppercase text-[#A1A1AA] hover:border-red-400 hover:text-red-300 cursor-pointer"
              >
                Clear Wishlist
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/marketplace')}
              className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A] px-4 py-2 font-mono text-xs uppercase text-white hover:border-[#C5FF00] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Marketplace
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="border border-[#292929] bg-[#0A0A0A] px-6 py-20 text-center">
            <Heart className="mx-auto h-10 w-10 text-[#A1A1AA]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-white">
              Your wishlist is currently empty.
            </h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Save impossible gadgets across our 12 departments and return
              anytime.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/marketplace')}
              className="mt-6 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
            >
              Explore Marketplace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((product) => (
              <div
                key={product.id}
                className="flex flex-col border border-[#292929] bg-[#111111]"
              >
                <div
                  onClick={() => onNavigate(`/product/${product.id}`)}
                  className="aspect-square cursor-pointer overflow-hidden bg-[#0A0A0A]"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] text-[#A1A1AA]">
                        {product.id} · {product.subcategory}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${product.id}`)}
                        className="mt-1 text-left font-serif-editorial text-2xl text-white hover:text-[#C5FF00] cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </div>
                    <span className="font-display text-base font-bold text-[#C5FF00]">
                      {formatINR(product.price)}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-[#A1A1AA]">
                    {product.description}
                  </p>

                  <div className="mt-5 flex gap-2 border-t border-[#292929] pt-4">
                    <button
                      type="button"
                      onClick={() => addToCart(product, 1)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#C5FF00] py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#050505] hover:bg-white cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={`Remove ${product.name}`}
                      className="flex h-10 w-10 items-center justify-center border border-[#292929] bg-[#0A0A0A] text-[#A1A1AA] hover:border-red-400 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
