import React from 'react';
import { TrendingUp } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function QuickRoutes() {
  const { searchParams, setSearchParams, executeSearch } = useBooking();

  const routes = [
    { from: 'DEL', fromCity: 'New Delhi', to: 'BOM', toCity: 'Mumbai', flag1: '🇮🇳', flag2: '🇮🇳', label: 'Delhi ✈ Mumbai' },
    { from: 'DEL', fromCity: 'New Delhi', to: 'GOI', toCity: 'Goa', flag1: '🇮🇳', flag2: '🇮🇳', label: 'Delhi ✈ Goa 🏖️' },
    { from: 'DEL', fromCity: 'New Delhi', to: 'SXR', toCity: 'Srinagar', flag1: '🇮🇳', flag2: '🇮🇳', label: 'Delhi ✈ Kashmir 🏔️' },
    { from: 'BOM', fromCity: 'Mumbai', to: 'DXB', toCity: 'Dubai', flag1: '🇮🇳', flag2: '🇦🇪', label: 'Mumbai ✈ Dubai 🏙️' },
    { from: 'BLR', fromCity: 'Bengaluru', to: 'SIN', toCity: 'Singapore', flag1: '🇮🇳', flag2: '🇸🇬', label: 'Bangalore ✈ Singapore 🦁' },
    { from: 'BOM', fromCity: 'Mumbai', to: 'DPS', toCity: 'Bali', flag1: '🇮🇳', flag2: '🇮🇩', label: 'Mumbai ✈ Bali 🌴' },
    { from: 'DEL', fromCity: 'New Delhi', to: 'LHR', toCity: 'London', flag1: '🇮🇳', flag2: '🇬🇧', label: 'Delhi ✈ London 🎡' }
  ];

  const handleSelectRoute = (r) => {
    const updated = {
      ...searchParams,
      from: r.from,
      fromCity: r.fromCity,
      to: r.to,
      toCity: r.toCity
    };
    setSearchParams(updated);
    executeSearch(updated);
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
          <TrendingUp className="w-3.5 h-3.5" />
        </div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Popular & Trending Routes
        </span>
      </div>
      <div className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scrollbar-none">
        {routes.map((r, idx) => {
          const isActive = searchParams.from === r.from && searchParams.to === r.to;
          return (
            <button
              key={idx}
              onClick={() => handleSelectRoute(r)}
              className={`flex-shrink-0 flex items-center gap-2.5 px-4 py-2 rounded-2xl text-xs font-bold border transition-all ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300 dark:ring-blue-900'
                  : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 shadow-2xs'
              }`}
            >
              <span>{r.flag1}</span>
              <span>{r.label}</span>
              <span>{r.flag2}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
