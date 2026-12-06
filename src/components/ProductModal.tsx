import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Heart, Minus, Plus, ShieldAlert, X } from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onSelectProduct,
  onAddToCart,
  isWishlisted,
  onToggleWishlist,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  const relatedProducts = product
    ? product.relatedIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p))
    : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-product-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-[#292929] bg-[#0A0A0A]"
          >
            {/* Top Bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#292929] bg-[#050505]/95 px-5 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-3 font-mono text-xs text-[#A1A1AA]">
                <span className="text-[#C5FF00]">{product.id}</span>
                <span>/</span>
                <span className="uppercase">{product.collection}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="flex h-8 w-8 items-center justify-center border border-[#292929] bg-[#111111] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Image */}
              <div className="border-b border-[#292929] bg-[#050505] p-5 sm:p-8 lg:col-span-6 lg:border-b-0 lg:border-r">
                <div className="relative aspect-square w-full overflow-hidden border border-[#292929] bg-[#111111]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 border border-[#292929] bg-[#050505]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF00]">
                    USELESSNESS: 100%
                  </div>
                </div>
              </div>

              {/* Right Spec Sheet */}
              <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="border border-[#292929] bg-[#111111] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
                      {product.category}
                    </span>
                    <span className="border border-[#C5FF00]/40 bg-[#C5FF00]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C5FF00]">
                      {product.availability}
                    </span>
                  </div>

                  <h2
                    id="modal-product-title"
                    className="mt-4 font-serif-editorial text-4xl leading-none tracking-tight text-white sm:text-5xl"
                  >
                    {product.name}
                  </h2>

                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-[#A1A1AA]">
                    {product.tagline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-3 border-y border-[#292929] py-4">
                    <span className="font-display text-3xl font-bold text-white">
                      {formatINR(product.price)}
                    </span>
                    <span className="font-mono text-xs text-[#A1A1AA]">
                      INCL. OF ALL UNNECESSARY TAXES
                    </span>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                    {product.description}
                  </p>

                  {/* Specifications */}
                  <div className="mt-6">
                    <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white">
                      TECHNICAL SPECIFICATIONS
                    </h4>
                    <dl className="mt-3 divide-y divide-[#292929] border border-[#292929] bg-[#111111]">
                      {product.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                        >
                          <dt className="text-[#A1A1AA]">{spec.label}</dt>
                          <dd className="text-right font-mono text-white">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                {/* Quantity & Actions */}
                <div className="mt-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center border border-[#292929] bg-[#111111]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="flex h-11 w-11 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-sm font-semibold text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        aria-label="Increase quantity"
                        className="flex h-11 w-11 items-center justify-center text-[#A1A1AA] hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product, quantity);
                        setAddedFeedback(true);
                        setTimeout(() => setAddedFeedback(false), 1200);
                      }}
                      className={`flex-1 inline-flex h-11 items-center justify-center gap-2 px-6 font-display text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                        addedFeedback
                          ? 'bg-white text-[#050505]'
                          : 'bg-[#C5FF00] text-[#050505] hover:bg-white'
                      }`}
                    >
                      {addedFeedback ? (
                        <>
                          <Check className="h-4 w-4" />
                          ADDED TO CART
                        </>
                      ) : (
                        <>ADD TO CART — {formatINR(product.price * quantity)}</>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label="Toggle wishlist"
                      className={`flex h-11 w-11 items-center justify-center border transition-colors cursor-pointer ${
                        isWishlisted
                          ? 'border-[#C5FF00] bg-[#C5FF00]/10 text-[#C5FF00]'
                          : 'border-[#292929] bg-[#111111] text-[#A1A1AA] hover:border-[#C5FF00]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isWishlisted ? 'fill-[#C5FF00]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <p className="flex items-center gap-2 font-mono text-[11px] text-[#A1A1AA]">
                    <ShieldAlert className="h-3.5 w-3.5 text-[#C5FF00]" />
                    Useless Company Private Limited guarantees zero practical utility.
                  </p>
                </div>
              </div>
            </div>

            {/* Related Useless Products */}
            {relatedProducts.length > 0 && (
              <div className="border-t border-[#292929] bg-[#050505] p-5 sm:p-8">
                <h3 className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#A1A1AA]">
                  RELATED USELESS PRODUCTS
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {relatedProducts.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectProduct(rel)}
                      className="group flex items-center gap-3.5 border border-[#292929] bg-[#111111] p-3 text-left transition-colors hover:border-[#C5FF00]/70 cursor-pointer"
                    >
                      <img
                        src={rel.image}
                        alt={rel.name}
                        className="h-16 w-16 shrink-0 border border-[#292929] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] text-[#A1A1AA]">
                          {rel.id}
                        </p>
                        <p className="truncate font-display text-sm font-semibold text-white group-hover:text-[#C5FF00]">
                          {rel.name}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#C5FF00]">
                          {formatINR(rel.price)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform group-hover:translate-x-1 group-hover:text-[#C5FF00]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
