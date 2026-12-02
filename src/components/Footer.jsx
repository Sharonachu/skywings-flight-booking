import React from 'react';
import { Plane, ShieldCheck, Headphones, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs pt-12 pb-8 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Value Proposition Badges */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-12 border-b border-slate-800 text-slate-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs">Best Price Guarantee</h4>
              <p className="text-[11px] text-slate-400">Real-time fare updates from 100+ global airlines</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs">Zero-Risk Protection</h4>
              <p className="text-[11px] text-slate-400">100% refund guarantee on qualifying bookings</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs">24x7 Traveler Support</h4>
              <p className="text-[11px] text-slate-400">Dedicated assistance for rebooking & gate changes</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-white text-xs">Instant Digital E-Tickets</h4>
              <p className="text-[11px] text-slate-400">Immediate PNR generation & mobile boarding pass</p>
            </div>
          </div>
        </div>

        {/* Global Airline Alliances */}
        <div className="py-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 text-[11px]">
          <span className="text-slate-500 uppercase tracking-wider font-bold">
            Supported Airline Alliances & Carriers:
          </span>
          <div className="flex flex-wrap items-center gap-6 text-slate-400 font-semibold">
            <span>Star Alliance</span>
            <span>Oneworld</span>
            <span>SkyTeam</span>
            <span>Emirates</span>
            <span>British Airways</span>
            <span>Delta Air Lines</span>
            <span>Singapore Airlines</span>
            <span>Air India</span>
            <span>IndiGo</span>
          </div>
        </div>

        {/* Bottom Credits & Tech Stack Info */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <div className="flex items-center gap-2">
            <Plane className="w-4 h-4 text-blue-500" />
            <span>© 2026 SkyWings Flight Portal. Built for Visual Studio & VS Code.</span>
          </div>

          <div className="flex items-center gap-4">
            <span>Smart Global Airline Architecture</span>
            <span>•</span>
            <span>Express.js API</span>
            <span>•</span>
            <span>React + Vite</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
