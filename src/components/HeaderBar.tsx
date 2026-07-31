import React from 'react';
import { SlidersHorizontal, Settings, ArrowLeft } from 'lucide-react';
import { AppScreen } from '../types';

interface HeaderBarProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ currentScreen, onNavigate }) => {
  return (
    <header className="w-full top-0 bg-[#f9f9f9] border-b border-[#e2e2e2] flex items-center justify-between px-6 h-16 z-50 sticky">
      {currentScreen === 'tuner' ? (
        <>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-6 h-6 text-[#0041c8]" />
            <h1 className="font-bold text-xl text-[#0041c8] tracking-tight">TUNER PRO</h1>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="hover:bg-[#eeeeee] transition-colors duration-200 rounded-full p-2 flex items-center justify-center active:scale-95"
            aria-label="Open Settings"
          >
            <Settings className="w-6 h-6 text-[#434656]" />
          </button>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('tuner')}
              className="hover:bg-[#eeeeee] transition-colors duration-200 rounded-full p-2 flex items-center justify-center active:scale-95 -ml-2"
              aria-label="Back to Tuner"
            >
              <ArrowLeft className="w-6 h-6 text-[#0041c8]" />
            </button>
            <h1 className="font-bold text-xl text-[#1a1c1c] tracking-tight uppercase">SETTINGS</h1>
          </div>
          <div className="w-10"></div>
        </>
      )}
    </header>
  );
};
