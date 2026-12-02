import React, { useState, useEffect } from 'react';
import { Tag, Sparkles, Check } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { getPromos, validatePromo } from '../services/api';

const DEFAULT_PROMOS = [
  { code: 'FLYSKY', title: '15% OFF', desc: '15% OFF up to $75 on all flights', tag: 'Trending', discountValue: 15 },
  { code: 'SKYWINGS50', title: 'FLAT $50 OFF', desc: 'Flat $50 OFF on international flights', tag: 'Global Fare', discountValue: 50 },
  { code: 'SMARTFLY', title: '$40 SAVINGS', desc: 'Instant $40 savings verified via SkyWings Global', tag: 'Smart Fare', discountValue: 40 },
  { code: 'STUDENT50', title: '$60 SPECIAL', desc: 'Student Special: $60 OFF + 1 extra checked bag', tag: 'Student Special', discountValue: 60 }
];

export default function PromosBanner() {
  const { setAppliedPromo, calculateTotal, selectedFlight } = useBooking();
  const [copiedCode, setCopiedCode] = useState(null);
  const [promosList, setPromosList] = useState(DEFAULT_PROMOS);

  useEffect(() => {
    getPromos()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.slice(0, 4).map((p) => ({
            code: p.code,
            title: p.discountType === 'percentage' ? `${p.discountValue}% OFF` : `FLAT $${p.discountValue} OFF`,
            desc: p.description,
            tag: p.code === 'FLYSKY' ? 'Trending' : p.code === 'STUDENT50' ? 'Student Special' : 'Smart Fare',
            discountValue: p.discountValue
          }));
          setPromosList(mapped);
        }
      })
      .catch(() => {
        setPromosList(DEFAULT_PROMOS);
      });
  }, []);

  const handleApply = async (promo) => {
    setCopiedCode(promo.code);
    try {
      const currentTotals = calculateTotal();
      const validation = await validatePromo(promo.code, currentTotals.total || selectedFlight?.price || 300);
      setAppliedPromo({
        code: validation.code,
        discountAmount: validation.discountAmount,
        description: validation.description
      });
    } catch {
      // Fallback with standard discount
      setAppliedPromo({
        code: promo.code,
        discountAmount: promo.discountValue || 40,
        description: promo.desc
      });
    }
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 py-4 px-5 sm:px-6 rounded-3xl shadow-lg mb-8 text-white">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-amber-400/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Exclusive Deals & Instant Coupons
          </span>
        </div>
        <span className="text-xs text-blue-200 hidden sm:inline">
          Tap any coupon to apply instantly to your cart
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {promosList.map((p) => {
          const isCopied = copiedCode === p.code;
          return (
            <div
              key={p.code}
              onClick={() => handleApply(p)}
              className="group cursor-pointer bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/10 hover:border-amber-400/50 rounded-2xl p-4 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    {p.tag}
                  </span>
                  <span className="text-xs font-mono font-bold tracking-wider text-white bg-slate-800/80 px-2 py-0.5 rounded border border-white/20">
                    {p.code}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mt-1 group-hover:text-amber-300 transition-colors">
                  {p.title}
                </h4>
                <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{p.desc}</p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-xs font-semibold">
                <span className="text-amber-400 flex items-center gap-1 text-[11px]">
                  <Tag className="w-3 h-3" />
                  Apply Coupon
                </span>
                {isCopied && (
                  <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                    <Check className="w-3 h-3" /> Applied
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
