'use client';

import React from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { SpeechBalloonData } from '../context/VoiceAssistantContext';
import { AudioWaveform } from './AudioWaveform';

interface SpeechBalloonProps {
  balloon: SpeechBalloonData | null;
  audioLevel?: number;
  placement?: 'top' | 'bottom';
  align?: 'left' | 'right';
}

export const SpeechBalloon: React.FC<SpeechBalloonProps> = ({
  balloon,
  audioLevel = 0.5,
  placement = 'top',
  align = 'right'
}) => {
  if (!balloon) return null;

  const { type, title, text, isFading } = balloon;
  const isBottom = placement === 'bottom';
  const tipPosClass = align === 'left' ? 'left-7' : 'right-7';

  // Pointer tip orientation classes
  const pointerClass = isBottom
    ? `absolute -top-1 ${tipPosClass} w-2.5 h-2.5 border-l border-t transform rotate-45`
    : `absolute -bottom-1 ${tipPosClass} w-2.5 h-2.5 border-r border-b transform rotate-45`;

  return (
    <div 
      className={`relative ${isBottom ? 'mt-2' : 'mb-2'} transition-all duration-700 pointer-events-auto ${
        isFading ? 'animate-balloon-flyaway' : 'animate-balloon-in'
      }`}
    >
      {/* --------------------------------------------------------------------- */}
      {/* 1. ACTIVATION & LISTENING BALLOON (Compact & Elegant)                 */}
      {/* --------------------------------------------------------------------- */}
      {type === 'listening' && (
        <div className="bg-white/95 backdrop-blur-md text-stone-900 px-4 py-2.5 rounded-2xl shadow-[0_0_20px_rgba(34,197,94,0.30)] border border-emerald-300 min-w-[200px] max-w-[260px] text-center relative">
          <p className="text-stone-500 font-semibold text-[10px] mb-0.5">
            {title || "I'm listening..."}
          </p>
          <p className="text-stone-900 font-extrabold text-xs mb-1.5 leading-snug">
            {text || "What would you like to do?"}
          </p>

          {/* Animated Waveform inside Balloon */}
          <div className="flex justify-center items-center h-4">
            <AudioWaveform
              isListening={true}
              audioLevel={audioLevel}
              barCount={10}
              color="bg-emerald-500"
            />
          </div>

          {/* Balloon Pointer Tip */}
          <div className={`${pointerClass} bg-white border-emerald-300`} />
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 2. RECOGNIZED SPEECH BALLOON (Compact Pill with Radiating Accent)    */}
      {/* --------------------------------------------------------------------- */}
      {type === 'speech' && (
        <div className="bg-white/95 backdrop-blur-md text-stone-900 px-3.5 py-1.5 rounded-full shadow-[0_0_20px_rgba(34,197,94,0.30)] border border-emerald-300/90 flex items-center gap-2 max-w-[280px] relative">
          
          {/* Top-Right Green Radiating Accent Marks */}
          <svg className="absolute -top-2.5 -right-2 w-3.5 h-3.5 text-emerald-500 pointer-events-none select-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M5 18c3-4 7-9 11-14" />
            <path d="M10 20c2.5-3 6-7 9-11" />
            <path d="M15 22c2-2 5-5 7-8" />
          </svg>

          {/* Animated Soundwave Equalizer Bars */}
          <div className="flex items-center gap-0.5 shrink-0 px-1 py-0.5 bg-emerald-50/90 rounded-full text-emerald-600">
            <span className="w-0.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="w-0.5 h-4 bg-emerald-600 rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
            <span className="w-0.5 h-3 bg-emerald-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
            <span className="w-0.5 h-4.5 bg-emerald-600 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
            <span className="w-0.5 h-2 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
          </div>

          {/* Spoken Text */}
          <span className="text-xs font-extrabold text-stone-900 leading-snug tracking-tight truncate">
            {text}
          </span>

          {/* Balloon Pointer Tip */}
          <div className={`${pointerClass} bg-white border-emerald-300/90`} />
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 3. SUCCESS CONFIRMATION BALLOON (Compact & Legible)                  */}
      {/* --------------------------------------------------------------------- */}
      {(type === 'success' || type === 'response') && (
        <div className="bg-[#ECFDF5] text-[#065F46] px-3.5 py-2 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.25)] border border-emerald-300 flex flex-col gap-1.5 max-w-[280px] relative pointer-events-auto">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span className="text-xs font-extrabold text-[#065F46] leading-snug">
              {text}
            </span>
          </div>

          {/* Clarification / Disambiguation Option Pills */}
          {balloon.options && balloon.options.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1 pt-1.5 border-t border-emerald-200/80">
              {balloon.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (balloon.onOptionClick) balloon.onOptionClick(opt);
                  }}
                  className="text-[9px] font-bold bg-white text-emerald-800 hover:bg-emerald-100 active:scale-95 px-2 py-0.5 rounded-full border border-emerald-300 transition shadow-xs cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {/* Balloon Pointer Tip */}
          <div className={`${pointerClass} bg-[#ECFDF5] border-emerald-300`} />
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 4. ERROR BALLOON                                                      */}
      {/* --------------------------------------------------------------------- */}
      {type === 'error' && (
        <div className="bg-red-50 text-red-900 px-3 py-1.5 rounded-xl shadow-md border border-red-200 flex items-center gap-1.5 max-w-[260px] relative">
          <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
          <span className="text-[11px] font-semibold leading-snug">
            {text}
          </span>
          {/* Balloon Pointer Tip */}
          <div className={`${pointerClass} bg-red-50 border-red-200`} />
        </div>
      )}

    </div>
  );
};
