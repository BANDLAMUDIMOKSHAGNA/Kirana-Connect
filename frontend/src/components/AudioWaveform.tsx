'use client';

import React from 'react';

interface AudioWaveformProps {
  isListening: boolean;
  audioLevel?: number;
  barCount?: number;
  color?: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isListening,
  audioLevel = 0.5,
  barCount = 18,
  color = 'bg-emerald-500'
}) => {
  return (
    <div className="flex items-center justify-center gap-1 h-10 px-3 py-1">
      {Array.from({ length: barCount }).map((_, i) => {
        // Compute pseudo-random natural waveform height
        const variance = Math.sin((i / barCount) * Math.PI) * 0.8 + 0.2;
        const animatedHeight = isListening
          ? Math.max(15, Math.min(100, Math.round((audioLevel * variance + Math.random() * 0.3) * 100)))
          : 12;

        return (
          <span
            key={i}
            className={`w-1 rounded-full transition-all duration-150 ${
              isListening ? color : 'bg-slate-300'
            }`}
            style={{
              height: `${animatedHeight}%`,
              transitionDelay: `${i * 15}ms`
            }}
          />
        );
      })}
    </div>
  );
};
