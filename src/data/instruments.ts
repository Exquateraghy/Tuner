import { InstrumentProfile, StringNote } from '../types';

export const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

/**
 * Calculates note frequency based on semitones relative to A4 (MIDI note 69) and reference Hz (e.g., 442)
 */
export function getNoteFrequency(noteName: string, octave: number, referenceHz: number = 442): number {
  const noteIndex = NOTE_NAMES.indexOf(noteName.replace('#', '♯'));
  if (noteIndex === -1) return referenceHz;
  const midiNote = (octave + 1) * 12 + noteIndex;
  const semitonesFromA4 = midiNote - 69;
  return referenceHz * Math.pow(2, semitonesFromA4 / 12);
}

/**
 * Get nearest note given a frequency and reference A4 Hz
 */
export function frequencyToNote(frequency: number, referenceHz: number = 442): {
  noteName: string;
  octave: number;
  midiNote: number;
  exactFrequency: number;
  cents: number;
} {
  if (!frequency || frequency <= 0) {
    return { noteName: 'A', octave: 4, midiNote: 69, exactFrequency: referenceHz, cents: 0 };
  }

  // semitones from A4
  const semitonesFromA4 = 12 * Math.log2(frequency / referenceHz);
  const midiNote = Math.round(69 + semitonesFromA4);
  
  // exact frequency of closest semitone
  const exactFrequency = referenceHz * Math.pow(2, (midiNote - 69) / 12);
  
  // cents difference
  const cents = Math.round(1200 * Math.log2(frequency / exactFrequency));

  const noteIndex = ((midiNote % 12) + 12) % 12;
  const octave = Math.floor(midiNote / 12) - 1;
  const noteName = NOTE_NAMES[noteIndex];

  return {
    noteName,
    octave,
    midiNote,
    exactFrequency,
    cents: Math.max(-50, Math.min(50, cents)),
  };
}

export const PRESET_INSTRUMENTS: InstrumentProfile[] = [
  {
    id: 'violin',
    name: 'Violin',
    category: 'Bowed Strings',
    strings: [
      { name: 'G3', noteName: 'G', octave: 3, frequency: 196.0 },
      { name: 'D4', noteName: 'D', octave: 4, frequency: 293.66 },
      { name: 'A4', noteName: 'A', octave: 4, frequency: 442.0 },
      { name: 'E5', noteName: 'E', octave: 5, frequency: 659.25 },
    ],
  },
  {
    id: 'guitar',
    name: 'Guitar (Standard)',
    category: 'Plucked Strings',
    strings: [
      { name: 'E2', noteName: 'E', octave: 2, frequency: 82.41 },
      { name: 'A2', noteName: 'A', octave: 2, frequency: 110.0 },
      { name: 'D3', noteName: 'D', octave: 3, frequency: 146.83 },
      { name: 'G3', noteName: 'G', octave: 3, frequency: 196.0 },
      { name: 'B3', noteName: 'B', octave: 3, frequency: 246.94 },
      { name: 'E4', noteName: 'E', octave: 4, frequency: 329.63 },
    ],
  },
  {
    id: 'ukulele',
    name: 'Ukulele (Standard C)',
    category: 'Plucked Strings',
    strings: [
      { name: 'G4', noteName: 'G', octave: 4, frequency: 392.00 },
      { name: 'C4', noteName: 'C', octave: 4, frequency: 261.63 },
      { name: 'E4', noteName: 'E', octave: 4, frequency: 329.63 },
      { name: 'A4', noteName: 'A', octave: 4, frequency: 440.00 },
    ],
  },
  {
    id: 'bass',
    name: 'Bass (4-String)',
    category: 'Plucked Strings',
    strings: [
      { name: 'E1', noteName: 'E', octave: 1, frequency: 41.20 },
      { name: 'A1', noteName: 'A', octave: 1, frequency: 55.00 },
      { name: 'D2', noteName: 'D', octave: 2, frequency: 73.42 },
      { name: 'G2', noteName: 'G', octave: 2, frequency: 98.00 },
    ],
  },
  {
    id: 'cello',
    name: 'Cello',
    category: 'Bowed Strings',
    strings: [
      { name: 'C2', noteName: 'C', octave: 2, frequency: 65.41 },
      { name: 'G2', noteName: 'G', octave: 2, frequency: 98.00 },
      { name: 'D3', noteName: 'D', octave: 3, frequency: 146.83 },
      { name: 'A3', noteName: 'A', octave: 3, frequency: 220.00 },
    ],
  },
  {
    id: 'viola',
    name: 'Viola',
    category: 'Bowed Strings',
    strings: [
      { name: 'C3', noteName: 'C', octave: 3, frequency: 130.81 },
      { name: 'G3', noteName: 'G', octave: 3, frequency: 196.00 },
      { name: 'D4', noteName: 'D', octave: 4, frequency: 293.66 },
      { name: 'A4', noteName: 'A', octave: 4, frequency: 442.00 },
    ],
  },
  {
    id: 'chromatic',
    name: 'Chromatic (All Notes)',
    category: 'Universal',
    strings: [],
  },
];
