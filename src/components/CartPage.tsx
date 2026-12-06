import React from 'react';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { useStore } from '../store/useStore';

interface CartPageProps {
  onNavigate: (to: string) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const cart = useStore((s) => s.cart);
  const updateQuantity = useStore((s) => s.updateQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);

  const items = cart
    .map((c) => {
      const product = PRODUCTS.find((p) => p.id === c.productId);
      return product ? { product, quantity: c.quantity } : null;
    })
    .filter((x): x is { product: Product; quantity: number } => Boolean(x));

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <section className="min-h-screen bg-[#050505] pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
              SHOPPING CART // PERSISTENT SESSION
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              YOUR UNNECESSARY SELECTIONS
            </h1>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A] px-4 py-2 font-mono text-xs uppercase text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Shopping
          </button>
        </div>

        {items.length === 0 ? (
          <div className="border border-[#292929] bg-[#0A0A0A] px-6 py-20 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#A1A1AA]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-white">
              Your cart is full of nothing.
            </h2>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Explore 12 departments and over 70 useless inventions to populate
              your cart.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/marketplace')}
              className="mt-6 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
            >
              Browse Marketplace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="divide-y divide-[#292929] border border-[#292929] bg-[#0A0A0A] lg:col-span-8">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => onNavigate(`/product/${product.id}`)}
                      className="h-24 w-24 shrink-0 cursor-pointer border border-[#292929] object-cover"
                    />
                    <div>
                      <p className="font-mono text-[10px] text-[#A1A1AA]">
                        {product.id} · {product.departmentName}
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${product.id}`)}
                        className="mt-1 text-left font-display text-lg font-semibold text-white hover:text-[#C5FF00] cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="mt-1 font-mono text-xs text-[#A1A1AA]">
                        Unit Price: {formatINR(product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="flex items-center border border-[#292929] bg-[#111111]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-xs text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product.id, 1)}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="w-24 text-right font-display text-base font-bold text-[#C5FF00]">
                      {formatINR(product.price * quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit border border-[#292929] bg-[#0A0A0A] p-6 lg:col-span-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF00]">
                CART SUMMARY
              </h2>
              <div className="mt-5 space-y-2.5 border-b border-[#292929] pb-4 text-xs">
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#A1A1AA]">
                  <span>Invisible Air Packaging</span>
                  <span className="font-mono text-[#C5FF00]">FREE</span>
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-display text-sm font-bold uppercase text-white">
                  Total
                </span>
                <span className="font-display text-2xl font-bold text-[#C5FF00]">
                  {formatINR(subtotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/checkout')}
                className="mt-6 w-full bg-[#C5FF00] py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] hover:bg-white cursor-pointer"
              >
                PROCEED TO DEMO CHECKOUT
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
