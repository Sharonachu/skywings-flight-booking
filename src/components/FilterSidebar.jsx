import React, { useState } from 'react';
import { Filter, RotateCcw, Bell } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function FilterSidebar() {
  const { filters, setFilters, searchResults, formatPrice } = useBooking();
  const [trackingEnabled, setTrackingEnabled] = useState(false);

  if (!searchResults || !searchResults.flights?.length) return null;

  const airlines = searchResults.airlineSummary || [];
  const maxAvailablePrice = Math.max(...searchResults.flights.map((f) => f.price));
  const minAvailablePrice = Math.min(...searchResults.flights.map((f) => f.price));

  const handleAirlineToggle = (code) => {
    setFilters((prev) => {
      const exists = prev.selectedAirlines.includes(code);
      return {
        ...prev,
        selectedAirlines: exists
          ? prev.selectedAirlines.filter((c) => c !== code)
          : [...prev.selectedAirlines, code]
      };
    });
  };

  const handleReset = () => {
    setFilters({
      stops: 'all',
      maxPrice: maxAvailablePrice,
      selectedAirlines: [],
      timeWindow: 'all'
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-4 sm:p-4.5 sticky top-24 transition-colors duration-200">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Filter Flights</h3>
        </div>
        <button
          onClick={handleReset}
          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* STOPS FILTER */}
      <div className="mb-6">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-3">
          Stops
        </h4>
        <div className="space-y-2">
          {[
            { id: 'all', label: 'All Flights' },
            { id: 'direct', label: 'Direct flights only (Non-stop)' },
            { id: 'one_stop', label: '1 Stop max' }
          ].map((s) => (
            <label
              key={s.id}
              className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <input
                type="radio"
                name="stops_filter"
                checked={filters.stops === s.id}
                onChange={() => setFilters((prev) => ({ ...prev, stops: s.id }))}
                className="w-4 h-4 text-blue-600 border-slate-300 dark:border-slate-600 focus:ring-blue-500 cursor-pointer"
              />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* PRICE RANGE SLIDER */}
      <div className="mb-6 pt-5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
            Max Price
          </h4>
          <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
            {formatPrice(filters.maxPrice || maxAvailablePrice)}
          </span>
        </div>
        <input
          type="range"
          min={minAvailablePrice}
          max={maxAvailablePrice}
          value={filters.maxPrice || maxAvailablePrice}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))
          }
          className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 dark:text-slate-400 mt-1 font-mono">
          <span>{formatPrice(minAvailablePrice)}</span>
          <span>{formatPrice(maxAvailablePrice)}</span>
        </div>
      </div>

      {/* AIRLINES FILTER WITH STARTING PRICES */}
      <div className="mb-6 pt-5 border-t border-slate-100 dark:border-slate-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-3">
          Airlines
        </h4>
        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
          {airlines.map((a) => {
            const isChecked = filters.selectedAirlines.includes(a.code);
            return (
              <label
                key={a.code}
                className="flex items-center justify-between text-xs cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleAirlineToggle(a.code)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300 dark:border-slate-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="text-slate-700 dark:text-slate-300 font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {a.name}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400 dark:text-slate-400 font-semibold">
                  from {formatPrice(a.minPrice)}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* DEPARTURE TIME WINDOWS */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2.5">
          Departure Times
        </h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'all', label: 'Anytime' },
            { id: 'morning', label: 'Morning (06:00-12:00)' },
            { id: 'afternoon', label: 'Afternoon (12:00-18:00)' },
            { id: 'night', label: 'Night (18:00+)' }
          ].map((w) => (
            <button
              key={w.id}
              onClick={() => setFilters((prev) => ({ ...prev, timeWindow: w.id }))}
              className={`p-2 rounded-xl text-left border text-[11px] font-semibold transition-all ${
                filters.timeWindow === w.id
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-500'
                  : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* SMART FARE TRACKING WIDGET */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
        <div className="flex items-center justify-between p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/60 flex items-center justify-center text-blue-600 dark:text-blue-300">
              <Bell className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-extrabold text-slate-800 dark:text-slate-100 block leading-tight">Track Fares</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Alerts when prices drop</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTrackingEnabled(!trackingEnabled)}
            className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
              trackingEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${
                trackingEnabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
