import { useState, useEffect, useRef } from 'react';
import { AppScreen, DetectedPitch, TunerSettings } from './types';
import { PitchDetectorEngine } from './utils/pitchDetector';
import { HeaderBar } from './components/HeaderBar';
import { GaugeMeter } from './components/GaugeMeter';
import { DataRow } from './components/DataRow';
import { ReferenceAndInstrumentRow } from './components/ReferenceAndInstrumentRow';
import { InstrumentSelectorModal } from './components/InstrumentSelectorModal';
import { SettingsScreen } from './components/SettingsScreen';
import { BottomNav } from './components/BottomNav';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('tuner');

  const [settings, setSettings] = useState<TunerSettings>({
    referenceHz: 442,
    alwaysOn: true,
    showCents: true,
    showFrequency: true,
    instrumentId: 'violin',
    autoDetectString: true,
    selectedStringIndex: null,
    toleranceCents: 5,
  });

  const [pitch, setPitch] = useState<DetectedPitch>({
    frequency: 442.3,
    noteName: 'A',
    octave: 4,
    cents: -1,
    targetNote: 'A4',
    targetFrequency: 442.0,
    inTune: true,
    clarity: 0.98,
  });

  const [isMicActive, setIsMicActive] = useState<boolean>(false);
  const [isInstrumentModalOpen, setIsInstrumentModalOpen] = useState<boolean>(false);

  const engineRef = useRef<PitchDetectorEngine | null>(null);

  // Initialize Pitch Engine on mount
  useEffect(() => {
    const engine = new PitchDetectorEngine();
    engineRef.current = engine;

    // Start in continuous clinical simulation mode by default
    engine.startDemoSimulation(settings, (newPitch) => {
      setPitch(newPitch);
    });

    return () => {
      engine.stopMicrophone();
      engine.stopTone();
    };
  }, []);

  // Update engine when settings change
  useEffect(() => {
    if (engineRef.current) {
      if (isMicActive) {
        engineRef.current.startMicrophone(settings, (newPitch) => setPitch(newPitch));
      } else {
        engineRef.current.startDemoSimulation(settings, (newPitch) => setPitch(newPitch));
      }
    }
  }, [settings, isMicActive]);

  const handleUpdateSettings = (newSettings: Partial<TunerSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleToggleMic = async () => {
    if (!engineRef.current) return;

    if (isMicActive) {
      engineRef.current.stopMicrophone();
      setIsMicActive(false);
      engineRef.current.startDemoSimulation(settings, (newPitch) => setPitch(newPitch));
    } else {
      const success = await engineRef.current.startMicrophone(settings, (newPitch) => setPitch(newPitch));
      setIsMicActive(success);
    }
  };

  const handlePlayTone = (frequency: number) => {
    if (engineRef.current) {
      engineRef.current.playTone(frequency);
    }
  };

  const handleStopTone = () => {
    if (engineRef.current) {
      engineRef.current.stopTone();
    }
  };

  return (
    <div className="bg-[#f9f9f9] text-[#1a1c1c] min-h-screen flex flex-col font-sans select-none overflow-x-hidden">
      {/* Top Header */}
      <HeaderBar currentScreen={currentScreen} onNavigate={setCurrentScreen} />

      {/* Main Screen Body */}
      {currentScreen === 'tuner' ? (
        <main className="flex-1 flex flex-col items-center justify-start px-6 pt-6 pb-24 overflow-y-auto">
          {/* Gauge Meter */}
          <GaugeMeter pitch={pitch} settings={settings} />

          {/* Horizontal Data Row */}
          <DataRow pitch={pitch} settings={settings} />

          {/* Reference & Instrument Row */}
          <ReferenceAndInstrumentRow
            settings={settings}
            onOpenInstrumentSelector={() => setIsInstrumentModalOpen(true)}
            onOpenSettings={() => setCurrentScreen('settings')}
          />
        </main>
      ) : (
        <SettingsScreen
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          isMicActive={isMicActive}
          onToggleMic={handleToggleMic}
          onPlayTone={handlePlayTone}
          onStopTone={handleStopTone}
        />
      )}

      {/* Instrument Selection Modal */}
      <InstrumentSelectorModal
        isOpen={isInstrumentModalOpen}
        onClose={() => setIsInstrumentModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onPlayTone={handlePlayTone}
        onStopTone={handleStopTone}
      />

      {/* Fixed Bottom Navigation Bar */}
      <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
    </div>
  );
}
