import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Luggage,
  ArrowLeft,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function PassengerForm() {
  const {
    passengers,
    setPassengers,
    contact,
    setContact,
    addons,
    setAddons,
    selectedFlight,
    selectedSeats,
    setCurrentView,
    setActiveModal,
    formatPrice,
    calculateTotal
  } = useBooking();

  const [formError, setFormError] = useState('');

  const handlePassengerChange = (index, field, value) => {
    setPassengers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();

    const hasEmptyName = passengers.some((p) => !p.firstName.trim() || !p.lastName.trim());
    if (hasEmptyName) {
      setFormError('Please enter First and Last Name for all passengers.');
      return;
    }

    if (!contact.email || !contact.email.includes('@')) {
      setFormError('Please enter a valid email address for E-Ticket delivery.');
      return;
    }

    if (!contact.phone || contact.phone.length < 7) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }

    setFormError('');
    setActiveModal('checkout');
  };

  const totals = calculateTotal();

  return (
    <div className="max-w-4xl mx-auto py-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentView('seats')}
          className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-bold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Seat Map</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 dark:text-slate-400">Step 3 of 4:</span>
          <span className="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800">
            Passenger Details & Add-ons
          </span>
        </div>
      </div>

      <form onSubmit={handleProceedToPayment}>
        {/* PASSENGER DETAILS CARDS */}
        <div className="space-y-6 mb-8">
          {passengers.map((p, idx) => {
            const seat = selectedSeats[idx];
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-200"
              >
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                      {idx + 1}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                        Passenger {idx + 1} (Adult)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Name must match government-issued passport or national ID
                      </p>
                    </div>
                  </div>

                  {seat && (
                    <span className="text-xs font-mono font-bold bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2.5 py-1 rounded-lg">
                      Seat {seat.id}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  {/* Title */}
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      Title
                    </label>
                    <select
                      value={p.title || 'Mr'}
                      onChange={(e) => handlePassengerChange(idx, 'title', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="Mr">Mr</option>
                      <option value="Mrs">Mrs</option>
                      <option value="Ms">Ms</option>
                      <option value="Dr">Dr</option>
                    </select>
                  </div>

                  {/* First Name */}
                  <div className="sm:col-span-5">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      First / Given Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John"
                      value={p.firstName}
                      onChange={(e) => handlePassengerChange(idx, 'firstName', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600 placeholder-slate-400 dark:placeholder-slate-500"
                    />
                  </div>

                  {/* Last Name */}
                  <div className="sm:col-span-5">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      Last / Family Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Smith"
                      value={p.lastName}
                      onChange={(e) => handlePassengerChange(idx, 'lastName', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600 placeholder-slate-400 dark:placeholder-slate-500"
                    />
                  </div>

                  {/* DOB */}
                  <div className="sm:col-span-4">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={p.dob || '1995-05-15'}
                      onChange={(e) => handlePassengerChange(idx, 'dob', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600 [color-scheme:light] dark:[color-scheme:dark]"
                    />
                  </div>

                  {/* Gender */}
                  <div className="sm:col-span-4">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      Gender
                    </label>
                    <select
                      value={p.gender || 'Male'}
                      onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Passport / ID */}
                  <div className="sm:col-span-4">
                    <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                      Passport / National ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. A12345678"
                      value={p.passport}
                      onChange={(e) => handlePassengerChange(idx, 'passport', e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600 uppercase font-mono placeholder-slate-400 dark:placeholder-slate-500"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CONTACT DETAILS CARD */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 transition-colors duration-200">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1">
            Contact Information
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Your booking confirmation, E-Tickets and flight status alerts will be sent here.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                Email Address *
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  type="email"
                  required
                  placeholder="traveler@example.com"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                Phone Number *
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 p-2.5 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SMART TRAVEL PROTECTION & ADD-ON BUNDLES */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 transition-colors duration-200">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-sm mb-1">
            Travel Protection & Smart Add-ons
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Enhance your trip with exclusive protection and airport comfort perks
          </p>

          <div className="space-y-4">
            {/* Zero Cancellation */}
            <label className="flex items-start justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer transition-all bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={addons.zeroCancellation}
                  onChange={(e) =>
                    setAddons({ ...addons, zeroCancellation: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-blue-600 mt-0.5 border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      Zero Cancellation Guarantee
                    </span>
                    <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full uppercase">
                      100% Refundable
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Cancel anytime up to 24 hours before flight departure and receive 100% full refund with no deduction.
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400 whitespace-nowrap ml-4">
                +{formatPrice(19)} / pax
              </span>
            </label>

            {/* Travel Insurance */}
            <label className="flex items-start justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 cursor-pointer transition-all bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={addons.travelInsurance}
                  onChange={(e) =>
                    setAddons({ ...addons, travelInsurance: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-blue-600 mt-0.5 border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-xs">
                      Comprehensive Medical & Baggage Protection
                    </span>
                    <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full uppercase">
                      Coverage ₹25 Lakhs
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Covers trip delays, lost luggage, medical emergency assistance, and accidental injury.
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-blue-700 dark:text-blue-400 whitespace-nowrap ml-4">
                +{formatPrice(12)} / pax
              </span>
            </label>

            {/* Extra Checked Baggage */}
            <div className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <Luggage className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-xs block">
                    Additional Checked Baggage (+23kg)
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Standard airline baggage tag included
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAddons({
                      ...addons,
                      extraBaggage: Math.max(0, addons.extraBaggage - 1)
                    })
                  }
                  className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 font-bold text-xs text-slate-800 dark:text-white"
                >
                  -
                </button>
                <span className="text-xs font-bold text-slate-800 dark:text-white w-4 text-center">
                  {addons.extraBaggage}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setAddons({
                      ...addons,
                      extraBaggage: Math.min(3, addons.extraBaggage + 1)
                    })
                  }
                  className="w-7 h-7 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 font-bold text-xs text-slate-800 dark:text-white"
                >
                  +
                </button>
                <span className="text-xs font-bold text-blue-700 dark:text-blue-400 ml-2">
                  +{formatPrice(addons.extraBaggage * 45)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ERROR DISPLAY IF VALIDATION FAILS */}
        {formError && (
          <div className="flex items-center gap-2 p-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-2xl mb-6 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* BOTTOM ACTION BAR */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors duration-200">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">Total Payable:</span>
            <span className="text-2xl font-extrabold text-blue-700 dark:text-blue-400">
              {formatPrice(totals.total)}
            </span>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 hover:from-blue-800 hover:to-sky-700 text-white font-extrabold text-sm shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <span>Proceed to Checkout & Payment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
