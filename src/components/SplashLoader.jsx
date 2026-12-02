import React, { useState, useEffect } from 'react';
import { Plane, Sparkles } from 'lucide-react';

export default function SplashLoader({ onComplete }) {
  const [isFading, setIsFading] = useState(false);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    // Smooth progress bar increment
    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 18;
      });
    }, 200);

    // Trigger fade-out at 1.5s
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 1500);

    // Completely unmount at 1.9s
    const endTimer = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1900);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(fadeTimer);
      clearTimeout(endTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsFading(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-6 overflow-hidden bg-gradient-to-br from-slate-950 via-[#030d24] to-[#081b3b] text-white transition-opacity duration-500 ease-out select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Radar & Starry Sky Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle Radar Sweep Circles */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-blue-500/10 pointer-events-none animate-pulse"></div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full border border-blue-400/15 pointer-events-none"></div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px] rounded-full border border-sky-400/20 pointer-events-none"></div>

        {/* Ambient Nebula Glows */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl"></div>

        {/* Floating Clouds Passing Across */}
        <div className="absolute bottom-16 left-12 opacity-25 blur-sm animate-[cloudDriftLeft_3s_ease-in-out_infinite]">
          <div className="w-56 h-14 bg-gradient-to-r from-blue-200/20 to-sky-300/30 rounded-full blur-md"></div>
        </div>
        <div className="absolute top-1/3 right-16 opacity-20 blur-sm animate-[cloudDriftLeft_4s_ease-in-out_infinite_reverse]">
          <div className="w-72 h-16 bg-gradient-to-r from-indigo-200/20 to-blue-300/30 rounded-full blur-md"></div>
        </div>

        {/* Speed Streaks along flight corridor */}
        <div className="absolute left-[15%] bottom-[25%] w-32 h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent -rotate-[35deg] opacity-40 animate-pulse"></div>
        <div className="absolute left-[45%] bottom-[50%] w-48 h-[1.5px] bg-gradient-to-r from-transparent via-sky-300 to-transparent -rotate-[35deg] opacity-60 animate-pulse"></div>
        <div className="absolute left-[70%] bottom-[75%] w-36 h-[1px] bg-gradient-to-r from-transparent via-blue-400 to-transparent -rotate-[35deg] opacity-50 animate-pulse"></div>
      </div>

      {/* Top Bar: Telemetry & Skip Button */}
      <div className="w-full max-w-5xl flex items-center justify-between z-10 pt-2 animate-fade-in">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-blue-300/80">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>FLIGHT SW-2026 // CLEARANCE: TAKEOFF</span>
        </div>

        <button
          onClick={handleSkip}
          className="text-xs font-medium text-slate-400 hover:text-white px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
        >
          Skip ➔
        </button>
      </div>

      {/* Center Branding & Slogans */}
      <div className="flex flex-col items-center justify-center text-center z-10 px-4 my-auto animate-[logoReveal_1.7s_ease-out_forwards]">
        {/* Glowing Compass / Wing Icon */}
        <div className="relative mb-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 flex items-center justify-center shadow-2xl shadow-blue-500/40 border border-white/20 animate-plane-float">
            <Plane className="w-10 h-10 text-white transform -rotate-45" />
          </div>
          <div className="absolute -inset-2 bg-sky-400/20 rounded-3xl blur-xl -z-10 animate-pulse"></div>
        </div>

        {/* Brand Name */}
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-2 bg-gradient-to-r from-white via-sky-100 to-blue-200 bg-clip-text text-transparent drop-shadow-md">
          SkyWings
        </h1>

        {/* Selected Inspiring Slogan */}
        <p className="text-lg sm:text-xl font-bold tracking-wide text-sky-300 drop-shadow flex items-center gap-2">
          <span>Where Journeys Take Flight</span>
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow inline" />
        </p>

        {/* Sub-slogan */}
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-2 font-medium">
          Connecting dreams across 100+ destinations worldwide with world-class aviation precision.
        </p>

        {/* Aviation Progress Ticker */}
        <div className="w-64 mt-6">
          <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1.5 uppercase tracking-wider">
            <span>Cabin Ready</span>
            <span className="text-sky-300 font-bold">{Math.min(progress, 100)}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 transition-all duration-300 ease-out"
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 border-t border-white/10 pt-3 z-10">
        <span className="text-slate-400">ALTITUDE: CLIMBING TO 36,000 FT</span>
        <span className="hidden sm:inline text-sky-400 font-semibold">ALL SYSTEMS NOMINAL • NAV-LOCKED</span>
        <span className="text-slate-400">ENGINE 1 & 2: THRUST 98%</span>
      </div>

      {/* THE PASSING JET ANIMATION: Bottom-Left to Top-Right */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
        <div className="absolute left-0 bottom-0 animate-[planeTakeoffFlight_1.7s_cubic-bezier(0.22,1,0.36,1)_forwards]">
          {/* Main Jet Container */}
          <div className="relative flex items-center justify-center">
            {/* Supersonic Dual Contrails stretching back */}
            <div className="absolute right-[48px] top-1/2 -translate-y-1/2 flex flex-col gap-3 pointer-events-none -z-10">
              {/* Upper Wing Contrail */}
              <div className="w-80 h-1.5 bg-gradient-to-l from-white/90 via-sky-300/60 to-transparent rounded-full blur-[1px] shadow-[0_0_12px_rgba(56,189,248,0.8)]"></div>
              {/* Lower Wing Contrail */}
              <div className="w-80 h-1.5 bg-gradient-to-l from-white/90 via-sky-300/60 to-transparent rounded-full blur-[1px] shadow-[0_0_12px_rgba(56,189,248,0.8)]"></div>
            </div>

            {/* Glowing Engine Afterburner Flames */}
            <div className="absolute right-[46px] top-1/2 -translate-y-1/2 flex flex-col gap-2.5 pointer-events-none">
              <div className="w-8 h-2 bg-gradient-to-l from-cyan-300 via-amber-400 to-transparent rounded-full blur-[1px] animate-pulse"></div>
              <div className="w-8 h-2 bg-gradient-to-l from-cyan-300 via-amber-400 to-transparent rounded-full blur-[1px] animate-pulse"></div>
            </div>

            {/* High-Resolution Commercial Jet SVG */}
            <div className="relative filter drop-shadow-[0_10px_25px_rgba(14,165,233,0.6)]">
              <svg
                className="w-24 h-24 sm:w-28 sm:h-28 text-white"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Airplane Fuselage Body */}
                <path
                  d="M92 48C94 49 95 51 92 52L65 62L60 88C59 90 57 90 56 88L49 68L26 77L28 92C28 93.5 26.5 94 25.5 93L19 83L11 86C9.5 86.5 8.5 85.5 9 84L14 74L9 52C8 49 10 48 13 49L38 56L54 28C55.5 25.5 58 26 58 28L63 54L92 48Z"
                  fill="url(#jet_gradient)"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />

                {/* Left & Right Winglet Strobe Lights */}
                <circle cx="56" cy="87" r="2.5" fill="#ef4444" className="animate-ping" />
                <circle cx="54" cy="29" r="2.5" fill="#22c55e" className="animate-ping" />
                <circle cx="92" cy="50" r="2" fill="#ffffff" className="animate-pulse" />

                {/* Cockpit Windows */}
                <path
                  d="M84 49.5L88 50L84 50.8Z"
                  fill="#0369a1"
                />

                {/* Gradient Definition */}
                <defs>
                  <linearGradient id="jet_gradient" x1="10" y1="50" x2="95" y2="50" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#e0f2fe" />
                    <stop offset="0.6" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#bae6fd" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
