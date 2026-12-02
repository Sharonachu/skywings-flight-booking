import React, { useState } from 'react';
import {
  X,
  CreditCard,
  ShieldCheck,
  Tag,
  CheckCircle2,
  Lock,
  Sparkles,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBooking } from '../context/BookingContext';
import { createBooking, validatePromo } from '../services/api';

export default function CheckoutModal() {
  const {
    activeModal,
    setActiveModal,
    selectedFlight,
    selectedTier,
    selectedSeats,
    passengers,
    contact,
    addons,
    appliedPromo,
    setAppliedPromo,
    formatPrice,
    calculateTotal,
    setConfirmedBooking
  } = useBooking();

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  if (activeModal !== 'checkout' || !selectedFlight) return null;

  const totals = calculateTotal();

  // Instant 1-click test card filler
  const handleAutoFillTestCard = () => {
    setCardNumber('4532 •••• •••• 8821');
    setCardExpiry('12/28');
    setCardCvv('742');
    setCardName(passengers[0]?.firstName ? `${passengers[0].firstName} ${passengers[0].lastName}` : 'Alex Johnson');
  };

  // Validate Promo Code
  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    try {
      const res = await validatePromo(promoInput, totals.base + totals.taxes);
      setAppliedPromo({
        code: res.code,
        discountAmount: res.discountAmount,
        description: res.description
      });
      setPromoMessage({ success: true, text: `Coupon applied: ${res.description}` });
      setPromoInput('');
    } catch (err) {
      setPromoMessage({ success: false, text: err.message });
    }
  };

  // Complete Payment & Generate Booking
  const handleCompletePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');

    try {
      const payload = {
        flight: selectedFlight,
        tier: selectedTier,
        passengers,
        contact,
        selectedSeats,
        addons,
        payment: {
          method: paymentMethod,
          cardNumber: cardNumber || '453288214242'
        },
        priceBreakdown: totals
      };

      // Call backend API to create confirmed booking
      const booking = await createBooking(payload);

      // Trigger celebratory confetti!
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });

      setConfirmedBooking(booking);
      setActiveModal('ticket'); // Transition directly to E-ticket view
    } catch (err) {
      setError(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="font-extrabold text-base">Secure Checkout & Payment</h3>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Order Summary Pill */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2">
              Fare & Order Summary
            </h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>
                  Flight ({selectedFlight.from} ✈ {selectedFlight.to}) × {passengers.length} pax
                </span>
                <span className="font-semibold">{formatPrice(totals.base)}</span>
              </div>
              <div className="flex justify-between text-slate-700 dark:text-slate-300">
                <span>Airport Taxes, Security & Regulatory Fees</span>
                <span className="font-semibold">{formatPrice(totals.taxes)}</span>
              </div>
              {totals.seats > 0 && (
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>Selected Cabin Seat Allocations</span>
                  <span className="font-semibold">+{formatPrice(totals.seats)}</span>
                </div>
              )}
              {totals.addons > 0 && (
                <div className="flex justify-between text-slate-700 dark:text-slate-300">
                  <span>Travel Protection, Meals & Baggage Add-ons</span>
                  <span className="font-semibold">+{formatPrice(totals.addons)}</span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>Promo Discount ({appliedPromo?.code})</span>
                  <span>-{formatPrice(totals.discount)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-sm font-extrabold text-slate-900 dark:text-white">
                <span>Grand Total:</span>
                <span className="text-blue-700 dark:text-blue-400 text-lg">{formatPrice(totals.total)}</span>
              </div>
            </div>
          </div>

          {/* Promo Code Input */}
          <div>
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Enter Promo Code (e.g. FLYSKY, SKYWINGS50)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 p-2.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 uppercase focus:outline-none focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Apply
              </button>
            </form>

            {promoMessage && (
              <p
                className={`text-xs mt-1.5 font-semibold ${
                  promoMessage.success ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {promoMessage.text}
              </p>
            )}
          </div>

          {/* Payment Method Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                Payment Method
              </h4>
              <button
                type="button"
                onClick={handleAutoFillTestCard}
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-bold flex items-center gap-1 bg-blue-50 dark:bg-blue-950/60 px-2 py-1 rounded-lg"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>⚡ Auto-Fill Test Card</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
                { id: 'wallet', label: 'PayPal / Wallet', icon: ShieldCheck },
                { id: 'upi', label: 'UPI / NetBanking', icon: Sparkles }
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                      paymentMethod === m.id
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 text-blue-700 dark:text-blue-300 shadow-sm'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Credit Card Simulation Form */}
            {paymentMethod === 'card' && (
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="4532 •••• •••• 8821"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                      CVV / CVC
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      required
                      placeholder="•••"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 block mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full name as printed on card"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            )}

            {paymentMethod !== 'card' && (
              <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Simulated Instant Gateway ({paymentMethod.toUpperCase()})
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click 'Confirm & Pay' below to complete the simulated checkout securely.
                </p>
              </div>
            )}
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900">
              {error}
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>256-Bit SSL Encrypted Payment</span>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleCompletePayment}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isProcessing ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Pay {formatPrice(totals.total)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
