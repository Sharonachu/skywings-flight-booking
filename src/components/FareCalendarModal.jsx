import React from 'react';
import { X, Calendar, TrendingDown } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function FareCalendarModal() {
  const {
    activeModal,
    setActiveModal,
    searchResults,
    searchParams,
    setSearchParams,
    executeSearch,
    formatPrice
  } = useBooking();

  if (activeModal !== 'calendar') return null;

  const dates = searchResults?.fareCalendar || [];
  const minPrice = searchResults?.cheapestPrice || 0;

  const handleSelectDate = (d) => {
    const updated = {
      ...searchParams,
      departureDate: d.date
    };
    setSearchParams(updated);
    executeSearch(updated);
    setActiveModal(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Lowest Fare Date Grid</h3>
              <p className="text-xs text-blue-200">
                Smart Fare Matrix: Explore prices across adjacent travel dates
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Route Info & Insight Pill */}
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5 mb-6 text-emerald-900 dark:text-emerald-200">
            <div className="flex items-center gap-2.5">
              <TrendingDown className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block">
                  Price Insight
                </span>
                <p className="text-sm font-semibold">
                  Fares are currently at an optimal low. Booking departing midweek can save up to 25%!
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 dark:text-slate-400 block">Starting from</span>
              <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatPrice(minPrice)}
              </span>
            </div>
          </div>

          {/* 14-day Calendar Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {dates.map((d) => {
              const isSelected = d.date === searchParams.departureDate;
              return (
                <button
                  key={d.date}
                  onClick={() => handleSelectDate(d)}
                  className={`p-3 rounded-xl border text-center transition-all relative flex flex-col items-center justify-between min-h-[90px] ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300 dark:ring-blue-700'
                      : d.isCheapest
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 hover:border-emerald-500 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {d.isCheapest && (
                    <span className="absolute -top-2 right-1.5 bg-emerald-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      Lowest
                    </span>
                  )}
                  <div>
                    <span className={`text-[11px] font-semibold block uppercase ${isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      {d.dayName}
                    </span>
                    <span className={`text-sm font-bold block ${isSelected ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                      {d.formatted}
                    </span>
                  </div>

                  <div className="mt-2">
                    <span className={`text-sm font-extrabold block ${
                      isSelected
                        ? 'text-white'
                        : d.isCheapest
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : d.isHigh
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}>
                      {formatPrice(d.price)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                Cheapest Deal
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block"></span>
                Currently Selected
              </span>
            </div>
            <span>Click any day to update flight results</span>
          </div>
        </div>
      </div>
    </div>
  );
}
