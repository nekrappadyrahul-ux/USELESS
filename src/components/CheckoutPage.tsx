import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Info,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PRODUCTS, Product, formatINR } from '../data/products';
import { DemoOrderReceipt, useStore } from '../store/useStore';

interface CheckoutPageProps {
  onNavigate: (to: string) => void;
}

type CheckoutStage = 1 | 2 | 3 | 4 | 5 | 6;

const STAGES: { id: CheckoutStage; label: string }[] = [
  { id: 1, label: 'Cart Review' },
  { id: 2, label: 'Customer Details' },
  { id: 3, label: 'Delivery Info' },
  { id: 4, label: 'Mock Payment' },
  { id: 5, label: 'Confirmation' },
  { id: 6, label: 'Success' },
];

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const cart = useStore((s) => s.cart);
  const clearCart = useStore((s) => s.clearCart);
  const setLastOrder = useStore((s) => s.setLastOrder);
  const lastOrder = useStore((s) => s.lastOrder);
  const addToast = useStore((s) => s.addToast);

  const [stage, setStage] = useState<CheckoutStage>(1);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliverySpeed, setDeliverySpeed] = useState<
    'Eventually (Free)' | 'Telepathically (₹0)' | 'Never (Priority Void)'
  >('Eventually (Free)');
  const [paymentMethod, setPaymentMethod] = useState<
    'Imaginary Wallet' | 'Conceptual UPI' | 'Zero-Rupee Voucher'
  >('Imaginary Wallet');
  const [errorMsg, setErrorMsg] = useState('');

  const items = cart
    .map((c) => {
      const product = PRODUCTS.find((p) => p.id === c.productId);
      return product ? { product, quantity: c.quantity } : null;
    })
    .filter((x): x is { product: Product; quantity: number } => Boolean(x));

  const subtotal = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const demoPackagingFee = 0;
  const total = subtotal + demoPackagingFee;

  const validateCustomer = () => {
    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter at least 2 characters for your demo alias.');
      return false;
    }
    if (!customerEmail.includes('@')) {
      setErrorMsg('Please enter a valid-looking demo email (contains @).');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const validateDelivery = () => {
    if (deliveryAddress.trim().length < 5) {
      setErrorMsg('Please enter a demo destination (at least 5 characters).');
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const finalizeDemoOrder = () => {
    const receipt: DemoOrderReceipt = {
      orderRef: `USL-VOID-${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: customerName.trim() || 'Anonymous Minimalist',
      customerEmail: customerEmail.trim() || 'demo@useless.company',
      deliveryAddress: deliveryAddress.trim() || 'Department of Nothing',
      deliverySpeed,
      paymentMethod,
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
      })),
      subtotal,
      demoFee: demoPackagingFee,
      total,
      timestamp: new Date().toLocaleString('en-IN'),
    };
    setLastOrder(receipt);
    clearCart();
    setStage(6);
    window.dispatchEvent(new CustomEvent('useless:paper-confetti'));
    addToast({
      title: 'Congratulations. You now own something you never needed.',
      description: `Demo ref ${receipt.orderRef}`,
      tone: 'accent',
    });
  };

  if (items.length === 0 && stage !== 6) {
    return (
      <section className="min-h-screen bg-[#050505] pt-28 pb-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
            DEMO CHECKOUT // EMPTY CART
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold text-white">
            There is nothing in your cart to pretend to buy.
          </h1>
          <button
            type="button"
            onClick={() => onNavigate('/marketplace')}
            className="mt-6 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] hover:bg-white cursor-pointer"
          >
            Return to Marketplace
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#050505] pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#292929] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 border border-[#C5FF00]/40 bg-[#C5FF00]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5FF00]">
              <Info className="h-3.5 w-3.5" />
              FRONT-END DEMO CHECKOUT — NO REAL PAYMENT OR CARD DATA COLLECTED
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              SIMULATED CHECKOUT FLOW
            </h1>
          </div>

          {stage < 6 && (
            <button
              type="button"
              onClick={() => onNavigate('/cart')}
              className="inline-flex items-center gap-2 border border-[#292929] bg-[#0A0A0A] px-4 py-2 font-mono text-xs uppercase text-[#A1A1AA] hover:border-[#C5FF00] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Cart
            </button>
          )}
        </div>

        {/* 6-Stage Stepper */}
        <div className="mb-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STAGES.map((s) => {
            const done = stage > s.id;
            const current = stage === s.id;
            return (
              <div
                key={s.id}
                className={`border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                  current
                    ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                    : done
                      ? 'border-[#C5FF00]/40 bg-[#111111] text-white'
                      : 'border-[#292929] bg-[#0A0A0A] text-[#A1A1AA]'
                }`}
              >
                <span className="block text-[9px] opacity-70">
                  STEP 0{s.id}
                </span>
                <span className="truncate font-semibold">{s.label}</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Main Stage Panel */}
          <div className="border border-[#292929] bg-[#0A0A0A] p-6 sm:p-8 lg:col-span-8">
            {errorMsg && (
              <div className="mb-5 border border-red-500/50 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            {stage === 1 && (
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  1. CART VERIFICATION
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Confirm your unnecessary selections before proceeding.
                </p>
                <div className="mt-5 divide-y divide-[#292929] border border-[#292929] bg-[#111111]">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-14 w-14 border border-[#292929] object-cover"
                        />
                        <div>
                          <p className="font-display text-sm font-semibold text-white">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#A1A1AA]">
                            Qty: {quantity} × {formatINR(product.price)}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm text-[#C5FF00]">
                        {formatINR(product.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setStage(2)}
                  className="mt-6 inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                >
                  Continue to Customer Details
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {stage === 2 && (
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  2. CUSTOMER DETAILS (DEMO ONLY)
                </h2>
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="chk-name"
                      className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                    >
                      Name or Alias *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Connoisseur of Nothing"
                      className="mt-2 h-11 w-full border border-[#292929] bg-[#050505] px-4 text-sm text-white focus:border-[#C5FF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="chk-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                    >
                      Demo Email *
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 h-11 w-full border border-[#292929] bg-[#050505] px-4 text-sm text-white focus:border-[#C5FF00] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStage(1)}
                    className="border border-[#292929] px-5 py-3 font-mono text-xs uppercase text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateCustomer()) setStage(3);
                    }}
                    className="inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                  >
                    Continue to Delivery
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {stage === 3 && (
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  3. DELIVERY INFORMATION
                </h2>
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="chk-address"
                      className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                    >
                      Imaginary Shipping Address *
                    </label>
                    <textarea
                      id="chk-address"
                      rows={3}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="404 Void Plaza, Sullia, Karnataka"
                      className="mt-2 w-full border border-[#292929] bg-[#050505] p-3.5 text-sm text-white focus:border-[#C5FF00] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                      Non-Delivery Speed
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        [
                          'Eventually (Free)',
                          'Telepathically (₹0)',
                          'Never (Priority Void)',
                        ] as const
                      ).map((speed) => (
                        <button
                          key={speed}
                          type="button"
                          onClick={() => setDeliverySpeed(speed)}
                          className={`border p-3 text-left font-mono text-xs transition-colors cursor-pointer ${
                            deliverySpeed === speed
                              ? 'border-[#C5FF00] bg-[#C5FF00]/15 text-[#C5FF00]'
                              : 'border-[#292929] bg-[#050505] text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {speed}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStage(2)}
                    className="border border-[#292929] px-5 py-3 font-mono text-xs uppercase text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateDelivery()) setStage(4);
                    }}
                    className="inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                  >
                    Continue to Mock Payment
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {stage === 4 && (
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  4. MOCK PAYMENT SELECTION
                </h2>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Choose a simulated method. Zero real credentials are ever
                  requested.
                </p>
                <div className="mt-5 space-y-2.5">
                  {(
                    [
                      'Imaginary Wallet',
                      'Conceptual UPI',
                      'Zero-Rupee Voucher',
                    ] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex w-full items-center justify-between border p-4 text-left transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'border-[#C5FF00] bg-[#C5FF00]/10 text-white'
                          : 'border-[#292929] bg-[#050505] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      <span className="font-display text-sm font-semibold">
                        {method}
                      </span>
                      {paymentMethod === method && (
                        <Check className="h-4 w-4 text-[#C5FF00]" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStage(3)}
                    className="border border-[#292929] px-5 py-3 font-mono text-xs uppercase text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage(5)}
                    className="inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#050505] hover:bg-white cursor-pointer"
                  >
                    Review &amp; Confirm
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {stage === 5 && (
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  5. ORDER CONFIRMATION
                </h2>
                <div className="mt-5 space-y-2 border border-[#292929] bg-[#111111] p-4 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">CUSTOMER</span>
                    <span className="text-white">{customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">EMAIL</span>
                    <span className="text-white">{customerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">DISPATCH</span>
                    <span className="text-white">{deliverySpeed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">MOCK METHOD</span>
                    <span className="text-[#C5FF00]">{paymentMethod}</span>
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStage(4)}
                    className="border border-[#292929] px-5 py-3 font-mono text-xs uppercase text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={finalizeDemoOrder}
                    className="inline-flex items-center gap-2 bg-[#C5FF00] px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] hover:bg-white cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    PLACE SIMULATED ORDER (₹0 CHARGED)
                  </button>
                </div>
              </div>
            )}

            {stage === 6 && lastOrder && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#C5FF00]/60 bg-[#C5FF00]/15">
                  <CheckCircle2 className="h-8 w-8 text-[#C5FF00]" />
                </div>

                <p className="mt-5 font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF00]">
                  DEMO RECEIPT // {lastOrder.orderRef}
                </p>

                <h2 className="mt-3 font-display text-3xl font-bold text-white">
                  CONGRATULATIONS!
                </h2>
                <p className="mt-3 font-display text-sm font-semibold uppercase tracking-[0.1em] text-[#C5FF00] sm:text-base">
                  YOU HAVE SUCCESSFULLY PURCHASED ABSOLUTELY NOTHING USEFUL.
                </p>
                <p className="mt-2 font-serif-editorial text-2xl italic text-white">
                  YOUR MONEY HAS NEVER FELT SO UNNECESSARY.
                </p>

                <div className="mt-6 space-y-2 border border-[#292929] bg-[#111111] p-4 text-left font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">RECIPIENT</span>
                    <span className="text-white">{lastOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">SIMULATED TOTAL</span>
                    <span className="text-[#C5FF00]">
                      {formatINR(lastOrder.total)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#A1A1AA]">TIMESTAMP</span>
                    <span className="text-white">{lastOrder.timestamp}</span>
                  </div>
                </div>

                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C5FF00]" />
                  Demo simulation only — no real transaction occurred.
                </p>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onNavigate('/marketplace')}
                    className="bg-[#C5FF00] px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#050505] hover:bg-white cursor-pointer"
                  >
                    RETURN TO MARKETPLACE
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Order Summary */}
          <aside className="h-fit border border-[#292929] bg-[#0A0A0A] p-6 lg:col-span-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF00]">
              ORDER SUMMARY
            </h3>
            <div className="mt-4 space-y-2.5 border-b border-[#292929] pb-4 text-xs">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Items</span>
                <span className="font-mono text-white">
                  {stage === 6 && lastOrder
                    ? lastOrder.items.reduce((s, i) => s + i.quantity, 0)
                    : items.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Subtotal</span>
                <span className="font-mono text-white">
                  {formatINR(
                    stage === 6 && lastOrder ? lastOrder.subtotal : subtotal
                  )}
                </span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>Demo Packaging Fee</span>
                <span className="font-mono text-[#C5FF00]">₹0 (DEMO)</span>
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-sm font-bold uppercase text-white">
                Simulated Total
              </span>
              <span className="font-display text-2xl font-bold text-[#C5FF00]">
                {formatINR(
                  stage === 6 && lastOrder ? lastOrder.total : total
                )}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
