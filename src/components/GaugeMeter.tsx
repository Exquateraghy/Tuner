import React from 'react';
import { DetectedPitch, TunerSettings } from '../types';

interface GaugeMeterProps {
  pitch: DetectedPitch;
  settings: TunerSettings;
}

export const GaugeMeter: React.FC<GaugeMeterProps> = ({ pitch, settings }) => {
  const cents = pitch.cents;
  const rotationDegrees = Math.max(-65, Math.min(65, cents * 1.2));
  const isInTune = Math.abs(cents) <= settings.toleranceCents;
  const needleColor = isInTune ? '#0055ff' : '#ba1a1a';

  const formatCents = (c: number) => {
    if (c === 0) return '0';
    return c > 0 ? `+${c}` : `${c}`;
  };

  return (
    <div className="w-full max-w-md flex flex-col items-center">
      {/* Gauge Container */}
      <div className="relative w-full aspect-[4/3] flex flex-col items-center justify-center">
        <svg className="w-full h-full max-h-[230px]" viewBox="0 0 200 160">
          {/* Background Arc */}
          <path
            d="M 30 130 A 70 70 0 0 1 170 130"
            fill="none"
            stroke="#e2e2e2"
            strokeLinecap="round"
            strokeWidth="2"
          />

          {/* Graduation Ticks */}
          <g stroke="#e2e2e2" strokeWidth="1.5">
            {/* Major Ticks */}
            <line x1="100" x2="100" y1="55" y2="65" /> {/* 0 */}
            <line x1="30" x2="38" y1="130" y2="125" /> {/* -50 */}
            <line x1="170" x2="162" y1="130" y2="125" /> {/* 50 */}
            {/* Intermediate Ticks */}
            <line x1="55" x2="61" y1="85" y2="88" /> {/* -25 */}
            <line x1="145" x2="139" y1="85" y2="88" /> {/* +25 */}
            {/* Minor Ticks */}
            <line x1="40" x2="45" y1="108" y2="106" strokeWidth="1" /> {/* -38 */}
            <line x1="75" x2="78" y1="68" y2="73" strokeWidth="1" /> {/* -12 */}
            <line x1="125" x2="122" y1="68" y2="73" strokeWidth="1" /> {/* +12 */}
            <line x1="160" x2="155" y1="108" y2="106" strokeWidth="1" /> {/* +38 */}
          </g>

          {/* Numerical Scale Labels */}
          <g fill="#737688" fontFamily="Hanken Grotesk, sans-serif" fontSize="10" fontWeight="600">
            <text x="30" y="145" textAnchor="middle">
              -50
            </text>
            <text x="100" y="48" textAnchor="middle">
              0
            </text>
            <text x="170" y="145" textAnchor="middle">
              50
            </text>
          </g>

          {/* Meter Needle Group with smooth CSS rotation */}
          <g
            className="meter-needle"
            style={{
              transform: `rotate(${rotationDegrees}deg)`,
              transformOrigin: '100px 130px',
            }}
          >
            <line
              stroke={needleColor}
              strokeLinecap="round"
              strokeWidth="1.5"
              x1="100"
              x2="100"
              y1="130"
              y2="60"
            />
          </g>

          {/* Center Pivot Housing */}
          <circle cx="100" cy="130" fill="white" r="6" stroke="#e2e2e2" strokeWidth="1" />
          <circle cx="100" cy="130" fill="none" r="4" stroke="#0041c8" strokeWidth="2" />
        </svg>

        {/* Digital Cents Readout Below Pivot */}
        {settings.showCents ? (
          <div className="mt-1 text-center flex items-baseline justify-center">
            <span
              className={`font-bold tracking-tighter transition-colors ${
                isInTune ? 'text-[#0041c8]' : 'text-[#1a1c1c]'
              }`}
              style={{ fontSize: '48px', lineHeight: '48px' }}
            >
              {formatCents(cents)}
            </span>
            <span className="text-xs font-semibold tracking-widest text-[#434656] ml-1 uppercase">
              CENTS
            </span>
          </div>
        ) : (
          <div className="h-12"></div>
        )}
      </div>

      {/* Note Identification */}
      <div className="mt-6 sm:mt-8 flex flex-col items-center">
        <div className="flex items-baseline">
          <span
            className="font-bold text-[#1a1c1c] leading-none tracking-tighter"
            style={{ fontSize: '110px' }}
          >
            {pitch.noteName}
          </span>
          <span className="font-bold text-2xl text-[#0041c8] ml-1">
            {pitch.octave}
          </span>
        </div>
      </div>
    </div>
  );
};
