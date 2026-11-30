'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { 
  Volume2, 
  VolumeX, 
  Send, 
  Sparkles, 
  Store, 
  ArrowUpRight, 
  MessageSquare, 
  X, 
  Trash2, 
  Keyboard,
  Loader2,
  Move
} from 'lucide-react';
import { useVoiceAssistant } from '../context/VoiceAssistantContext';
import { useLanguage } from '../context/LanguageContext';
import { SHOPS } from '../services/mockData';
import { FloatingAIBot } from './FloatingAIBot';
import { SpeechBalloon } from './SpeechBalloon';

const BOT_WIDTH = 64;
const BOT_HEIGHT = 76;
const EDGE_MARGIN = 16;

export const FloatingVoiceAssistant: React.FC = () => {
  const pathname = usePathname();
  const { language } = useLanguage();
  const {
    isOpen,
    mode,
    statusMessage,
    recognizedText,
    currentAction,
    isMuted,
    selectedShopId,
    conversationHistory,
    audioLevel,
    balloon,
    startListening,
    stopListening,
    toggleListening,
    toggleMute,
    stopSpeaking,
    executeCommand,
    clearHistory,
    setSelectedShopId,
    micLanguage,
    setMicLanguage,
    cycleMicLanguage
  } = useVoiceAssistant();

  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textInputValue, setTextInputValue] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  // -------------------------------------------------------------
  // FREE DRAG-AND-MOVE POSITIONING STATE
  // -------------------------------------------------------------
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    moved: boolean;
  }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    moved: false
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize and persist position from localStorage with boundary safety
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

    const calculateInitialPosition = () => {
      try {
        const saved = localStorage.getItem('kirana_bot_position');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
            const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BOT_WIDTH - EDGE_MARGIN);
            const maxY = Math.max(EDGE_MARGIN, window.innerHeight - BOT_HEIGHT - EDGE_MARGIN);
            return {
              x: clamp(parsed.x, EDGE_MARGIN, maxX),
              y: clamp(parsed.y, EDGE_MARGIN, maxY)
            };
          }
        }
      } catch (e) {
        // ignore parse error
      }
      // Default: bottom-right corner with 24px edge clearance
      return {
        x: Math.max(EDGE_MARGIN, window.innerWidth - BOT_WIDTH - 24),
        y: Math.max(EDGE_MARGIN, window.innerHeight - BOT_HEIGHT - 24)
      };
    };

    setPosition(calculateInitialPosition());

    // Window resize / orientation change boundary adjustment
    const handleResize = () => {
      setPosition(prev => {
        if (!prev) return calculateInitialPosition();
        const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BOT_WIDTH - EDGE_MARGIN);
        const maxY = Math.max(EDGE_MARGIN, window.innerHeight - BOT_HEIGHT - EDGE_MARGIN);
        return {
          x: clamp(prev.x, EDGE_MARGIN, maxX),
          y: clamp(prev.y, EDGE_MARGIN, maxY)
        };
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Auto focus input when text fallback opens
  useEffect(() => {
    if (showTextInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showTextInput]);

  // Auto scroll transcript drawer
  useEffect(() => {
    if (showHistoryDrawer && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationHistory, showHistoryDrawer]);

  // Hide on merchant/admin portals
  const isDedicatedPortal = 
    pathname.startsWith('/shopkeeper') ||
    pathname.startsWith('/admin');

  if (isDedicatedPortal) {
    return null;
  }

  const activeShop = SHOPS.find(s => s.id === selectedShopId) || SHOPS[0];
  const isListening = mode === 'listening';
  const isProcessing = mode === 'processing';

  // Toggle voice assistant on click (when not dragging)
  const handleBotClick = () => {
    if (isListening) {
      stopListening();
    } else if (mode === 'speaking') {
      stopSpeaking();
    } else {
      startListening();
    }
  };

  // -------------------------------------------------------------
  // POINTER DRAG HANDLERS (Mouse, Touch, Stylus unified)
  // -------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!position) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { startX, startY, initialX, initialY, moved } = dragRef.current;
    if (startX === 0 && startY === 0) return;

    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (dist > 12) {
      if (!moved) {
        dragRef.current.moved = true;
        setIsDragging(true);
      }

      const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);
      const maxX = Math.max(EDGE_MARGIN, window.innerWidth - BOT_WIDTH - EDGE_MARGIN);
      const maxY = Math.max(EDGE_MARGIN, window.innerHeight - BOT_HEIGHT - EDGE_MARGIN);

      const nextX = clamp(initialX + deltaX, EDGE_MARGIN, maxX);
      const nextY = clamp(initialY + deltaY, EDGE_MARGIN, maxY);

      setPosition({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const { moved } = dragRef.current;
    dragRef.current = { startX: 0, startY: 0, initialX: 0, initialY: 0, moved: false };
    setIsDragging(false);

    if (moved) {
      // Drag action completed: persist new position
      if (position) {
        try {
          localStorage.setItem('kirana_bot_position', JSON.stringify(position));
        } catch {
          // ignore
        }
      }
    } else {
      // Intentional single click: toggle voice assistant
      handleBotClick();
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragRef.current = { startX: 0, startY: 0, initialX: 0, initialY: 0, moved: false };
    setIsDragging(false);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInputValue.trim() || isProcessing) return;
    executeCommand(textInputValue.trim());
    setTextInputValue('');
    setShowTextInput(false);
  };

  const handleSuggestionClick = (query: string) => {
    executeCommand(query);
    setShowHistoryDrawer(false);
  };

  const suggestions = [
    { label: 'Show rice products', text: 'Show rice products' },
    { label: 'Open Lakshmi General Store', text: 'Open Lakshmi General Store' },
    { label: 'Add 2 kg Atta', text: 'Add 2 kg Atta' },
    { label: 'Show my cart', text: 'Show my cart' },
    { label: 'రైస్ & పాలు (Telugu)', text: 'నాకు two kilos rice and one litre milk కావాలి' }
  ];

  // Dynamic Orientation depending on Bot's viewport coordinates
  const isNearTop = position ? position.y < 170 : false;
  const isNearLeft = position ? position.x < 190 : false;

  return (
    <div 
      style={{
        position: 'fixed',
        left: position ? `${position.x}px` : undefined,
        top: position ? `${position.y}px` : undefined,
        bottom: position ? undefined : '24px',
        right: position ? undefined : '24px',
        width: `${BOT_WIDTH}px`,
        height: `${BOT_HEIGHT}px`
      }}
      className="z-50 select-none pointer-events-auto"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* ========================================================================= */}
      {/* 1. TOP / BOTTOM SPEECH BALLOON (Adaptive Placement based on Screen Position) */}
      {/* ========================================================================= */}
      <div 
        className={`absolute ${
          isNearTop ? 'top-full mt-2' : 'bottom-full mb-2'
        } ${
          isNearLeft ? 'left-0' : 'right-0'
        } w-[260px] sm:w-[280px] pointer-events-none flex flex-col ${
          isNearLeft ? 'items-start' : 'items-end'
        }`}
      >
        <SpeechBalloon
          balloon={balloon}
          audioLevel={audioLevel}
          placement={isNearTop ? 'bottom' : 'top'}
          align={isNearLeft ? 'left' : 'right'}
        />
      </div>

      {/* ========================================================================= */}
      {/* 2. TEXT INPUT FALLBACK DRAWER (Wispr Flow / Typing)                       */}
      {/* ========================================================================= */}
      {showTextInput && (
        <div 
          className={`pointer-events-auto absolute ${
            isNearTop ? 'top-full mt-3' : 'bottom-full mb-3'
          } ${
            isNearLeft ? 'left-0' : 'right-0'
          } bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-xl border border-emerald-300 w-72 max-w-[85vw] animate-balloon-in z-20`}
        >
          <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={textInputValue}
              onChange={(e) => setTextInputValue(e.target.value)}
              placeholder="Type grocery or dictate with Wispr Flow..."
              className="flex-1 bg-transparent text-xs text-stone-900 placeholder-stone-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!textInputValue.trim()}
              className="w-6 h-6 rounded-full bg-[#159B65] hover:bg-[#086B49] text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition"
            >
              <Send className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => setShowTextInput(false)}
              className="text-stone-400 hover:text-stone-600 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="flex justify-between items-center text-[9px] text-stone-400 mt-0.5 px-0.5">
            <span>Telugu, Hindi & English</span>
            <span>Wispr Flow shortcut compatible</span>
          </div>
          {/* Quick Multilingual Prompt Chips */}
          <div className="flex flex-wrap gap-1 mt-2 pt-1.5 border-t border-emerald-100">
            {[
              { label: '🍚 2kg Rice', cmd: 'Add 2 kg sona masoori rice to cart' },
              { label: '🌾 బియ్యం వేయి', cmd: 'రెండు కిలోల సోనా మసూరి బియ్యం కార్ట్‌లో వేయి' },
              { label: '🍛 चावल डालो', cmd: 'दो किलो चावल कार्ट में डालो' },
              { label: '🏪 Shops', cmd: 'Show nearby shops' },
              { label: '💰 Total', cmd: 'What is my total' },
              { label: '🗑️ Clear Cart', cmd: 'Clear my cart' }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTextInputValue('');
                  setShowTextInput(false);
                  executeCommand(chip.cmd);
                }}
                className="text-[9px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200 transition active:scale-95 text-left whitespace-nowrap cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SIDE PROCESSING PILL (Adaptive to Left/Right of Bot)                   */}
      {/* ========================================================================= */}
      {isProcessing && (
        <div 
          className={`absolute top-1/2 -translate-y-1/2 ${
            isNearLeft ? 'left-full ml-3' : 'right-full mr-3'
          } bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-emerald-300 shadow-[0_2px_12px_rgba(21,155,101,0.18)] flex items-center gap-1.5 animate-balloon-in whitespace-nowrap z-10 pointer-events-none`}
        >
          <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin shrink-0" />
          <span className="text-[11px] font-bold text-stone-800 tracking-tight">
            {currentAction || "Finding rice products..."}
          </span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. COMPANION UTILITY TOOLBAR (Revealed on Hover, Listening or Active Input) */}
      {/* ========================================================================= */}
      {!isProcessing && (showTextInput || showHistoryDrawer || isHovered || isListening) && (
        <div 
          className={`absolute top-1/2 -translate-y-1/2 ${
            isNearLeft ? 'left-full ml-2' : 'right-full mr-2'
          } flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full shadow-lg border border-emerald-300 transition-all duration-300 animate-balloon-in z-20`}
        >
          {/* Audio Mute/Unmute Toggle */}
          <button
            onClick={toggleMute}
            title={isMuted ? "Unmute Voice" : "Mute Voice"}
            aria-label="Toggle Mute"
            className="p-1 text-stone-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-700" />}
          </button>

          {/* Text Input Fallback Toggle */}
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            title="Type or Dictate with Wispr Flow"
            aria-label="Toggle Text Input"
            className={`p-1 rounded-full transition ${showTextInput ? 'bg-emerald-100 text-emerald-800' : 'text-stone-600 hover:text-emerald-700 hover:bg-emerald-50'}`}
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          {/* Transcript History Drawer Button */}
          <button
            onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
            title="Conversation History"
            aria-label="Toggle History"
            className={`p-1 rounded-full transition ${showHistoryDrawer ? 'bg-emerald-100 text-emerald-800' : 'text-stone-600 hover:text-emerald-700 hover:bg-emerald-50'}`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>

          {/* Direct Multilingual Dialect Selector */}
          <div className="flex items-center gap-0.5 bg-emerald-50/90 p-0.5 rounded-full border border-emerald-200">
            {(['EN', 'TE', 'HI'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMicLanguage(lang);
                }}
                className={`text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase transition ${
                  micLanguage === lang
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-emerald-800 hover:bg-emerald-100'
                }`}
                title={`Listen in ${lang === 'EN' ? 'English (India)' : lang === 'TE' ? 'Telugu (తెలుగు)' : 'Hindi (हिन्दी)'}`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. 3D FLOATING AI BOT (Draggable Handle with Touch/Mouse Support)          */}
      {/* ========================================================================= */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative touch-none transition-transform select-none ${
          isDragging 
            ? 'cursor-grabbing scale-108' 
            : 'cursor-grab hover:scale-105'
        }`}
        title="Click to talk • Drag to move anywhere"
      >
        {/* Subtle Visual Drag Indicator Badge on Hover */}
        {isHovered && !isDragging && !isListening && (
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-stone-900/80 backdrop-blur-xs text-white text-[9px] font-semibold px-1.5 py-0.2 rounded-full flex items-center gap-0.5 pointer-events-none whitespace-nowrap opacity-90 animate-balloon-in shadow-xs">
            <Move className="w-2.5 h-2.5 text-emerald-300" />
            <span>Drag</span>
          </div>
        )}

        {/* 3D Floating Vector Character */}
        <FloatingAIBot
          mode={mode}
          audioLevel={audioLevel}
          isListening={isListening}
          onClick={() => {}} // Click is cleanly handled by onPointerUp without drag conflict
        />
      </div>

      {/* ========================================================================= */}
      {/* 6. EXPANDABLE CONVERSATION TRANSCRIPT MODAL / DRAWER                      */}
      {/* ========================================================================= */}
      {showHistoryDrawer && (
        <div 
          className={`pointer-events-auto absolute ${
            isNearTop ? 'top-full mt-4' : 'bottom-full mb-4'
          } ${
            isNearLeft ? 'left-0' : 'right-0'
          } w-[310px] sm:w-[330px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[380px] animate-balloon-in font-sans z-30`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#086B49] to-[#159B65] text-white p-3 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-extrabold text-xs">Conversation Transcript</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearHistory}
                title="Clear Conversation"
                className="text-white/80 hover:text-white p-1 rounded-full transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setShowHistoryDrawer(false)}
                className="text-white/80 hover:text-white p-1 rounded-full transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Store Indicator */}
          <div className="bg-emerald-50 px-3 py-1 border-b border-emerald-100 flex items-center justify-between text-[11px] text-[#086B49] font-bold">
            <div className="flex items-center gap-1.5">
              <Store className="w-3 h-3" />
              <span className="truncate max-w-[180px]">{activeShop.name}</span>
            </div>
            <span className="text-[9px] text-emerald-600 font-semibold uppercase">Active Shop</span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#F4F8F6]/60 text-xs">
            {conversationHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#159B65] text-white font-medium rounded-tr-xs'
                      : 'bg-white text-stone-800 border border-stone-200/90 rounded-tl-xs'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actionTag && (
                    <div className="mt-1 pt-1 border-t border-stone-100 flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>{msg.actionTag}</span>
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-stone-400 mt-0.5 px-1">{msg.timestamp}</span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Suggestion Chips */}
          <div className="p-2 bg-white border-t border-stone-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(s.text)}
                className="shrink-0 bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-stone-200 transition"
              >
                {s.label}
              </button>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
