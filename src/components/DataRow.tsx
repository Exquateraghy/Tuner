import React from 'react';
import { DetectedPitch, TunerSettings } from '../types';

interface DataRowProps {
  pitch: DetectedPitch;
  settings: TunerSettings;
}

export const DataRow: React.FC<DataRowProps> = ({ pitch, settings }) => {
  const formatDeviation = (cents: number) => {
    if (cents === 0) return '0 cents';
    return cents > 0 ? `+${cents} cents` : `${cents} cents`;
  };

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Thin Divider Line */}
      <div className="w-full h-px bg-[#e2e2e2] my-8 sm:my-10" />

      {/* Horizontal Data Row */}
      <div className="w-full flex justify-between items-center text-center">
        {/* DETECTED FREQUENCY */}
        <div className="flex-1 px-1">
          <div className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#434656] uppercase mb-1">
            DETECTED FREQUENCY
          </div>
          <div className="font-bold text-base sm:text-lg text-[#1a1c1c]">
            {settings.showFrequency && pitch.frequency > 0
              ? `${pitch.frequency.toFixed(1)} Hz`
              : '--'}
          </div>
        </div>

        {/* Separator 1 */}
        <div className="w-px h-8 bg-[#e2e2e2]" />

        {/* NOTE */}
        <div className="flex-1 px-1">
          <div className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#434656] uppercase mb-1">
            NOTE
          </div>
          <div className="font-bold text-base sm:text-lg text-[#1a1c1c]">
            {pitch.noteName}
            {pitch.octave}
          </div>
        </div>

        {/* Separator 2 */}
        <div className="w-px h-8 bg-[#e2e2e2]" />

        {/* DEVIATION */}
        <div className="flex-1 px-1">
          <div className="text-[11px] sm:text-xs font-semibold tracking-wider text-[#434656] uppercase mb-1">
            DEVIATION
          </div>
          <div
            className={`font-bold text-base sm:text-lg ${
              Math.abs(pitch.cents) <= settings.toleranceCents
                ? 'text-[#0041c8]'
                : 'text-[#1a1c1c]'
            }`}
          >
            {formatDeviation(pitch.cents)}
          </div>
        </div>
      </div>
    </div>
  );
};
