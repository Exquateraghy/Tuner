import React from 'react';
import { TunerSettings } from '../types';
import { Minus, Plus, Mic, Sparkles, Volume2 } from 'lucide-react';

interface SettingsScreenProps {
  settings: TunerSettings;
  onUpdateSettings: (newSettings: Partial<TunerSettings>) => void;
  isMicActive: boolean;
  onToggleMic: () => void;
  onPlayTone: (frequency: number) => void;
  onStopTone: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  isMicActive,
  onToggleMic,
  onPlayTone,
  onStopTone,
}) => {
  const referenceHz = settings.referenceHz;

  const handleAdjustHz = (delta: number) => {
    const newHz = Math.max(430, Math.min(450, referenceHz + delta));
    onUpdateSettings({ referenceHz: newHz });
  };

  const ticks = [438, 440, 442, 444, 446];

  return (
    <div className="w-full max-w-md mx-auto px-6 pt-6 pb-24 space-y-8 animate-in fade-in duration-200">
      {/* SECTION 1: CALIBRATION */}
      <div>
        <div className="mb-3 flex items-center">
          <span className="text-xs font-bold tracking-widest text-[#0041c8] uppercase border-b-2 border-[#0041c8] pb-1">
            CALIBRATION
          </span>
        </div>

        <div className="border border-[#e2e2e2] bg-[#f9f9f9] rounded-lg p-6 flex flex-col space-y-6">
          <div className="flex justify-between items-start">
            <div className="pr-4">
              <h3 className="text-xs font-semibold tracking-wider text-[#434656] uppercase mb-1">
                A4 REFERENCE FREQUENCY
              </h3>
              <p className="text-xs text-[#434656] leading-relaxed">
                Standard orchestral pitch adjustment.
              </p>
            </div>
            <div className="flex items-baseline text-right shrink-0">
              <span className="text-4xl font-bold text-[#0055ff] tracking-tight">{referenceHz}</span>
              <span className="text-xs font-bold text-[#0055ff] uppercase ml-0.5">HZ</span>
            </div>
          </div>

          {/* Interactive Calibration Ruler Box */}
          <div className="relative w-full h-24 bg-[#eeeeee] border border-[#e2e2e2] rounded-lg flex flex-col items-center justify-center p-2 select-none overflow-hidden">
            {/* Ruler Ticks Container */}
            <div className="w-full flex justify-between items-center px-8 relative h-12">
              {/* Active Blue Center Needle */}
              <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-[#0055ff] z-10 transform -translate-x-1/2" />

              {ticks.map((tick) => {
                const diff = tick - referenceHz;
                const isCenter = diff === 0;
                return (
                  <div key={tick} className="flex flex-col items-center z-0">
                    <div
                      className={`w-0.5 transition-all ${
                        isCenter ? 'h-8 bg-[#0055ff]' : 'h-5 bg-[#737688]'
                      }`}
                    />
                    <span
                      className={`text-[10px] mt-1 font-semibold transition-colors ${
                        isCenter ? 'text-[#0055ff] font-bold' : 'text-[#737688]'
                      }`}
                    >
                      {tick}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Stepper Buttons overlay */}
            <div className="mt-1 flex items-center justify-between w-full px-4">
              <button
                onClick={() => handleAdjustHz(-1)}
                disabled={referenceHz <= 430}
                className="w-8 h-8 rounded-full bg-white border border-[#e2e2e2] flex items-center justify-center text-[#1a1c1c] hover:bg-[#0041c8] hover:text-white transition-colors disabled:opacity-40"
                aria-label="Decrease reference frequency"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="range"
                min="430"
                max="450"
                step="1"
                value={referenceHz}
                onChange={(e) => onUpdateSettings({ referenceHz: parseInt(e.target.value) })}
                className="w-1/2 accent-[#0055ff] cursor-pointer"
              />

              <button
                onClick={() => handleAdjustHz(1)}
                disabled={referenceHz >= 450}
                className="w-8 h-8 rounded-full bg-white border border-[#e2e2e2] flex items-center justify-center text-[#1a1c1c] hover:bg-[#0041c8] hover:text-white transition-colors disabled:opacity-40"
                aria-label="Increase reference frequency"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Reference Tone Playback Button */}
          <button
            onClick={() => {
              onPlayTone(referenceHz);
              setTimeout(() => onStopTone(), 3000);
            }}
            className="w-full py-2.5 px-4 bg-white border border-[#e2e2e2] hover:border-[#0041c8] rounded-md text-xs font-semibold text-[#0041c8] flex items-center justify-center gap-2 transition-colors active:scale-98"
          >
            <Volume2 className="w-4 h-4 text-[#0041c8]" />
            Play A4 Reference Tone ({referenceHz} Hz)
          </button>
        </div>
      </div>

      {/* SECTION 2: DISPLAY */}
      <div>
        <div className="mb-3 flex items-center">
          <span className="text-xs font-bold tracking-widest text-[#0041c8] uppercase border-b-2 border-[#0041c8] pb-1">
            DISPLAY
          </span>
        </div>

        <div className="border border-[#e2e2e2] bg-[#f9f9f9] rounded-lg divide-y divide-[#e2e2e2]">
          {/* Always On */}
          <div className="p-5 flex items-center justify-between">
            <div className="pr-4">
              <h4 className="text-sm font-bold text-[#1a1c1c]">Always On</h4>
              <p className="text-xs text-[#434656] mt-0.5">Prevent screen from sleeping during sessions.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.alwaysOn}
                onChange={(e) => onUpdateSettings({ alwaysOn: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#e1dfdf] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0055ff]" />
            </label>
          </div>

          {/* Show Cents */}
          <div className="p-5 flex items-center justify-between">
            <div className="pr-4">
              <h4 className="text-sm font-bold text-[#1a1c1c]">Show Cents</h4>
              <p className="text-xs text-[#434656] mt-0.5">Display numerical offset from target pitch.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.showCents}
                onChange={(e) => onUpdateSettings({ showCents: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#e1dfdf] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0055ff]" />
            </label>
          </div>

          {/* Show Frequency */}
          <div className="p-5 flex items-center justify-between">
            <div className="pr-4">
              <h4 className="text-sm font-bold text-[#1a1c1c]">Show Frequency</h4>
              <p className="text-xs text-[#434656] mt-0.5">Show real-time Hz readout below gauge.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.showFrequency}
                onChange={(e) => onUpdateSettings({ showFrequency: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#e1dfdf] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0055ff]" />
            </label>
          </div>
        </div>
      </div>

      {/* SECTION 3: AUDIO INPUT & ACCURACY */}
      <div>
        <div className="mb-3 flex items-center">
          <span className="text-xs font-bold tracking-widest text-[#0041c8] uppercase border-b-2 border-[#0041c8] pb-1">
            AUDIO & TUNING ENGINE
          </span>
        </div>

        <div className="border border-[#e2e2e2] bg-[#f9f9f9] rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-[#1a1c1c]">Microphone Input</h4>
              <p className="text-xs text-[#434656]">
                {isMicActive ? 'Listening to audio in real-time' : 'Simulating continuous audio stream'}
              </p>
            </div>
            <button
              onClick={onToggleMic}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isMicActive
                  ? 'bg-[#0041c8] text-white'
                  : 'bg-[#eeeeee] text-[#1a1c1c] border border-[#e2e2e2] hover:bg-[#e2e2e2]'
              }`}
            >
              {isMicActive ? (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  Live Mic Active
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#0041c8]" />
                  Enable Live Mic
                </>
              )}
            </button>
          </div>

          <div className="border-t border-[#e2e2e2] pt-4">
            <h4 className="text-sm font-bold text-[#1a1c1c] mb-1">In-Tune Tolerance</h4>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { label: 'Strict (±3c)', value: 3 },
                { label: 'Standard (±5c)', value: 5 },
                { label: 'Relaxed (±10c)', value: 10 },
              ].map((tol) => (
                <button
                  key={tol.value}
                  onClick={() => onUpdateSettings({ toleranceCents: tol.value })}
                  className={`py-2 px-1 rounded text-xs font-medium border text-center transition-all ${
                    settings.toleranceCents === tol.value
                      ? 'border-[#0041c8] bg-[#0055ff]/10 text-[#0041c8] font-bold'
                      : 'border-[#e2e2e2] bg-white text-[#434656] hover:border-[#737688]'
                  }`}
                >
                  {tol.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
