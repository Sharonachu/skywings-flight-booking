import React, { useState } from 'react';
import {
  Plane,
  Clock,
  Leaf,
  ChevronDown,
  ChevronUp,
  Check,
  Wifi,
  Tv,
  Coffee,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { formatDuration } from '../utils/formatters';

export default function FlightCard({ flight }) {
  const {
    formatPrice,
    setSelectedFlight,
    setSelectedTier,
    setCurrentView
  } = useBooking();

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('fares'); // 'fares' | 'itinerary'

  const handleChooseTier = (tierKey) => {
    setSelectedFlight(flight);
    setSelectedTier(tierKey);
    setCurrentView('seats');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-lg transition-all duration-200 mb-4 overflow-hidden">
      {/* Primary Summary Row */}
      <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Airline & Aircraft Info */}
        <div className="flex items-center gap-3.5 min-w-[200px]">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-sm flex-shrink-0"
            style={{ backgroundColor: flight.airline.color }}
          >
            {flight.airline.code}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{flight.airline.name}</h4>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                ★ {flight.airline.rating}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {flight.flightNumber} • {flight.aircraft}
            </p>
          </div>
        </div>

        {/* Center: Flight Timeline & Duration */}
        <div className="flex-1 max-w-lg">
          <div className="flex items-center justify-between text-slate-800 dark:text-slate-100">
            {/* Departure */}
            <div>
              <span className="text-xl font-extrabold block text-slate-900 dark:text-white">
                {flight.departureTime}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{flight.from}</span>
            </div>

            {/* Flight Path / Stops Bar */}
            <div className="flex-1 px-4 text-center">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">
                {formatDuration(flight.durationMinutes)}
              </span>
              <div className="relative flex items-center justify-center">
                <div className="w-full h-0.5 bg-slate-200 dark:bg-slate-700"></div>
                <div className="absolute w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400"></div>
                <Plane className="absolute text-blue-600 dark:text-blue-400 w-3.5 h-3.5 transform rotate-90" />
              </div>
              <span className={`text-[11px] font-semibold block mt-1 ${
                flight.stops === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
              }`}>
                {flight.stops === 0 ? 'Non-stop' : `1 Stop (${flight.layoverCity})`}
              </span>
            </div>

            {/* Arrival */}
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white">{flight.arrivalTime}</span>
                {flight.nextDay > 0 && (
                  <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1 rounded">
                    +{flight.nextDay}d
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{flight.to}</span>
            </div>
          </div>

          {/* Eco CO2 Emission Badge */}
          <div className="flex items-center gap-3 mt-2 text-xs">
            <span className={`inline-flex items-center gap-1 font-semibold ${
              flight.co2Reduction < 0
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full'
                : 'text-slate-500 dark:text-slate-400'
            }`}>
              <Leaf className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {flight.co2Reduction < 0 ? `${Math.abs(flight.co2Reduction)}% less CO2 emissions` : 'Standard CO2 emissions'}
            </span>
            <span className="text-slate-400 dark:text-slate-600">•</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {flight.seatsRemaining} seats left
            </span>
          </div>
        </div>

        {/* Right: Price & Selection Button */}
        <div className="flex lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 dark:border-slate-800 min-w-[150px]">
          <div className="text-left lg:text-right">
            <span className="text-[10px] text-slate-400 dark:text-slate-400 uppercase font-bold block">From</span>
            <span className="text-2xl font-extrabold text-blue-700 dark:text-blue-400 block">
              {formatPrice(flight.price)}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">per passenger</span>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1"
            >
              <span>{isExpanded ? 'Hide' : 'Fares & Details'}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => handleChooseTier('standard')}
              className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 transition-all shadow-md shadow-blue-500/20 flex items-center gap-1"
            >
              <span>Select</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Drawer: Fare Tiers & Itinerary */}
      {isExpanded && (
        <div className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 p-5 transition-colors">
          {/* Tabs inside drawer */}
          <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('fares')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'fares'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Compare Fare Tiers
            </button>
            <button
              onClick={() => setActiveTab('itinerary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'itinerary'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Flight Amenities & Itinerary
            </button>
          </div>

          {/* FARE TIERS VIEW */}
          {activeTab === 'fares' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Saver */}
              <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Saver</h5>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {formatPrice(flight.fareTiers.saver.price)}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 mb-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>{flight.fareTiers.saver.baggage}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>{flight.fareTiers.saver.seatSelection}</span>
                    </li>
                    <li className="flex items-center gap-2 text-slate-400 dark:text-slate-400">
                      <span className="w-3.5 text-center">✕</span>
                      <span>Non-refundable on cancellation</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => handleChooseTier('saver')}
                  className="w-full py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
                >
                  Select Saver
                </button>
              </div>

              {/* Standard Flex (Recommended) */}
              <div className="bg-blue-50/70 dark:bg-blue-950/40 rounded-xl p-4 border-2 border-blue-500 dark:border-blue-400 shadow-sm flex flex-col justify-between relative">
                <span className="absolute -top-2.5 right-3 bg-blue-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Most Popular
                </span>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-bold text-blue-900 dark:text-blue-300 text-sm">Standard Flex</h5>
                    <span className="text-base font-extrabold text-blue-700 dark:text-blue-400">
                      {formatPrice(flight.fareTiers.standard.price)}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-blue-950 dark:text-blue-100 mb-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span className="font-semibold">{flight.fareTiers.standard.baggage}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span>{flight.fareTiers.standard.seatSelection}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                      <span>{flight.fareTiers.standard.cancellation}</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => handleChooseTier('standard')}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm"
                >
                  Select Standard Flex
                </button>
              </div>

              {/* Premium Flex */}
              <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Premium Flex</h5>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {formatPrice(flight.fareTiers.flex.price)}
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 mb-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span className="font-semibold">{flight.fareTiers.flex.baggage}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>Priority seat & boarding group</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>100% Refundable ticket</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => handleChooseTier('flex')}
                  className="w-full py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
                >
                  Select Premium Flex
                </button>
              </div>
            </div>
          )}

          {/* ITINERARY & AMENITIES VIEW */}
          {activeTab === 'itinerary' && (
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h6 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-3">
                    Flight Itinerary Details
                  </h6>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5"></div>
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {flight.departureTime} • {flight.from}
                        </span>
                        <p className="text-slate-500 dark:text-slate-400">Departure Airport Terminal 1</p>
                      </div>
                    </div>
                    {flight.stops > 0 && (
                      <div className="flex items-start gap-2 pl-4 border-l-2 border-dashed border-amber-300 dark:border-amber-600 ml-1 py-1">
                        <div>
                          <span className="font-bold text-amber-700 dark:text-amber-400">
                            {formatDuration(flight.layoverMinutes)} Layover in {flight.layoverCity}
                          </span>
                          <p className="text-slate-500 dark:text-slate-400">Transit connection on {flight.aircraft}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 mt-1.5"></div>
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          {flight.arrivalTime} • {flight.to}
                        </span>
                        <p className="text-slate-500 dark:text-slate-400">Arrival Terminal</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h6 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-3">
                    In-Flight Amenities & Comfort
                  </h6>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Wifi className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>Free Messaging Wi-Fi</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                      <span>USB & Power at Seat</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Tv className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>4K On-demand Movies</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      <Coffee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Complimentary Meals</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
