import React from 'react';
import { TrendingUp } from 'lucide-react';
import labLogo from '../../assets/lab-logo.svg';

/**
 * Professional navbar with navy blue theme. Sticky top bar hosting the brand
 * identity mark and search bar for professional investment platform.
 */
export default function Navbar({ children }) {
  return (
    <header className="sticky top-0 z-30 border-b border-navy-200 bg-gradient-to-r from-white via-white to-white/95 backdrop-blur-xl shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center shadow-lg">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <p className="font-display font-bold text-navy-900 tracking-tight text-[16px]">
              Investment Terminal
            </p>
            <p className="text-[12px] text-navy-600 -mt-0.5 font-semibold flex items-center gap-1">
              AI-Powered Analysis
            </p>
          </div>
        </div>
        <div className="flex-1 max-w-xl">{children}</div>
      </div>
    </header>
  );
}

