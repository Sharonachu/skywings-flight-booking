import React, { useState, useEffect } from 'react';
import {
  Search,
  Ticket,
  CheckCircle2,
  Plane,
  ShieldAlert,
  Award,
  Sparkles
} from 'lucide-react';
import { maskSensitive } from '../utils/formatters';
import { useBooking } from '../context/BookingContext';
import {
  lookupBooking,
  checkinBooking,
  cancelBooking,
  getAllBookings
} from '../services/api';

export default function ManageBooking() {
  const {
    formatPrice,
    setConfirmedBooking,
    setActiveModal,
    setBoardingPassData,
    user
  } = useBooking();

  const [pnrInput, setPnrInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');
  const [recentBookings, setRecentBookings] = useState([]);
  const [searchedBooking, setSearchedBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Only load user-specific bookings if logged in
  const refreshBookings = () => {
    if (!user) {
      setRecentBookings([]);
      return;
    }
    getAllBookings()
      .then((data) => setRecentBookings(data || []))
      .catch(() => setRecentBookings([]));
  };

  useEffect(() => {
    refreshBookings();
  }, [user]);

  // Search booking by PNR & Last Name (Mandatory for privacy)
  const handleLookup = async (e) => {
    e.preventDefault();
    if (!pnrInput.trim()) {
      setError('Please enter your 6-character PNR code.');
      return;
    }
    if (!lastNameInput.trim() && !user) {
      setError('Please provide the passenger Last Name to retrieve this reservation.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const data = await lookupBooking(pnrInput, lastNameInput);
      setSearchedBooking(data);
    } catch (err) {
      setError(err.message || 'No booking found matching this reference.');
      setSearchedBooking(null);
    } finally {
      setLoading(false);
    }
  };

  // Perform Online Web Check-In
  const handleCheckIn = async (pnr, lastName) => {
    try {
      const res = await checkinBooking(pnr, lastName || lastNameInput);
      setSuccessMessage('Check-in successful! Your boarding pass is ready.');
      setBoardingPassData(res.booking);
      setActiveModal('boardingPass');
      refreshBookings();
      if (searchedBooking && searchedBooking.pnr === pnr) {
        setSearchedBooking(res.booking);
      }
    } catch (err) {
      setError(err.message || 'Failed to complete online check-in.');
    }
  };

  // Cancel flight
  const handleCancelFlight = async (pnr, lastName) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${pnr}?`)) {
      return;
    }
    try {
      const res = await cancelBooking(pnr, lastName || lastNameInput);
      setSuccessMessage('Flight booking has been cancelled and refund initiated.');
      refreshBookings();
      if (searchedBooking && searchedBooking.pnr === pnr) {
        setSearchedBooking(res.booking);
      }
    } catch (err) {
      setError(err.message || 'Failed to cancel flight.');
    }
  };

  // Open E-Ticket modal
  const handleViewTicket = (booking) => {
    setConfirmedBooking(booking);
    setActiveModal('ticket');
  };

  const bookingsToDisplay = searchedBooking ? [searchedBooking] : recentBookings;

  return (
    <div className="max-w-5xl mx-auto py-8 animate-fade-in">
      {/* Hero Header */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Manage Your Bookings & Web Check-In
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto">
          View your itineraries, complete 24-hour web check-in, download digital boarding passes, or manage cancellations.
        </p>
      </div>

      {/* Member Club Status Card (if logged in) */}
      {user && (
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-5 mb-8 border border-blue-500/30 text-white shadow-xl max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-13 h-13 rounded-2xl object-cover border-2 border-white/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-white">{user.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400 text-amber-950 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  {user.tier}
                </span>
              </div>
              <p className="text-xs text-blue-200 mt-0.5">
                Member ID: <span className="font-mono text-white">{user.email}</span> • Passport: <span className="font-mono text-white">{maskSensitive(user.passport)}</span>
              </p>
            </div>
          </div>
          <div className="text-right sm:border-l sm:border-white/10 sm:pl-5 w-full sm:w-auto flex sm:flex-col justify-between items-center sm:items-end">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">Reward Balance</span>
            <span className="text-lg font-mono font-extrabold text-amber-300 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {user.miles?.toLocaleString()} Miles
            </span>
          </div>
        </div>
      )}

      {/* PNR Search Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 max-w-2xl mx-auto">
        <form onSubmit={handleLookup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                Booking Reference (PNR) *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. SW-8F92A"
                value={pnrInput}
                onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 uppercase focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                Passenger Last Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Smith"
                value={lastNameInput}
                onChange={(e) => setLastNameInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Retrieve Booking</span>
                </>
              )}
            </button>
            {searchedBooking && (
              <button
                type="button"
                onClick={() => {
                  setSearchedBooking(null);
                  setPnrInput('');
                  setLastNameInput('');
                }}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        </form>

        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-3 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl">
            {error}
          </p>
        )}
        {successMessage && (
          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl">
            {successMessage}
          </p>
        )}
      </div>

      {/* Bookings List Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Ticket className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>
              {searchedBooking ? 'Search Result' : 'Recent Bookings'} ({bookingsToDisplay.length})
            </span>
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-400">
            Stored securely in local system database
          </span>
        </div>

        {bookingsToDisplay.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
            <Plane className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm mb-1">No Bookings Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
              You haven't completed any bookings yet or no record matched your PNR query.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookingsToDisplay.map((b) => {
              const isCancelled = b.status === 'CANCELLED';
              const isCheckedIn = b.status === 'CHECKED_IN';

              return (
                <div
                  key={b.pnr}
                  className={`bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border transition-all ${
                    isCancelled
                      ? 'border-slate-200 dark:border-slate-800 opacity-75'
                      : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-xs"
                        style={{ backgroundColor: b.flight.airline.color }}
                      >
                        {b.flight.airline.code}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                            {b.flight.airline.name}
                          </h3>
                          <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                            {b.flight.flightNumber}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Booked on {new Date(b.bookingDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 dark:text-slate-400 uppercase font-bold block">
                          PNR Reference
                        </span>
                        <span className="font-mono font-extrabold text-blue-700 dark:text-blue-300 text-sm bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                          {b.pnr}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                          isCancelled
                            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                            : isCheckedIn
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        }`}
                      >
                        {isCancelled ? 'Cancelled' : isCheckedIn ? 'Checked-In' : 'Confirmed'}
                      </span>
                    </div>
                  </div>

                  {/* Flight Route Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center mb-5">
                    <div className="sm:col-span-8 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl text-xs">
                      <div>
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white block">
                          {b.flight.departureTime}
                        </span>
                        <span className="font-bold text-blue-700 dark:text-blue-400">{b.flight.from}</span>
                      </div>

                      <div className="text-center px-4">
                        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold block">
                          {b.flight.departureDate}
                        </span>
                        <Plane className="w-4 h-4 text-slate-400 mx-auto my-0.5 transform rotate-90" />
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {b.flight.stops === 0 ? 'Direct' : '1 Stop'}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white block">
                          {b.flight.arrivalTime}
                        </span>
                        <span className="font-bold text-blue-700 dark:text-blue-400">{b.flight.to}</span>
                      </div>
                    </div>

                    <div className="sm:col-span-4 text-xs space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Passengers:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {b.passengers.length} ({b.passengers[0]?.firstName} {b.passengers[0]?.lastName})
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Total Paid:</span>
                        <span className="font-bold text-blue-700 dark:text-blue-400">
                          {formatPrice(b.priceBreakdown?.total || b.flight.price)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Seat(s):</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                          {b.passengers.map((p) => p.seat).join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Refund notice if cancelled */}
                  {isCancelled && b.refund && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>
                          Refund Amount: <strong>{formatPrice(b.refund.refundAmount)}</strong> (Fee: {formatPrice(b.refund.cancellationFee)})
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                        {b.refund.status}
                      </span>
                    </div>
                  )}

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewTicket(b)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors flex items-center gap-1.5"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>View E-Ticket</span>
                      </button>

                      {!isCancelled && !isCheckedIn && (
                        <button
                          onClick={() => handleCheckIn(b.pnr)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-emerald-500/20"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Web Check-In</span>
                        </button>
                      )}

                      {isCheckedIn && (
                        <button
                          onClick={() => {
                            setBoardingPassData(b);
                            setActiveModal('boardingPass');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>View Boarding Pass</span>
                        </button>
                      )}
                    </div>

                    {!isCancelled && (
                      <button
                        onClick={() => handleCancelFlight(b.pnr)}
                        className="px-3 py-1.5 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs transition-colors"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
