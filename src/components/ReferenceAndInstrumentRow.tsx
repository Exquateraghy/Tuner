import React from 'react';
import { TunerSettings } from '../types';
import { PRESET_INSTRUMENTS } from '../data/instruments';
import { ChevronRight, Music } from 'lucide-react';

interface ReferenceAndInstrumentRowProps {
  settings: TunerSettings;
  onOpenInstrumentSelector: () => void;
  onOpenSettings: () => void;
}

export const ReferenceAndInstrumentRow: React.FC<ReferenceAndInstrumentRowProps> = ({
  settings,
  onOpenInstrumentSelector,
  onOpenSettings,
}) => {
  const currentInstrument =
    PRESET_INSTRUMENTS.find((i) => i.id === settings.instrumentId) || PRESET_INSTRUMENTS[0];

  return (
    <div className="w-full max-w-md mt-8 sm:mt-10 grid grid-cols-2 gap-6">
      {/* Reference Box */}
      <button
        onClick={onOpenSettings}
        className="flex flex-col border-l-2 border-[#e2e2e2] hover:border-[#0041c8] pl-4 text-left transition-colors group cursor-pointer"
        aria-label="Change Reference Pitch"
      >
        <span className="text-xs font-semibold tracking-wider text-[#434656] uppercase mb-0.5 group-hover:text-[#0041c8] transition-colors">
          REFERENCE
        </span>
        <span className="font-semibold text-[#1a1c1c] text-sm sm:text-base flex items-center justify-between">
          A4: {settings.referenceHz} Hz
          <ChevronRight className="w-4 h-4 text-[#737688] group-hover:text-[#0041c8] transition-colors" />
        </span>
      </button>

      {/* Instrument Box */}
      <button
        onClick={onOpenInstrumentSelector}
        className="flex flex-col border-l-2 border-[#e2e2e2] hover:border-[#0041c8] pl-4 text-left transition-colors group cursor-pointer"
        aria-label="Change Instrument"
      >
        <span className="text-xs font-semibold tracking-wider text-[#434656] uppercase mb-0.5 group-hover:text-[#0041c8] transition-colors">
          INSTRUMENT
        </span>
        <span className="font-semibold text-[#1a1c1c] text-sm sm:text-base flex items-center justify-between">
          <span className="flex items-center gap-1.5 truncate">
            <Music className="w-3.5 h-3.5 text-[#0041c8] shrink-0" />
            {currentInstrument.name}
          </span>
          <ChevronRight className="w-4 h-4 text-[#737688] group-hover:text-[#0041c8] transition-colors shrink-0" />
        </span>
      </button>
    </div>
  );
};
