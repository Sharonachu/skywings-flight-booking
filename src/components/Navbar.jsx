import React, { useState, useRef, useEffect } from 'react';
import {
  Plane,
  Compass,
  Ticket,
  CheckCircle2,
  Globe,
  Sun,
  Moon,
  Monitor,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  Award
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export default function Navbar() {
  const {
    currentView,
    setCurrentView,
    currency,
    setCurrency,
    currencies,
    theme,
    setTheme,
    replaySplash,
    user,
    openAuthModal,
    handleLogout
  } = useBooking();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <div 
            onClick={() => {
              setCurrentView('search');
              replaySplash();
            }} 
            className="flex items-center gap-3.5 cursor-pointer group mr-3 lg:mr-8 flex-shrink-0"
            title="Click to explore flights & replay takeoff animation"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 flex items-center justify-center text-white shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <Plane className="w-6 h-6 transform -rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-900 via-blue-700 to-sky-600 dark:from-sky-300 dark:via-blue-400 dark:to-blue-500 bg-clip-text text-transparent">
                  SkyWings
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                  Global
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block mt-0.5">
                Next-Gen Global Aviation Tech
              </p>
            </div>
          </div>

          {/* Navigation Links with Spacious Gaps & Padding */}
          <nav className="flex items-center gap-2 sm:gap-3 lg:gap-4">
            <button
              onClick={() => setCurrentView('search')}
              className={`flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                currentView === 'search' || currentView === 'seats'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Compass className="w-4.5 h-4.5" />
              <span>Explore Flights</span>
            </button>

            <button
              onClick={() => setCurrentView('manage')}
              className={`flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                currentView === 'manage'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Ticket className="w-4.5 h-4.5" />
              <span>Manage Booking</span>
            </button>

            <button
              onClick={() => setCurrentView('manage')}
              className="hidden md:flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl text-sm font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors"
            >
              <CheckCircle2 className="w-4.5 h-4.5" />
              <span>Web Check-In</span>
            </button>
          </nav>

          {/* Right Actions: Theme Switcher, Currency & User Profile */}
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 flex-shrink-0">
            {/* Subtle Vertical Divider */}
            <div className="h-7 w-px bg-slate-200 dark:border-slate-800 hidden xl:block" />

            {/* Theme Switcher: Light, Dark, System Auto */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-2xs gap-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                title="Switch to Light Theme"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  theme === 'light'
                    ? 'bg-white text-amber-600 shadow-sm ring-1 ring-amber-400/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-amber-500' : ''}`} />
                <span className="hidden lg:inline">Light</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Switch to Dark Theme"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400/40'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-white' : ''}`} />
                <span className="hidden lg:inline">Dark</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('default')}
                title="Switch to System Default Theme"
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  theme === 'default'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm ring-1 ring-emerald-400/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Monitor className={`w-3.5 h-3.5 ${theme === 'default' ? 'text-emerald-500' : ''}`} />
                <span className="hidden lg:inline">Auto</span>
              </button>
            </div>

            {/* Currency Selector with generous padding */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/90 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-2xs">
              <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400 flex-shrink-0" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
              >
                {Object.entries(currencies).map(([currKey, currVal]) => (
                  <option key={currKey} value={currKey} className="dark:bg-slate-800 dark:text-slate-200">
                    {currVal.label}
                  </option>
                ))}
              </select>
            </div>

            {/* User Account: Sign In Button or Profile Menu */}
            {!user ? (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Join (+1K Pts)</span>
                </button>
              </div>
            ) : (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-3 p-1.5 pl-2.5 pr-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/90 hover:border-blue-500 transition-colors shadow-2xs"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-xl object-cover border border-blue-500/30"
                  />
                  <div className="text-left hidden sm:block">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block leading-tight">
                      {user.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 block leading-tight mt-0.5">
                      ★ {user.miles?.toLocaleString()} pts
                    </span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-3 z-50 animate-fade-in">
                    {/* User Card Header */}
                    <div className="p-3 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white rounded-xl mb-2">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-9 h-9 rounded-xl object-cover border border-white/20"
                        />
                        <div>
                          <h4 className="font-extrabold text-xs text-white leading-tight">{user.name}</h4>
                          <span className="text-[10px] text-blue-200 font-mono block leading-tight">
                            {user.email}
                          </span>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px]">
                        <span className="text-amber-300 font-bold flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          {user.tier}
                        </span>
                        <span className="font-mono font-bold text-sky-200">
                          {user.miles?.toLocaleString()} Miles
                        </span>
                      </div>
                    </div>

                    {/* Quick Menu Actions */}
                    <div className="space-y-1 text-xs">
                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          setCurrentView('manage');
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors"
                      >
                        <Ticket className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>My Trips & E-Tickets</span>
                      </button>

                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          setCurrentView('search');
                        }}
                        className="w-full text-left p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 transition-colors"
                      >
                        <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Book New Flights</span>
                      </button>

                      <div className="pt-1 border-t border-slate-100 dark:border-slate-800 mt-1">
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            handleLogout();
                          }}
                          className="w-full text-left p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
