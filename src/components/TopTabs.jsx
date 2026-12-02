import React from 'react';
import { Award, DollarSign, Zap } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function TopTabs() {
  const {
    activeSortTab,
    setActiveSortTab,
    searchResults,
    formatPrice
  } = useBooking();

  if (!searchResults || !searchResults.flights?.length) return null;

  const tabs = [
    {
      id: 'best',
      label: 'Best',
      desc: 'Optimal balance of price & speed',
      price: searchResults.bestPrice,
      icon: Award
    },
    {
      id: 'cheapest',
      label: 'Cheapest',
      desc: 'Lowest fare available',
      price: searchResults.cheapestPrice,
      icon: DollarSign
    },
    {
      id: 'fastest',
      label: 'Fastest',
      desc: 'Shortest travel duration',
      price: searchResults.fastestPrice,
      icon: Zap
    }
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-3 mb-8 transition-colors duration-200">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSortTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSortTab(tab.id)}
              className={`p-4 sm:p-4.5 rounded-2xl text-left transition-all border relative flex flex-col justify-between ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-300 dark:ring-blue-900'
                  : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/50 dark:border-slate-700/50'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isActive ? 'bg-white/20 text-amber-300' : 'bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300'}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-wider">{tab.label}</span>
                </div>
                <span className={`text-base font-extrabold ${isActive ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                  {formatPrice(tab.price)}
                </span>
              </div>
              <p className={`text-xs ${isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                {tab.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
