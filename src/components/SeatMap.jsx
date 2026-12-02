import React, { useState, useEffect } from 'react';
import {
  Plane,
  ArrowLeft,
  Check,
  User,
  AlertCircle
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { getFlightSeats } from '../services/api';

export default function SeatMap() {
  const {
    selectedFlight,
    selectedTier,
    selectedSeats,
    setSelectedSeats,
    passengers,
    setCurrentView,
    formatPrice,
    calculateTotal
  } = useBooking();

  const [seatData, setSeatData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activePassengerIndex, setActivePassengerIndex] = useState(0);

  const fetchSeats = () => {
    if (!selectedFlight) return;
    setLoading(true);
    setLoadError(null);
    getFlightSeats(selectedFlight.id)
      .then((data) => {
        setSeatData(data);
      })
      .catch((err) => {
        setLoadError(err.message || 'Unable to load cabin layout. You may proceed; standard seats will be assigned automatically.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSeats();
  }, [selectedFlight]);

  if (!selectedFlight) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 dark:text-slate-400 mb-4">No flight selected.</p>
        <button
          onClick={() => setCurrentView('search')}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold"
        >
          Return to Search
        </button>
      </div>
    );
  }

  const handleSeatClick = (seat) => {
    if (seat.isOccupied) return;

    const existingIndex = selectedSeats.findIndex((s) => s?.id === seat.id);
    const updated = [...selectedSeats];

    if (existingIndex !== -1) {
      if (existingIndex === activePassengerIndex) {
        updated[activePassengerIndex] = null;
      } else {
        updated[existingIndex] = null;
        updated[activePassengerIndex] = seat;
      }
    } else {
      updated[activePassengerIndex] = seat;
      if (activePassengerIndex < passengers.length - 1) {
        setActivePassengerIndex(activePassengerIndex + 1);
      }
    }

    setSelectedSeats(updated);
  };

  const totals = calculateTotal();

  return (
    <div className="max-w-6xl mx-auto py-6 animate-fade-in">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentView('search')}
          className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-bold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Flight Results</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 dark:text-slate-400">Step 2 of 4:</span>
          <span className="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800">
            Select Your Seats
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT / CENTER: Interactive Airplane Fuselage */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-200">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{selectedFlight.airline.name}</span>
                <span className="text-xs font-mono font-normal text-slate-500 dark:text-slate-400">
                  {selectedFlight.aircraft}
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedFlight.from} ✈ {selectedFlight.to} • {selectedFlight.departureTime}
              </p>
            </div>

            {/* Passenger Selector Tabs */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {passengers.map((p, idx) => {
                const assignedSeat = selectedSeats[idx];
                const isActive = activePassengerIndex === idx;
                return (
                  <button
                    key={idx}
                    onClick={() => setActivePassengerIndex(idx)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Pax {idx + 1}</span>
                    {assignedSeat && (
                      <span className={`text-[10px] px-1 rounded ${isActive ? 'bg-white/20' : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'}`}>
                        {assignedSeat.id}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seat Map Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 py-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl mb-8 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center text-[10px]">
                ✓
              </div>
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-400 flex items-center justify-center text-[10px]">
                ✕
              </div>
              <span>Occupied</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/40"></div>
              <span>Extra Legroom (+{formatPrice(25)})</span>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Loading 3D aircraft cabin layout...</p>
            </div>
          ) : loadError ? (
            <div className="p-6 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-3xl text-center max-w-md mx-auto my-8">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-amber-600 dark:text-amber-400" />
              <h4 className="font-bold text-sm text-amber-800 dark:text-amber-200">Seat Map Notice</h4>
              <p className="text-xs mt-1 text-amber-700 dark:text-amber-300">{loadError}</p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  onClick={fetchSeats}
                  className="px-3 py-1.5 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700"
                >
                  Retry Loading
                </button>
                <button
                  onClick={() => setCurrentView('passengers')}
                  className="px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
                >
                  Proceed Anyway
                </button>
              </div>
            </div>
          ) : (
            /* Airplane Fuselage */
            <div className="max-w-md mx-auto relative bg-slate-50 dark:bg-slate-800/40 rounded-t-[100px] rounded-b-3xl border-4 border-slate-200 dark:border-slate-700 p-6 pt-12 shadow-inner">
              {/* Cockpit Indicator */}
              <div className="text-center mb-8">
                <Plane className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto transform -rotate-45" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mt-1">
                  Front of Aircraft (Cockpit)
                </span>
              </div>

              {/* Rows */}
              <div className="space-y-2.5">
                {seatData?.rows?.map((row) => {
                  const isExit = row.isExitRow;
                  return (
                    <div key={row.rowNumber} className="relative">
                      {isExit && (
                        <div className="text-center my-3 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 py-0.5 rounded-full uppercase tracking-wider">
                          🚨 Emergency Exit Row - Extra Legroom
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-1">
                        {/* Left 3 seats (A, B, C) */}
                        <div className="flex items-center gap-1.5">
                          {row.seats
                            .filter((s) => ['A', 'B', 'C'].includes(s.col))
                            .map((seat) => {
                              const isOccupied = seat.isOccupied;
                              const isAssignedToThisPax =
                                selectedSeats[activePassengerIndex]?.id === seat.id;
                              const isAssignedToAnyPax = selectedSeats.some(
                                (s) => s?.id === seat.id
                              );

                              let seatClasses = 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-blue-500 dark:hover:border-blue-400 text-slate-700 dark:text-slate-200';

                              if (isOccupied) {
                                seatClasses = 'bg-slate-200 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600 cursor-not-allowed';
                              } else if (isAssignedToThisPax) {
                                seatClasses = 'bg-blue-600 border-blue-600 text-white font-extrabold shadow-md ring-2 ring-blue-300 dark:ring-blue-800';
                              } else if (isAssignedToAnyPax) {
                                seatClasses = 'bg-emerald-600 border-emerald-600 text-white font-extrabold';
                              } else if (seat.type === 'first') {
                                seatClasses = 'bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-200';
                              } else if (seat.type === 'business') {
                                seatClasses = 'bg-indigo-50 dark:bg-indigo-950/50 border-2 border-indigo-400 dark:border-indigo-500 text-indigo-900 dark:text-indigo-200';
                              } else if (seat.type === 'extra_legroom') {
                                seatClasses = 'bg-amber-50/60 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-600 text-slate-800 dark:text-slate-200';
                              }

                              return (
                                <button
                                  key={seat.id}
                                  disabled={isOccupied}
                                  onClick={() => handleSeatClick(seat)}
                                  title={`${seat.id} (${seat.type}) - ${seat.price > 0 ? formatPrice(seat.price) : 'Free'}`}
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold transition-all relative group ${seatClasses}`}
                                >
                                  {isOccupied ? '✕' : isAssignedToThisPax ? '✓' : seat.col}
                                </button>
                              );
                            })}
                        </div>

                        {/* Aisle Row Number */}
                        <span className="w-6 text-center text-xs font-mono font-bold text-slate-400 dark:text-slate-500">
                          {row.rowNumber}
                        </span>

                        {/* Right 3 seats (D, E, F) */}
                        <div className="flex items-center gap-1.5">
                          {row.seats
                            .filter((s) => ['D', 'E', 'F'].includes(s.col))
                            .map((seat) => {
                              const isOccupied = seat.isOccupied;
                              const isAssignedToThisPax =
                                selectedSeats[activePassengerIndex]?.id === seat.id;
                              const isAssignedToAnyPax = selectedSeats.some(
                                (s) => s?.id === seat.id
                              );

                              let seatClasses = 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-blue-500 dark:hover:border-blue-400 text-slate-700 dark:text-slate-200';

                              if (isOccupied) {
                                seatClasses = 'bg-slate-200 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-600 cursor-not-allowed';
                              } else if (isAssignedToThisPax) {
                                seatClasses = 'bg-blue-600 border-blue-600 text-white font-extrabold shadow-md ring-2 ring-blue-300 dark:ring-blue-800';
                              } else if (isAssignedToAnyPax) {
                                seatClasses = 'bg-emerald-600 border-emerald-600 text-white font-extrabold';
                              } else if (seat.type === 'first') {
                                seatClasses = 'bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-200';
                              } else if (seat.type === 'business') {
                                seatClasses = 'bg-indigo-50 dark:bg-indigo-950/50 border-2 border-indigo-400 dark:border-indigo-500 text-indigo-900 dark:text-indigo-200';
                              } else if (seat.type === 'extra_legroom') {
                                seatClasses = 'bg-amber-50/60 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-600 text-slate-800 dark:text-slate-200';
                              }

                              return (
                                <button
                                  key={seat.id}
                                  disabled={isOccupied}
                                  onClick={() => handleSeatClick(seat)}
                                  title={`${seat.id} (${seat.type}) - ${seat.price > 0 ? formatPrice(seat.price) : 'Free'}`}
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold transition-all relative group ${seatClasses}`}
                                >
                                  {isOccupied ? '✕' : isAssignedToThisPax ? '✓' : seat.col}
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Rear Aircraft Tail */}
              <div className="text-center mt-8 pt-4 border-t border-slate-200 dark:border-slate-700">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                  Galley & Rear Restrooms
                </span>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Selected Seats Summary & Proceed to Passenger Details */}
        <div className="lg:col-span-4 space-y-4 sticky top-24">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-200">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-4">
              Booking Breakdown
            </h3>

            {/* Flight snippet */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl mb-4 text-xs">
              <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-100 mb-1">
                <span>{selectedFlight.airline.name}</span>
                <span className="capitalize text-blue-700 dark:text-blue-400">{selectedTier} Tier</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400">
                {selectedFlight.from} ✈ {selectedFlight.to} • {selectedFlight.departureDate}
              </p>
            </div>

            {/* Seat assignment status per passenger */}
            <div className="space-y-2 mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                Seat Assignments
              </h4>
              {passengers.map((p, idx) => {
                const s = selectedSeats[idx];
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Passenger {idx + 1}</span>
                    </div>
                    {s ? (
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded">
                          {s.id}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {s.price > 0 ? `+${formatPrice(s.price)}` : 'Free'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-semibold text-[11px]">
                        Not chosen (auto-assigned)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Total Price & Action */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mb-6">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1">
                <span>Base Fares & Taxes:</span>
                <span>{formatPrice(totals.base + totals.taxes)}</span>
              </div>
              {totals.seats > 0 && (
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1">
                  <span>Seat Selection Fees:</span>
                  <span>+{formatPrice(totals.seats)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-base font-extrabold text-slate-900 dark:text-white mt-2">
                <span>Total Amount:</span>
                <span className="text-blue-700 dark:text-blue-400 text-xl">{formatPrice(totals.total)}</span>
              </div>
            </div>

            <button
              onClick={() => setCurrentView('passengers')}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all"
            >
              <span>Continue to Passenger Details</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
