import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { searchFlights } from '../services/api';
import { formatCurrency } from '../utils/formatters';

const BookingContext = createContext();

const CURRENCIES = {
  USD: { symbol: '$', rate: 1, label: 'USD ($)' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR (€)' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP (£)' },
  INR: { symbol: '₹', rate: 84.5, label: 'INR (₹)' }
};

export function BookingProvider({ children }) {
  // Tomorrow's date formatted as YYYY-MM-DD
  const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];

  const [searchParams, setSearchParams] = useState({
    from: 'DEL',
    fromCity: 'New Delhi',
    fromName: 'Indira Gandhi International Airport',
    to: 'BOM',
    toCity: 'Mumbai',
    toName: 'Chhatrapati Shivaji Maharaj International',
    departureDate: tomorrow,
    returnDate: '',
    tripType: 'one-way',
    passengers: 1,
    cabinClass: 'economy',
    specialFare: 'regular'
  });

  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // Smart Sort Tabs & Flight Filters
  const [activeSortTab, setActiveSortTab] = useState('best'); // 'best' | 'cheapest' | 'fastest'
  const [filters, setFilters] = useState({
    stops: 'all', // 'all', 'direct', 'one_stop'
    maxPrice: null,
    selectedAirlines: [],
    timeWindow: 'all' // 'all', 'morning', 'afternoon', 'evening', 'night'
  });

  // Current view: 'search' | 'seats' | 'passengers' | 'manage'
  const [currentView, setCurrentView] = useState('search');

  // Booking details state
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [selectedTier, setSelectedTier] = useState('standard');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([
    { title: 'Mr', firstName: '', lastName: '', dob: '', gender: 'Male', passport: '', nationality: 'United States' }
  ]);
  const [contact, setContact] = useState({ email: '', phone: '' });
  const [addons, setAddons] = useState({
    zeroCancellation: false,
    travelInsurance: false,
    extraBaggage: 0,
    meals: []
  });
  const [appliedPromo, setAppliedPromo] = useState(null);

  // Modals & Receipts
  const [activeModal, setActiveModal] = useState(null); // 'calendar' | 'checkout' | 'ticket' | 'boardingPass'
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [boardingPassData, setBoardingPassData] = useState(null);

  // Theme Mode: 'default' (system) | 'light' | 'dark'
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('skywings_theme') || 'default';
  });

  // Opening splash takeoff animation state (runs on site opening/restart)
  const [showSplash, setShowSplash] = useState(true);
  const replaySplash = () => setShowSplash(true);

  // User Authentication State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skywings_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('skywings_token') || null);
  const [authModal, setAuthModal] = useState({ isOpen: false, tab: 'login' });

  const openAuthModal = (tab = 'login') => setAuthModal({ isOpen: true, tab });
  const closeAuthModal = () => setAuthModal({ isOpen: false, tab: 'login' });

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('skywings_user', JSON.stringify(userData));
    localStorage.setItem('skywings_token', userToken);

    // Auto-fill contact info
    if (userData.email) {
      setContact((prev) => ({
        ...prev,
        email: prev.email || userData.email,
        phone: prev.phone || userData.phone || ''
      }));
    }

    // Auto-fill primary passenger
    if (userData.name) {
      const parts = userData.name.split(' ');
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ') || '';
      setPassengers((prev) => {
        if (prev.length > 0 && !prev[0].firstName) {
          const updated = [...prev];
          updated[0] = {
            ...updated[0],
            firstName,
            lastName,
            passport: userData.passport || updated[0].passport
          };
          return updated;
        }
        return prev;
      });
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('skywings_user');
    localStorage.removeItem('skywings_token');
  };

  // Handle Dark / Light / Default (System) Theme Switching
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      let isDark = false;
      if (theme === 'dark') {
        isDark = true;
      } else if (theme === 'light') {
        isDark = false;
      } else {
        // 'default' follows system preference
        isDark = mediaQuery.matches;
      }

      if (isDark) {
        root.classList.add('dark');
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
        if (body) {
          body.classList.add('dark');
          body.setAttribute('data-theme', 'dark');
        }
      } else {
        root.classList.remove('dark');
        root.setAttribute('data-theme', 'light');
        root.style.colorScheme = 'light';
        if (body) {
          body.classList.remove('dark');
          body.setAttribute('data-theme', 'light');
        }
      }
    };

    applyTheme();
    localStorage.setItem('skywings_theme', theme);

    const listener = () => {
      if (theme === 'default') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  // Currency - default to Indian Rupee (INR)
  const [currency, setCurrency] = useState('INR');

  // Format currency helper
  const formatPrice = (usdAmount) => formatCurrency(usdAmount, currency);

  // Perform search
  const executeSearch = async (customParams = null) => {
    const params = customParams || searchParams;
    setIsSearching(true);
    setSearchError(null);
    try {
      const data = await searchFlights(params);
      setSearchResults(data);
      // Reset maxPrice filter to current highest price
      if (data.flights?.length) {
        const highestPrice = Math.max(...data.flights.map((f) => f.price));
        setFilters((prev) => ({ ...prev, maxPrice: highestPrice }));
      }
    } catch (err) {
      setSearchError(err.message || 'Error fetching flights');
    } finally {
      setIsSearching(false);
    }
  };

  // Run initial search on mount
  useEffect(() => {
    executeSearch();
  }, []);

  // Sync passengers array when passenger count changes (Immutable, fixing CODE-03)
  useEffect(() => {
    const count = Math.max(1, parseInt(searchParams.passengers, 10) || 1);
    setPassengers((prev) => {
      if (prev.length === count) return prev;
      if (prev.length < count) {
        const additional = Array.from({ length: count - prev.length }, () => ({
          title: 'Mr',
          firstName: '',
          lastName: '',
          dob: '',
          gender: 'Male',
          passport: '',
          nationality: 'United States'
        }));
        return [...prev, ...additional];
      }
      return prev.slice(0, count);
    });
  }, [searchParams.passengers]);

  // Price breakdown calculator
  const calculateTotal = () => {
    if (!selectedFlight) return { base: 0, taxes: 0, seats: 0, addons: 0, discount: 0, total: 0 };
    
    const tierPrice = selectedFlight.fareTiers[selectedTier]?.price || selectedFlight.price;
    const numPax = passengers.length;
    const base = tierPrice * numPax;
    const taxes = Math.round(base * 0.12); // 12% airport taxes & surcharge

    // Seat selection fees
    const seatsTotal = selectedSeats.reduce((acc, s) => acc + (s?.price || 0), 0);

    // Addons
    let addonsTotal = 0;
    if (addons.zeroCancellation) addonsTotal += 19 * numPax;
    if (addons.travelInsurance) addonsTotal += 12 * numPax;
    if (addons.extraBaggage) addonsTotal += addons.extraBaggage * 45;

    const subtotal = base + taxes + seatsTotal + addonsTotal;
    const discount = appliedPromo?.discountAmount || 0;
    const total = Math.max(0, subtotal - discount);

    return {
      base,
      taxes,
      seats: seatsTotal,
      addons: addonsTotal,
      discount,
      total
    };
  };

  const contextValue = useMemo(
    () => ({
      searchParams,
      setSearchParams,
      searchResults,
      setSearchResults,
      isSearching,
      searchError,
      executeSearch,
      activeSortTab,
      setActiveSortTab,
      filters,
      setFilters,
      currentView,
      setCurrentView,
      selectedFlight,
      setSelectedFlight,
      selectedTier,
      setSelectedTier,
      selectedSeats,
      setSelectedSeats,
      passengers,
      setPassengers,
      contact,
      setContact,
      addons,
      setAddons,
      appliedPromo,
      setAppliedPromo,
      activeModal,
      setActiveModal,
      confirmedBooking,
      setConfirmedBooking,
      boardingPassData,
      setBoardingPassData,
      currency,
      setCurrency,
      currencies: CURRENCIES,
      theme,
      setTheme,
      showSplash,
      setShowSplash,
      replaySplash,
      user,
      token,
      authModal,
      openAuthModal,
      closeAuthModal,
      handleLogin,
      handleLogout,
      formatPrice,
      calculateTotal
    }),
    [
      searchParams,
      searchResults,
      isSearching,
      searchError,
      activeSortTab,
      filters,
      currentView,
      selectedFlight,
      selectedTier,
      selectedSeats,
      passengers,
      contact,
      addons,
      appliedPromo,
      activeModal,
      confirmedBooking,
      boardingPassData,
      currency,
      theme,
      showSplash,
      user,
      token,
      authModal
    ]
  );

  return (
    <BookingContext.Provider value={contextValue}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within a BookingProvider');
  return context;
}
