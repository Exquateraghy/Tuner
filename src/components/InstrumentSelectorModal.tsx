import React, { useState } from 'react';
import { InstrumentProfile, TunerSettings } from '../types';
import { PRESET_INSTRUMENTS } from '../data/instruments';
import { X, Volume2, Check, Sparkles } from 'lucide-react';

interface InstrumentSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TunerSettings;
  onUpdateSettings: (newSettings: Partial<TunerSettings>) => void;
  onPlayTone: (frequency: number) => void;
  onStopTone: () => void;
}

export const InstrumentSelectorModal: React.FC<InstrumentSelectorModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onPlayTone,
  onStopTone,
}) => {
  const [playingFreq, setPlayingFreq] = useState<number | null>(null);

  if (!isOpen) return null;

  const currentInstrument =
    PRESET_INSTRUMENTS.find((i) => i.id === settings.instrumentId) || PRESET_INSTRUMENTS[0];

  const handleSelectInstrument = (inst: InstrumentProfile) => {
    onUpdateSettings({
      instrumentId: inst.id,
      selectedStringIndex: null, // default to auto-detect string
      autoDetectString: true,
    });
  };

  const handleSelectString = (index: number | null) => {
    onUpdateSettings({
      selectedStringIndex: index,
      autoDetectString: index === null,
    });
  };

  const handleTogglePlayTone = (freq: number) => {
    if (playingFreq === freq) {
      onStopTone();
      setPlayingFreq(null);
    } else {
      onPlayTone(freq);
      setPlayingFreq(freq);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#ffffff] border border-[#e2e2e2] rounded-t-xl sm:rounded-xl shadow-xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#e2e2e2] flex items-center justify-between bg-[#f9f9f9]">
          <div>
            <h2 className="text-lg font-bold text-[#1a1c1c]">Select Instrument</h2>
            <p className="text-xs text-[#434656]">Choose instrument tuning & reference strings</p>
          </div>
          <button
            onClick={() => {
              onStopTone();
              setPlayingFreq(null);
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-[#eeeeee] text-[#434656] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Instrument Preset List */}
          <div>
            <span className="text-xs font-semibold tracking-wider text-[#434656] uppercase block mb-3">
              INSTRUMENT PROFILES
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {PRESET_INSTRUMENTS.map((inst) => {
                const isSelected = inst.id === settings.instrumentId;
                return (
                  <button
                    key={inst.id}
                    onClick={() => handleSelectInstrument(inst)}
                    className={`p-3 rounded-lg border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? 'border-[#0041c8] bg-[#0055ff]/5 text-[#0041c8] font-bold'
                        : 'border-[#e2e2e2] bg-[#f9f9f9] text-[#1a1c1c] hover:border-[#737688]'
                    }`}
                  >
                    <div>
                      <div className="text-sm">{inst.name}</div>
                      <div className="text-[10px] text-[#434656] font-normal">{inst.category}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#0041c8]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instrument Tuning / Strings */}
          {currentInstrument.strings.length > 0 && (
            <div className="border-t border-[#e2e2e2] pt-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-wider text-[#434656] uppercase">
                  {currentInstrument.name} Strings ({currentInstrument.strings.length})
                </span>
                <button
                  onClick={() => handleSelectString(null)}
                  className={`text-xs px-2.5 py-1 rounded font-medium flex items-center gap-1 transition-colors ${
                    settings.selectedStringIndex === null
                      ? 'bg-[#0041c8] text-white'
                      : 'bg-[#eeeeee] text-[#434656] hover:bg-[#e2e2e2]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  Auto-Detect String
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {currentInstrument.strings.map((str, idx) => {
                  const isStringSelected = settings.selectedStringIndex === idx;
                  const isPlayingThis = playingFreq === str.frequency;

                  return (
                    <div
                      key={str.name + idx}
                      className={`p-2.5 border rounded-lg flex flex-col justify-between transition-all ${
                        isStringSelected
                          ? 'border-[#0041c8] bg-[#0055ff]/10'
                          : 'border-[#e2e2e2] bg-[#f9f9f9]'
                      }`}
                    >
                      <button
                        onClick={() => handleSelectString(idx)}
                        className="text-left w-full mb-2"
                      >
                        <div className="text-base font-bold text-[#1a1c1c]">{str.name}</div>
                        <div className="text-xs text-[#434656]">{str.frequency} Hz</div>
                      </button>

                      <button
                        onClick={() => handleTogglePlayTone(str.frequency)}
                        className={`w-full py-1 text-xs rounded font-medium flex items-center justify-center gap-1 transition-colors ${
                          isPlayingThis
                            ? 'bg-[#ba1a1a] text-white'
                            : 'bg-[#0041c8] text-white hover:bg-[#0039b3]'
                        }`}
                      >
                        <Volume2 className="w-3 h-3" />
                        {isPlayingThis ? 'Stop' : 'Play'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#e2e2e2] bg-[#f9f9f9] flex justify-end">
          <button
            onClick={() => {
              onStopTone();
              setPlayingFreq(null);
              onClose();
            }}
            className="px-5 py-2 bg-[#0041c8] hover:bg-[#0039b3] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
