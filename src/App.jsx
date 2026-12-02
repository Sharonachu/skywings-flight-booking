import React, { useMemo } from 'react';
import { useBooking } from './context/BookingContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FlightSearch from './components/FlightSearch';
import QuickRoutes from './components/QuickRoutes';
import PromosBanner from './components/PromosBanner';
import TopTabs from './components/TopTabs';
import FilterSidebar from './components/FilterSidebar';
import FlightCard from './components/FlightCard';
import SeatMap from './components/SeatMap';
import PassengerForm from './components/PassengerForm';
import ManageBooking from './components/ManageBooking';
import FareCalendarModal from './components/FareCalendarModal';
import CheckoutModal from './components/CheckoutModal';
import TicketModal from './components/TicketModal';
import BoardingPassModal from './components/BoardingPassModal';
import AuthModal from './components/AuthModal';
import DestinationsExplore from './components/DestinationsExplore';
import SplashLoader from './components/SplashLoader';
import { Plane, AlertCircle, RotateCcw } from 'lucide-react';

export default function App() {
  const {
    currentView,
    searchResults,
    isSearching,
    searchError,
    activeSortTab,
    filters,
    setFilters,
    showSplash,
    setShowSplash
  } = useBooking();

  // Memoized filter and sort calculation
  const filteredFlights = useMemo(() => {
    if (!searchResults?.flights) return [];
    let list = [...searchResults.flights];

    // 1. Stops Filter
    if (filters.stops === 'direct') {
      list = list.filter((f) => f.stops === 0);
    } else if (filters.stops === 'one_stop') {
      list = list.filter((f) => f.stops <= 1);
    }

    // 2. Max Price Filter
    if (filters.maxPrice) {
      list = list.filter((f) => f.price <= filters.maxPrice);
    }

    // 3. Airline Filter
    if (filters.selectedAirlines.length > 0) {
      list = list.filter((f) => filters.selectedAirlines.includes(f.airline.code));
    }

    // 4. Departure Time Window Filter
    if (filters.timeWindow !== 'all') {
      list = list.filter((f) => {
        const hour = parseInt(f.departureTime.split(':')[0], 10);
        if (filters.timeWindow === 'morning') return hour >= 6 && hour < 12;
        if (filters.timeWindow === 'afternoon') return hour >= 12 && hour < 18;
        if (filters.timeWindow === 'night') return hour >= 18 || hour < 6;
        return true;
      });
    }

    // 5. Smart Fare Sorting (Best, Cheapest, Fastest)
    if (activeSortTab === 'cheapest') {
      list.sort((a, b) => a.price - b.price);
    } else if (activeSortTab === 'fastest') {
      list.sort((a, b) => a.durationMinutes - b.durationMinutes);
    } else if (activeSortTab === 'best') {
      list.sort((a, b) => (a.bestScore || a.price) - (b.bestScore || b.price));
    }

    return list;
  }, [searchResults?.flights, filters, activeSortTab]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Navigation Header */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-16 w-full">
        {/* VIEW 1: SEARCH & FLIGHT RESULTS */}
        {currentView === 'search' && (
          <div>
            {/* Promo Banner */}
            <PromosBanner />

            {/* Quick Route Shortcuts */}
            <QuickRoutes />

            {/* Hero Flight Search Bar */}
            <FlightSearch />

            {/* Search Results Area */}
            {isSearching ? (
              <div className="py-20 text-center">
                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                  Searching live fares across 100+ global airlines...
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Comparing real-time airline fares & lowest available routes
                </p>
              </div>
            ) : searchError ? (
              <div className="p-6 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-3xl text-center text-rose-700 dark:text-rose-300 max-w-lg mx-auto my-8">
                <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                <h4 className="font-bold text-sm">Failed to retrieve flights</h4>
                <p className="text-xs mt-1">{searchError}</p>
              </div>
            ) : (
              <div>
                {/* Best / Cheapest / Fastest Sort Tabs */}
                <TopTabs />

                {/* 2-Column Layout: Sidebar Filters + Flight Results */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mb-6">
                  {/* Left Sidebar Filters */}
                  <div className="lg:col-span-4">
                    <FilterSidebar />
                  </div>

                  {/* Right Flight List */}
                  <div className="lg:col-span-8">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {filteredFlights.length} Flights Available
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        Prices include taxes and carrier surcharges
                      </span>
                    </div>

                    {filteredFlights.length === 0 ? (
                      <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800">
                        <Plane className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm mb-1">
                          No flights match your selected filters
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                          Try expanding your price range, airline selection, or departure times.
                        </p>
                        <button
                          onClick={() =>
                            setFilters({
                              stops: 'all',
                              maxPrice: null,
                              selectedAirlines: [],
                              timeWindow: 'all'
                            })
                          }
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Filters</span>
                        </button>
                      </div>
                    ) : (
                      filteredFlights.map((flight) => (
                        <FlightCard key={flight.id} flight={flight} />
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Curated Global Tourist Destinations & Facts Section */}
            <DestinationsExplore />
          </div>
        )}

        {/* VIEW 2: INTERACTIVE CABIN SEAT SELECTION */}
        {currentView === 'seats' && <SeatMap />}

        {/* VIEW 3: PASSENGER DETAILS & TRAVEL ADD-ONS */}
        {currentView === 'passengers' && <PassengerForm />}

        {/* VIEW 4: MANAGE BOOKINGS & WEB CHECK-IN */}
        {currentView === 'manage' && <ManageBooking />}
      </main>

      {/* Global Modals */}
      <FareCalendarModal />
      <CheckoutModal />
      <TicketModal />
      <BoardingPassModal />
      <AuthModal />

      {/* Opening / Restarting Supersonic Takeoff Animation */}
      {showSplash && <SplashLoader onComplete={() => setShowSplash(false)} />}

      {/* Footer */}
      <Footer />
    </div>
  );
}
