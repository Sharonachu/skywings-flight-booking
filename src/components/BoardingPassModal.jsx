import React from 'react';
import { X, Plane, Printer } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function BoardingPassModal() {
  const { activeModal, setActiveModal, boardingPassData } = useBooking();

  if (activeModal !== 'boardingPass' || !boardingPassData) return null;

  const b = boardingPassData;
  const p = b.passengers[0] || { firstName: 'Traveler', lastName: 'Passenger' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col">
        {/* Pass Top Banner */}
        <div className="p-6 bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white relative">
          <button
            onClick={() => setActiveModal(null)}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-4">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300">
              Web Check-In Verified • Digital Boarding Pass
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-3xl font-black block">{b.flight.from}</span>
              <span className="text-xs text-blue-200">Terminal {b.terminal}</span>
            </div>
            <Plane className="w-6 h-6 text-amber-400" />
            <div className="text-right">
              <span className="text-3xl font-black block">{b.flight.to}</span>
              <span className="text-xs text-blue-200">Gate {b.gate}</span>
            </div>
          </div>
        </div>

        {/* Pass Details */}
        <div className="p-6 space-y-4 bg-slate-50 dark:bg-slate-800/50">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Passenger</span>
              <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                {p.title} {p.firstName} {p.lastName}
              </span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Flight No.</span>
              <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">{b.flight.flightNumber}</span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Boarding Time</span>
              <span className="font-extrabold text-blue-700 dark:text-blue-400 text-sm">
                {b.boardingTime || '45 mins prior'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Seat</span>
              <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 text-base">
                {p.seat}
              </span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Boarding Group</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{b.boardingGroup}</span>
            </div>
            <div>
              <span className="text-slate-400 dark:text-slate-400 uppercase font-bold text-[10px] block">Gate Closes</span>
              <span className="font-bold text-rose-600 dark:text-rose-400">15m before departure</span>
            </div>
          </div>

          {/* Scannable Barcode Strip */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 text-center">
            <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
              <svg className="w-full h-12 text-slate-900 dark:text-slate-100" viewBox="0 0 240 40">
                {Array.from({ length: 60 }).map((_, i) => (
                  <rect
                    key={i}
                    x={i * 4 + 2}
                    y="0"
                    width={i % 4 === 0 ? '3' : i % 2 === 0 ? '2' : '1'}
                    height="40"
                    fill="currentColor"
                  />
                ))}
              </svg>
            </div>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-1.5">
              PNR: {b.pnr} // TICKET: {b.ticketNumber}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Save to Apple Wallet / Google Pay</span>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Pass</span>
          </button>
        </div>
      </div>
    </div>
  );
}
