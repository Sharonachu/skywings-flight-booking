import React, { useState, useEffect, useRef } from 'react';
import {
  PlaneTakeoff,
  PlaneLanding,
  Calendar,
  Users,
  ArrowLeftRight,
  Search,
  ChevronDown,
  GraduationCap,
  Shield,
  HeartHandshake,
  Check
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { searchAirports } from '../services/api';

export default function FlightSearch() {
  const {
    searchParams,
    setSearchParams,
    executeSearch,
    isSearching,
    setActiveModal
  } = useBooking();

  // Autocomplete state
  const [fromQuery, setFromQuery] = useState(`${searchParams.fromCity} (${searchParams.from})`);
  const [toQuery, setToQuery] = useState(`${searchParams.toCity} (${searchParams.to})`);
  const [fromAirports, setFromAirports] = useState([]);
  const [toAirports, setToAirports] = useState([]);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [showPaxDropdown, setShowPaxDropdown] = useState(false);

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const paxRef = useRef(null);
  const fromTimerRef = useRef(null);
  const toTimerRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (fromRef.current && !fromRef.current.contains(e.target)) setShowFromDropdown(false);
      if (toRef.current && !toRef.current.contains(e.target)) setShowToDropdown(false);
      if (paxRef.current && !paxRef.current.contains(e.target)) setShowPaxDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (fromTimerRef.current) clearTimeout(fromTimerRef.current);
      if (toTimerRef.current) clearTimeout(toTimerRef.current);
    };
  }, []);

  // Sync text inputs if searchParams change externally (e.g., from quick route pills)
  useEffect(() => {
    setFromQuery(`${searchParams.fromCity || searchParams.from} (${searchParams.from})`);
    setToQuery(`${searchParams.toCity || searchParams.to} (${searchParams.to})`);
  }, [searchParams.from, searchParams.to, searchParams.fromCity, searchParams.toCity]);

  // Fetch airport suggestions with 200ms debounce (fixes CODE-01)
  const handleFromSearch = (val) => {
    setFromQuery(val);
    setShowFromDropdown(true);
    if (fromTimerRef.current) clearTimeout(fromTimerRef.current);
    fromTimerRef.current = setTimeout(async () => {
      try {
        const list = await searchAirports(val);
        setFromAirports(list);
      } catch {
        setFromAirports([]);
      }
    }, 200);
  };

  const handleToSearch = (val) => {
    setToQuery(val);
    setShowToDropdown(true);
    if (toTimerRef.current) clearTimeout(toTimerRef.current);
    toTimerRef.current = setTimeout(async () => {
      try {
        const list = await searchAirports(val);
        setToAirports(list);
      } catch {
        setToAirports([]);
      }
    }, 200);
  };

  const handleSelectFrom = (airport) => {
    setSearchParams((prev) => ({
      ...prev,
      from: airport.code,
      fromCity: airport.city,
      fromName: airport.name
    }));
    setFromQuery(`${airport.city} (${airport.code})`);
    setShowFromDropdown(false);
  };

  const handleSelectTo = (airport) => {
    setSearchParams((prev) => ({
      ...prev,
      to: airport.code,
      toCity: airport.city,
      toName: airport.name
    }));
    setToQuery(`${airport.city} (${airport.code})`);
    setShowToDropdown(false);
  };

  const handleSwap = () => {
    const tempFrom = searchParams.from;
    const tempFromCity = searchParams.fromCity;
    const tempFromName = searchParams.fromName;

    setSearchParams((prev) => ({
      ...prev,
      from: prev.to,
      fromCity: prev.toCity,
      fromName: prev.toName,
      to: tempFrom,
      toCity: tempFromCity,
      toName: tempFromName
    }));

    setFromQuery(`${searchParams.toCity} (${searchParams.to})`);
    setToQuery(`${tempFromCity} (${tempFrom})`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    executeSearch();
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/60 dark:shadow-none border border-slate-100 dark:border-slate-800 p-6 sm:p-7 mb-8 transition-colors duration-200">
      {/* Top Header: Trip Type, Passengers, Cabin Class & Low-Fare Calendar */}
      <div className="flex flex-wrap items-center justify-between gap-5 pb-5 border-b border-slate-100 dark:border-slate-800 mb-6">
        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
          {/* Trip Type Selector */}
          <div className="inline-flex bg-slate-100 dark:bg-slate-800/90 p-1.5 rounded-2xl gap-1.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setSearchParams((prev) => ({ ...prev, tripType: 'one-way' }))}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                searchParams.tripType === 'one-way'
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-sky-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              One-way
            </button>
            <button
              type="button"
              onClick={() => setSearchParams((prev) => ({ ...prev, tripType: 'round-trip' }))}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                searchParams.tripType === 'round-trip'
                  ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-sky-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Round-trip
            </button>
          </div>

          {/* Passenger & Cabin Popover */}
          <div className="relative" ref={paxRef}>
            <button
              type="button"
              onClick={() => setShowPaxDropdown(!showPaxDropdown)}
              className="flex items-center gap-2.5 px-4 py-2 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/70 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-2xs"
            >
              <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>
                {searchParams.passengers} Passenger{searchParams.passengers > 1 ? 's' : ''} •{' '}
                {searchParams.cabinClass === 'economy'
                  ? 'Economy'
                  : searchParams.cabinClass === 'premium_economy'
                  ? 'Premium Economy'
                  : searchParams.cabinClass === 'business'
                  ? 'Business'
                  : 'First'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
            </button>

            {showPaxDropdown && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-4 z-30">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">Adults</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Age 12+</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSearchParams((prev) => ({
                            ...prev,
                            passengers: Math.max(1, prev.passengers - 1)
                          }))
                        }
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100 w-4 text-center">
                        {searchParams.passengers}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSearchParams((prev) => ({
                            ...prev,
                            passengers: Math.min(9, prev.passengers + 1)
                          }))
                        }
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">Cabin Class</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'economy', label: 'Economy' },
                      { id: 'premium_economy', label: 'Prem. Economy' },
                      { id: 'business', label: 'Business' },
                      { id: 'first', label: 'First Class' }
                    ].map((cls) => (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => {
                          setSearchParams((prev) => ({ ...prev, cabinClass: cls.id }));
                          setShowPaxDropdown(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold text-left transition-all ${
                          searchParams.cabinClass === cls.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cls.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Low-Fare Calendar Trigger */}
        <button
          type="button"
          onClick={() => setActiveModal('calendar')}
          className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-bold transition-all shadow-2xs group"
        >
          <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
          <span>📅 Date & Price Grid</span>
          <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ml-1">
            Best Value
          </span>
        </button>
      </div>

      {/* Main Search Bar Form */}
      <form onSubmit={handleFormSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
          {/* FROM Input */}
          <div className="md:col-span-4 relative" ref={fromRef}>
            <div className="relative flex items-center border border-slate-200 dark:border-slate-700 rounded-2xl p-3 focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 transition-all bg-slate-50/50 dark:bg-slate-800/50">
              <PlaneTakeoff className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-3 flex-shrink-0" />
              <div className="w-full">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider">
                  From (Origin)
                </span>
                <input
                  type="text"
                  value={fromQuery}
                  onChange={(e) => handleFromSearch(e.target.value)}
                  onFocus={() => {
                    handleFromSearch('');
                    setShowFromDropdown(true);
                  }}
                  placeholder="Enter city or airport code"
                  className="w-full bg-transparent font-bold text-slate-800 dark:text-white text-sm focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>
            </div>

            {/* From Dropdown */}
            {showFromDropdown && (
              <div className="absolute left-0 top-full mt-1.5 w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 max-h-60 overflow-y-auto z-40 p-2">
                {fromAirports.length === 0 ? (
                  <p className="text-xs text-slate-400 p-2 text-center">No airports found</p>
                ) : (
                  fromAirports.map((a) => (
                    <div
                      key={a.code}
                      onClick={() => handleSelectFrom(a)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{a.flag}</span>
                        <div>
                          <span className="text-xs font-bold text-slate-800 dark:text-white block">
                            {a.city}, {a.country}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{a.name}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-extrabold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {a.code}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Swap Button (Absolute/Center on large screens) */}
          <div className="hidden md:flex items-center justify-center -mx-5 z-20">
            <button
              type="button"
              onClick={handleSwap}
              className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 shadow-md flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 hover:scale-110 active:scale-95 transition-all text-blue-600 dark:text-blue-400"
              title="Swap origin and destination"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* TO Input */}
          <div className="md:col-span-4 relative" ref={toRef}>
            <div className="relative flex items-center border border-slate-200 dark:border-slate-700 rounded-2xl p-3 focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 transition-all bg-slate-50/50 dark:bg-slate-800/50">
              <PlaneLanding className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-3 flex-shrink-0" />
              <div className="w-full">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider">
                  To (Destination)
                </span>
                <input
                  type="text"
                  value={toQuery}
                  onChange={(e) => handleToSearch(e.target.value)}
                  onFocus={() => {
                    handleToSearch('');
                    setShowToDropdown(true);
                  }}
                  placeholder="Enter destination city"
                  className="w-full bg-transparent font-bold text-slate-800 dark:text-white text-sm focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>
            </div>

            {/* To Dropdown */}
            {showToDropdown && (
              <div className="absolute left-0 top-full mt-1.5 w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 max-h-60 overflow-y-auto z-40 p-2">
                {toAirports.length === 0 ? (
                  <p className="text-xs text-slate-400 p-2 text-center">No airports found</p>
                ) : (
                  toAirports.map((a) => (
                    <div
                      key={a.code}
                      onClick={() => handleSelectTo(a)}
                      className="flex items-center justify-between p-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{a.flag}</span>
                        <div>
                          <span className="text-xs font-bold text-slate-800 dark:text-white block">
                            {a.city}, {a.country}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{a.name}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-extrabold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {a.code}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* DATES & SEARCH BUTTON (Supports Round-Trip Return Date ARCH-02) */}
          <div className="md:col-span-4 flex flex-col sm:flex-row items-center gap-2">
            <div className="flex-1 w-full relative flex items-center border border-slate-200 dark:border-slate-700 rounded-2xl p-3 focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 transition-all bg-slate-50/50 dark:bg-slate-800/50">
              <Calendar className="w-5 h-5 text-amber-500 mr-2.5 flex-shrink-0" />
              <div className="w-full">
                <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider">
                  Departure Date
                </span>
                <input
                  type="date"
                  value={searchParams.departureDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    const newDep = e.target.value;
                    setSearchParams((prev) => ({
                      ...prev,
                      departureDate: newDep,
                      returnDate: prev.returnDate && prev.returnDate < newDep ? newDep : prev.returnDate
                    }));
                  }}
                  className="w-full bg-transparent font-bold text-slate-800 dark:text-white text-sm focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
                />
              </div>
            </div>

            {searchParams.tripType === 'round-trip' && (
              <div className="flex-1 w-full relative flex items-center border border-slate-200 dark:border-slate-700 rounded-2xl p-3 focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30 transition-all bg-slate-50/50 dark:bg-slate-800/50 animate-fade-in">
                <Calendar className="w-5 h-5 text-indigo-500 mr-2.5 flex-shrink-0" />
                <div className="w-full">
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider">
                    Return Date
                  </span>
                  <input
                    type="date"
                    value={searchParams.returnDate || ''}
                    min={searchParams.departureDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) =>
                      setSearchParams((prev) => ({ ...prev, returnDate: e.target.value }))
                    }
                    className="w-full bg-transparent font-bold text-slate-800 dark:text-white text-sm focus:outline-none cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSearching}
              className="w-full sm:w-auto h-full px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 flex-shrink-0"
            >
              {isSearching ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Special Fares Selectors */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 mt-2">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-bold mr-1">Special Fares:</span>

            {[
              { id: 'regular', label: 'Regular', icon: null, badge: null },
              { id: 'student', label: 'Student', icon: GraduationCap, badge: 'Extra 10kg Bag' },
              { id: 'senior', label: 'Senior Citizen', icon: HeartHandshake, badge: 'Up to 10% Off' },
              { id: 'armed_forces', label: 'Armed Forces', icon: Shield, badge: 'Special Rates' }
            ].map((f) => {
              const Icon = f.icon;
              const isSelected = searchParams.specialFare === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSearchParams((prev) => ({ ...prev, specialFare: f.id }))}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-500 dark:border-blue-400 shadow-2xs'
                      : 'bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                  <span>{f.label}</span>
                  {f.badge && (
                    <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ml-0.5">
                      {f.badge}
                    </span>
                  )}
                  {isSelected && <Check className="w-3 h-3 text-blue-700 dark:text-blue-400 ml-0.5" />}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block font-medium">
            Best Price Guarantee • No Hidden Charges
          </span>
        </div>
      </form>
    </div>
  );
}
