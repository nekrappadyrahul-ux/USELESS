import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { Product, formatINR } from '../data/products';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onConfirmDemoOrder: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  onClose,
  onConfirmDemoOrder,
}) => {
  const [confirmed, setConfirmed] = useState(false);
  const [recipientAlias, setRecipientAlias] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<
    'Eventually' | 'Telepathically' | 'Never'
  >('Eventually');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [orderCode, setOrderCode] = useState('');

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmedTotal(subtotal);
    setConfirmedCount(itemCount);
    setOrderCode(`USL-${Math.floor(100000 + Math.random() * 900000)}`);
    setConfirmed(true);
    onConfirmDemoOrder();
  };

  const handleClose = () => {
    setConfirmed(false);
    setRecipientAlias('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Simulated Demo Checkout"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border border-[#292929] bg-[#0A0A0A] p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close checkout"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-[#292929] bg-[#111111] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {!confirmed ? (
              <form onSubmit={handleConfirm}>
                <div className="inline-flex items-center gap-2 border border-[#C5FF00]/40 bg-[#C5FF00]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF00]">
                  <Info className="h-3.5 w-3.5" />
                  SIMULATED DEMO CHECKOUT
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-white">
                  FINALIZE YOUR UNNECESSARY ORDER
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                  No real payment is processed and no financial or personal
                  payment data is collected. This is a conceptual demonstration
                  by Useless Company Private Limited.
                </p>

                <div className="mt-5 border border-[#292929] bg-[#111111] p-4">
                  <div className="flex justify-between text-xs text-[#A1A1AA]">
                    <span>Items Selected</span>
                    <span className="font-mono text-white">{itemCount}</span>
                  </div>
                  <div className="mt-2 flex justify-between text-sm font-semibold text-white">
                    <span>Simulated Total</span>
                    <span className="font-display text-lg text-[#C5FF00]">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="demo-alias"
                      className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                    >
                      Optional Name / Alias (Demo Only)
                    </label>
                    <input
                      id="demo-alias"
                      type="text"
                      value={recipientAlias}
                      onChange={(e) => setRecipientAlias(e.target.value)}
                      placeholder="e.g. Connoisseur of Nothing"
                      className="mt-2 h-11 w-full border border-[#292929] bg-[#050505] px-3.5 text-sm text-white placeholder-[#A1A1AA]/50 focus:border-[#C5FF00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Non-Delivery Preference
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['Eventually', 'Telepathically', 'Never'] as const).map(
                        (mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setDeliveryMode(mode)}
                            className={`border py-2 font-mono text-[11px] uppercase transition-colors cursor-pointer ${
                              deliveryMode === mode
                                ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                                : 'border-[#292929] bg-[#050505] text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {mode}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 w-full bg-[#C5FF00] py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] transition-colors hover:bg-white cursor-pointer"
                >
                  CONFIRM DEMO ORDER (NO CHARGE)
                </button>
              </form>
            ) : (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#C5FF00]/50 bg-[#C5FF00]/10">
                  <CheckCircle2 className="h-7 w-7 text-[#C5FF00]" />
                </div>

                <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                  DEMO RECEIPT // {orderCode}
                </p>

                <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  CONGRATULATIONS!
                </h3>

                <p className="mt-3 font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#C5FF00] sm:text-base">
                  YOU HAVE SUCCESSFULLY PURCHASED ABSOLUTELY NOTHING USEFUL.
                </p>

                <p className="mt-2 font-serif-editorial text-xl italic text-white">
                  YOUR MONEY HAS NEVER FELT SO UNNECESSARY.
                </p>

                <div className="mt-6 space-y-1.5 border border-[#292929] bg-[#111111] p-4 text-left font-mono text-xs text-[#A1A1AA]">
                  <div className="flex justify-between">
                    <span>RECIPIENT</span>
                    <span className="text-white">
                      {recipientAlias.trim() || 'Anonymous Minimalist'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>ITEMS IMAGINED</span>
                    <span className="text-white">{confirmedCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SIMULATED VALUE</span>
                    <span className="text-[#C5FF00]">
                      {formatINR(confirmedTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>DISPATCH ETA</span>
                    <span className="text-white">{deliveryMode}</span>
                  </div>
                </div>

                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  <Sparkles className="h-3 w-3 text-[#C5FF00]" />
                  Demo simulation only — no real transaction occurred.
                </p>

                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 w-full border border-[#292929] bg-[#111111] py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-white hover:border-[#C5FF00] hover:text-[#C5FF00] cursor-pointer"
                >
                  RETURN TO MARKETPLACE
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
