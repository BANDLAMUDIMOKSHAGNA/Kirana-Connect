'use client';

import React from 'react';
import { AssistantMode } from '../context/VoiceAssistantContext';

interface FloatingAIBotProps {
  mode: AssistantMode;
  audioLevel?: number;
  onClick: () => void;
  isListening?: boolean;
}

export const FloatingAIBot: React.FC<FloatingAIBotProps> = ({
  mode,
  audioLevel = 0.2,
  onClick,
  isListening = false
}) => {
  const isProcessing = mode === 'processing';
  const isSuccess = mode === 'success';
  const isSpeaking = mode === 'speaking';
  const isError = mode === 'error';

  return (
    <div 
      className="relative cursor-pointer select-none group focus:outline-none" 
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label="Kirana Connect AI Voice Shopping Companion"
    >
      
      {/* ========================================================================= */}
      {/* 1. EMERALD PROPULSION / LEVITATION BASE POOL (Proportionally Scaled)      */}
      {/* ========================================================================= */}
      <div 
        className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-12 h-3 sm:w-14 sm:h-3.5 rounded-full transition-all duration-500 pointer-events-none ${
          isListening || isSpeaking
            ? 'bg-emerald-400/80 blur-md scale-130 animate-aura-pulse'
            : isProcessing
            ? 'bg-emerald-500/60 blur-xs scale-110'
            : isSuccess
            ? 'bg-emerald-400/90 blur-md scale-135'
            : 'bg-[#159B65]/50 blur-xs scale-100 group-hover:scale-120 group-hover:bg-emerald-400/70'
        }`}
      />

      {/* ========================================================================= */}
      {/* 2. CONCENTRIC EXPANDING EMERALD SONAR RINGS (Proportionally Scaled)       */}
      {/* ========================================================================= */}
      <div className="absolute -inset-3 pointer-events-none flex items-center justify-center">
        {/* Inner Sonar Ring */}
        <div 
          className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full border border-emerald-400/50 transition-all duration-700 pointer-events-none ${
            isListening ? 'animate-ping opacity-60' : 'opacity-25'
          }`} 
          style={{ animationDuration: '2.4s' }} 
        />
        {/* Outer Sonar Ring */}
        <div 
          className={`w-22 h-22 sm:w-24 sm:h-24 rounded-full border border-emerald-300/30 transition-all duration-700 pointer-events-none ${
            isListening || isSpeaking ? 'animate-pulse opacity-40' : 'opacity-15'
          }`} 
        />
      </div>

      {/* ========================================================================= */}
      {/* 3. 3D ORBITAL ENERGY RINGS (Processing State - Scaled)                   */}
      {/* ========================================================================= */}
      {isProcessing && (
        <div className="absolute -inset-2 pointer-events-none flex items-center justify-center">
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full border-2 border-emerald-400/70 border-dashed animate-orbit-ring-1 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
          <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full border-2 border-teal-300/70 border-t-transparent animate-orbit-ring-2 shadow-[0_0_10px_rgba(45,212,191,0.7)]" />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. SUCCESS GOLDEN SPARKLES (Scaled Proportionally)                        */}
      {/* ========================================================================= */}
      {(isSuccess || isSpeaking) && (
        <div className="absolute -inset-2 pointer-events-none">
          <span className="absolute -top-1 -left-1 text-amber-400 text-sm animate-sparkle-1 font-bold">✧</span>
          <span className="absolute -top-1.5 right-0 text-yellow-300 text-base animate-sparkle-2 font-bold">✦</span>
          <span className="absolute bottom-4 -left-1 text-amber-300 text-xs animate-sparkle-3 font-bold">✧</span>
          <span className="absolute bottom-3 -right-1 text-yellow-400 text-sm animate-sparkle-1 font-bold">✦</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. MAIN 3D COMPACT FLOATING CHARACTER (30-40% Reduced Dimensions)         */}
      {/* ========================================================================= */}
      <div 
        className={`relative w-[56px] h-[68px] sm:w-[62px] sm:h-[76px] transition-all duration-300 ${
          isListening
            ? 'animate-bot-listening scale-105'
            : isProcessing
            ? 'animate-bot-float scale-105'
            : isSuccess
            ? 'animate-bot-float scale-110'
            : 'animate-bot-float group-hover:scale-108 group-hover:-translate-y-0.5'
        }`}
      >
        
        {/* Precise Vector Reproduction of the Main Page Reference Bot */}
        <svg 
          viewBox="0 0 120 150" 
          className="w-full h-full filter drop-shadow-[0_4px_12px_rgba(21,155,101,0.40)]"
        >
          <defs>
            {/* Glossy Pearlescent White Ceramic Shell Gradient */}
            <linearGradient id="ceramicBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#F8FAFC" />
              <stop offset="75%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Specular White Top Glare Arc */}
            <linearGradient id="bodyHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Dark Navy Glass Visor Screen Gradient */}
            <linearGradient id="visorGlass" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#05101F" />
              <stop offset="50%" stopColor="#0B1A30" />
              <stop offset="100%" stopColor="#0F2847" />
            </linearGradient>

            {/* Cyan LED Glass Reflection */}
            <linearGradient id="glassReflection" x1="0%" y1="0%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
            </linearGradient>

            {/* Emerald Green Microphone Badge Radial Gradient */}
            <radialGradient id="emeraldMicCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="60%" stopColor="#00C853" />
              <stop offset="100%" stopColor="#047857" />
            </radialGradient>

            {/* Neon Cyan Glow Filter for Eyes & Smile */}
            <filter id="neonCyanGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* 1. Levitation Pool Disc at bottom */}
          <ellipse cx="60" cy="142" rx="28" ry="6" fill="#34D399" opacity="0.6" />

          {/* 2. Tapered Ghost / Levitation Tail Body */}
          <path 
            d="M 44 82 C 44 110, 52 135, 60 138 C 68 135, 76 110, 76 82 Z" 
            fill="url(#ceramicBody)" 
            stroke="#CBD5E1" 
            strokeWidth="0.8"
          />

          {/* 3. Cute Floating Little Hands (Left & Right) */}
          <ellipse 
            cx="26" 
            cy="86" 
            rx="7" 
            ry="4.5" 
            transform="rotate(-25 26 86)" 
            fill="url(#ceramicBody)" 
            stroke="#E2E8F0" 
            strokeWidth="0.8"
          />
          <ellipse 
            cx="94" 
            cy="86" 
            rx="7" 
            ry="4.5" 
            transform="rotate(25 94 86)" 
            fill="url(#ceramicBody)" 
            stroke="#E2E8F0" 
            strokeWidth="0.8"
          />

          {/* 4. Main Glossy Robot Head */}
          <path 
            d="M 60 10 
               C 86 10, 102 26, 102 54 
               C 102 78, 86 92, 60 92 
               C 34 92, 18 78, 18 54 
               C 18 26, 34 10, 60 10 Z" 
            fill="url(#ceramicBody)" 
            stroke="#FFFFFF" 
            strokeWidth="1.5"
          />

          {/* 5. Specular White Head Highlight */}
          <path 
            d="M 36 14 C 48 11, 72 11, 84 14 C 76 18, 44 18, 36 14 Z" 
            fill="url(#bodyHighlight)" 
          />

          {/* 6. Top Antenna Light Pod with Cyan Halo */}
          <ellipse cx="60" cy="9" rx="4.5" ry="3.5" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="1" />
          <circle cx="60" cy="8" r="2.2" fill="#00F2FE" filter="url(#neonCyanGlow)" />

          {/* 7. Blue Headphone Ear Pods (Left & Right) */}
          <rect x="13" y="42" width="7.5" height="24" rx="3.5" fill="#0284C7" stroke="#38BDF8" strokeWidth="1" />
          <circle cx="16.5" cy="54" r="2" fill="#34D399" />
          <rect x="99.5" y="42" width="7.5" height="24" rx="3.5" fill="#0284C7" stroke="#38BDF8" strokeWidth="1" />
          <circle cx="103" cy="54" r="2" fill="#34D399" />

          {/* 8. Curved Dark Navy Glass Visor Screen */}
          <ellipse cx="60" cy="48" rx="34" ry="24" fill="url(#visorGlass)" stroke="#1E293B" strokeWidth="1.5" />
          <path d="M 32 40 C 44 30, 76 30, 88 40 C 78 36, 42 36, 32 40 Z" fill="#38BDF8" opacity="0.3" />

          {/* 9. EXPRESSIVE CYAN LED EYES & EMOTIONS */}
          
          {/* Default / Idle: Bright Smiling Curved Eyes (^ ^) */}
          {mode === 'idle' && (
            <g filter="url(#neonCyanGlow)" stroke="#00F2FE" strokeWidth="3.8" strokeLinecap="round" fill="none">
              <path d="M 39 46 Q 47 36 55 46" />
              <path d="M 65 46 Q 73 36 81 46" />
              <path d="M 54 57 Q 60 63 66 57" strokeWidth="2.8" />
            </g>
          )}

          {/* Listening: Peaceful Content Closed Eyes */}
          {isListening && (
            <g filter="url(#neonCyanGlow)" stroke="#00F2FE" strokeWidth="3.8" strokeLinecap="round" fill="none">
              <path d="M 38 45 Q 46 35 54 45" />
              <path d="M 66 45 Q 74 35 82 45" />
              <path d="M 54 57 Q 60 63 66 57" strokeWidth="2.8" />
            </g>
          )}

          {/* Processing: Focused Anime Eyes (> <) */}
          {isProcessing && (
            <g filter="url(#neonCyanGlow)" stroke="#34D399" strokeWidth="3.4" strokeLinecap="round" fill="none">
              <path d="M 40 40 L 49 45 L 40 50" />
              <path d="M 80 40 L 71 45 L 80 50" />
              <line x1="56" y1="58" x2="64" y2="58" strokeWidth="2.4" />
            </g>
          )}

          {/* Success / Speaking: Joyful Cheerful Eyes with Blushing Cheeks */}
          {(isSuccess || isSpeaking) && (
            <g>
              <circle cx="34" cy="52" r="3.5" fill="#F472B6" opacity="0.45" />
              <circle cx="86" cy="52" r="3.5" fill="#F472B6" opacity="0.45" />
              <g filter="url(#neonCyanGlow)" stroke="#00F2FE" strokeWidth="4.0" strokeLinecap="round" fill="none">
                <path d="M 39 46 Q 47 35 55 46" />
                <path d="M 65 46 Q 73 35 81 46" />
                <path d="M 53 56 Q 60 64 67 56" strokeWidth="3.0" />
              </g>
            </g>
          )}

          {/* Error: Surprised / Puzzled Eyes */}
          {isError && (
            <g stroke="#EF4444" strokeWidth="3" strokeLinecap="round" fill="none">
              <circle cx="47" cy="46" r="4.5" fill="#EF4444" opacity="0.8" />
              <circle cx="73" cy="46" r="4.5" fill="#EF4444" opacity="0.8" />
              <path d="M 55 60 Q 60 55 65 60" strokeWidth="2.2" />
            </g>
          )}

          {/* 10. Front Chest Emerald Green Microphone Medallion (Centered & Crisp) */}
          <circle cx="60" cy="90" r="15" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
          <circle 
            cx="60" 
            cy="90" 
            r="13" 
            fill="url(#emeraldMicCore)" 
            stroke="#34D399" 
            strokeWidth={isListening ? "2.0" : "1.0"}
          />

          {/* Crisp White Microphone Glyph */}
          <g transform="translate(52, 81.5) scale(0.66)" fill="#FFFFFF">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
          </g>
        </svg>

        {/* Radiating Mic Pulse Ring while Listening */}
        {isListening && (
          <div className="absolute inset-0 rounded-full border-2 border-emerald-300 pointer-events-none animate-mic-wave" />
        )}
      </div>

    </div>
  );
};
