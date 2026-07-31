import React from 'react';
import { AppScreen } from '../types';
import { Music, SlidersHorizontal } from 'lucide-react';

interface BottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center h-16 bg-[#f9f9f9] border-t border-[#e2e2e2] z-50">
      {/* TUNER TAB */}
      <button
        onClick={() => onNavigate('tuner')}
        className={`flex flex-col items-center justify-center transition-colors active:scale-95 ${
          currentScreen === 'tuner'
            ? 'text-[#0041c8] font-bold'
            : 'text-[#464747] hover:text-[#0041c8]'
        }`}
      >
        <Music className={`w-5 h-5 mb-0.5 ${currentScreen === 'tuner' ? 'fill-current' : ''}`} />
        <span className="text-[10px] font-semibold tracking-wider uppercase">TUNER</span>
      </button>

      {/* SETTINGS TAB */}
      <button
        onClick={() => onNavigate('settings')}
        className={`flex flex-col items-center justify-center transition-colors active:scale-95 ${
          currentScreen === 'settings'
            ? 'text-[#0041c8] font-bold'
            : 'text-[#464747] hover:text-[#0041c8]'
        }`}
      >
        <SlidersHorizontal className="w-5 h-5 mb-0.5" />
        <span className="text-[10px] font-semibold tracking-wider uppercase">SETTINGS</span>
      </button>
    </nav>
  );
};
