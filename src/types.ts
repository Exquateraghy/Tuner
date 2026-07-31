export type AppScreen = 'tuner' | 'settings';

export interface TunerSettings {
  referenceHz: number; // e.g. 442
  alwaysOn: boolean;
  showCents: boolean;
  showFrequency: boolean;
  instrumentId: string; // e.g. 'violin'
  autoDetectString: boolean;
  selectedStringIndex: number | null; // null for auto-detect
  toleranceCents: number; // default 5 cents for "in tune"
}

export interface StringNote {
  name: string; // e.g. "A4"
  noteName: string; // "A"
  octave: number; // 4
  frequency: number; // 442.0
}

export interface InstrumentProfile {
  id: string;
  name: string;
  category: string;
  strings: StringNote[];
}

export interface DetectedPitch {
  frequency: number; // Hz
  noteName: string; // e.g. "A"
  octave: number; // 4
  cents: number; // deviation from note center -50 to +50
  targetNote: string; // "A4"
  targetFrequency: number; // 442.0
  inTune: boolean;
  clarity: number; // 0 to 1 confidence signal
}
