import React from 'react';
import {
  X,
  Printer,
  Plane,
  CheckCircle2
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function TicketModal() {
  const {
    activeModal,
    setActiveModal,
    confirmedBooking,
    setCurrentView
  } = useBooking();

  if (activeModal !== 'ticket' || !confirmedBooking) return null;

  const b = confirmedBooking;

  const handlePrint = () => {
    window.print();
  };

  const handleGoToManage = () => {
    setActiveModal(null);
    setCurrentView('manage');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[95vh]">
        {/* Top Modal Controls */}
        <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-extrabold text-sm">Booking Confirmed & E-Ticket Issued</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition-colors text-white"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Download</span>
            </button>
            <button
              onClick={() => setActiveModal(null)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Ticket Container */}
        <div id="printable-ticket" className="p-6 overflow-y-auto space-y-6">
          {/* Airline Header & PNR Badge */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm"
                style={{ backgroundColor: b.flight.airline.color }}
              >
                {b.flight.airline.code}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{b.flight.airline.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                  Flight {b.flight.flightNumber} • {b.flight.aircraft}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-400 block tracking-wider">
                Booking Reference (PNR)
              </span>
              <span className="text-xl font-mono font-extrabold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                {b.pnr}
              </span>
            </div>
          </div>

          {/* Flight Route & Timings */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">
                  {b.flight.departureTime}
                </span>
                <span className="text-sm font-bold text-blue-700 dark:text-blue-400 block">{b.flight.from}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Terminal {b.terminal}</span>
              </div>

              <div className="flex-1 px-6 text-center">
                <span className="text-xs text-slate-400 dark:text-slate-400 font-medium block mb-1">
                  {b.flight.stops === 0 ? 'Non-stop' : `1 Stop (${b.flight.layoverCity})`}
                </span>
                <div className="relative flex items-center justify-center">
                  <div className="w-full h-0.5 bg-slate-300 dark:bg-slate-600"></div>
                  <Plane className="absolute text-blue-600 dark:text-blue-400 w-4 h-4 transform rotate-90" />
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mt-1">
                  {b.flight.departureDate}
                </span>
              </div>

              <div className="text-right">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white block">
                  {b.flight.arrivalTime}
                </span>
                <span className="text-sm font-bold text-blue-700 dark:text-blue-400 block">{b.flight.to}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">Gate {b.gate}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 text-center text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Class</span>
                <span className="font-bold text-slate-800 dark:text-slate-100 capitalize">{b.tier}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Boarding Group</span>
                <span className="font-bold text-blue-700 dark:text-blue-400">{b.boardingGroup}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Ticket Number</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{b.ticketNumber}</span>
              </div>
            </div>
          </div>

          {/* Passenger Manifest Table */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Passenger Manifest
            </h4>
            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Passenger</th>
                    <th className="p-3">Seat</th>
                    <th className="p-3">Cabin Luggage</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {b.passengers.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-800 dark:text-slate-100">
                        {p.title} {p.firstName} {p.lastName}
                      </td>
                      <td className="p-3 font-mono font-extrabold text-blue-700 dark:text-blue-400">
                        {p.seat}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300">
                        Carry-on + 1 Checked Bag (23kg)
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full text-[11px]">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          Confirmed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Barcode & Scannable QR Layout */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
            {/* SVG Simulated Barcode */}
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Boarding Barcode (IATA BCBP)
              </span>
              <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 inline-block">
                <svg className="w-56 h-10 text-slate-900 dark:text-slate-100" viewBox="0 0 200 40">
                  {Array.from({ length: 48 }).map((_, i) => (
                    <rect
                      key={i}
                      x={i * 4 + 2}
                      y="0"
                      width={i % 3 === 0 ? '3' : i % 2 === 0 ? '2' : '1'}
                      height="40"
                      fill="currentColor"
                    />
                  ))}
                </svg>
              </div>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block">
                {b.pnr} // {b.ticketNumber}
              </span>
            </div>

            {/* QR Code SVG */}
            <div className="text-center sm:text-right">
              <div className="w-16 h-16 bg-white border border-slate-300 rounded-xl p-1 inline-flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-14 h-14">
                  <path
                    d="M2 2h8v8H2zM4 4v4h4V4zm18-2h8v8h-8zm2 2v4h4V4zM2 22h8v8H2zm2 2v4h4v-4zm18 0h2v2h-2zm4 0h4v2h-4zm-4 4h4v2h-4zm6-2h2v4h-2zm-6 4h2v2h-2zm4 0h4v2h-4zM12 2h2v4h-2zm4 0h2v2h-2zm0 4h2v4h-2zm-4 4h4v2h-4zm6 0h2v2h-2zm-4 4h2v2h-2zm4 0h4v2h-4zm-6 4h4v2h-4zm6 0h2v2h-2zm-6 4h2v4h-2zm4 0h2v2h-2zm2 2h2v2h-2z"
                    fill="#0f172a"
                  />
                </svg>
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">Scan at Security</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>Confirmation sent to: </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{b.contact?.email}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGoToManage}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-sm"
            >
              Go to My Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
