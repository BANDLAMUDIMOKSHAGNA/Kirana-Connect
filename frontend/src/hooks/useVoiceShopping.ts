'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { VoiceSessionState, VoiceProvider, MatchedCatalogItem } from '../types/voice';
import { VoiceService } from '../services/voiceService';
import { WisprService } from '../services/wisprService';

export function useVoiceShopping(shopId: string = 'shop-01') {
  const [session, setSession] = useState<VoiceSessionState>({
    isListening: false,
    language: 'te',
    status: 'idle',
    provider: 'browser-native',
    transcript: '',
    editableText: '',
    audioLevel: 0.2,
    errorMessage: undefined,
    matchedItems: [],
    totalAmount: 0,
    spokenConfirmation: ''
  });

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Check backend provider capabilities on mount
  useEffect(() => {
    WisprService.getAvailableProviders().then(providers => {
      const wisprApi = providers.find(p => p.id === 'wispr-api');
      if (wisprApi?.is_available) {
        setSession(prev => ({ ...prev, provider: 'wispr-api' }));
      }
    });
  }, []);

  // Initialize SpeechRecognition for browser-native mode
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setSession(prev => ({
          ...prev,
          isListening: true,
          status: 'listening',
          errorMessage: undefined
        }));
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; ++i) {
          const chunk = (event.results[i][0].transcript || '').trim();
          if (chunk) {
            fullTranscript = fullTranscript ? `${fullTranscript} ${chunk}` : chunk;
          }
        }
        const clean = fullTranscript.trim();
        setSession(prev => ({
          ...prev,
          transcript: clean,
          editableText: clean
        }));

        if (event.results[0].isFinal) {
          // Keep text in editable box for customer to review or auto-submit
          setSession(prev => ({
            ...prev,
            transcript: clean,
            editableText: clean
          }));
        }
      };

      recognition.onerror = (err: any) => {
        console.warn('SpeechRecognition error:', err);
        setSession(prev => ({
          ...prev,
          isListening: false,
          status: 'error',
          errorMessage: 'Microphone recognition error. You can type or use Wispr Flow desktop dictation.'
        }));
      };

      recognition.onend = () => {
        setSession(prev => ({ ...prev, isListening: false }));
        stopAudioAnalysis();
      };

      recognitionRef.current = recognition;
    }
  }, [session.language, shopId]);

  // Audio level analysis for visual waveform
  const startAudioAnalysis = async (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(1.0, Math.max(0.1, avg / 128));
        setSession(prev => ({ ...prev, audioLevel: normalized }));
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch {
      // AudioContext may be restricted by browser policy
    }
  };

  const stopAudioAnalysis = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setSession(prev => ({ ...prev, audioLevel: 0.15 }));
  };

  const setLanguage = (lang: 'te' | 'hi' | 'en') => {
    setSession(prev => ({ ...prev, language: lang }));
  };

  const setProvider = (provider: VoiceProvider) => {
    setSession(prev => ({ ...prev, provider, errorMessage: undefined }));
  };

  const updateEditableText = (text: string) => {
    setSession(prev => ({
      ...prev,
      editableText: text,
      transcript: text
    }));
  };

  const startListening = async () => {
    setSession(prev => ({
      ...prev,
      errorMessage: undefined,
      status: 'listening'
    }));

    if (session.provider === 'wispr-api') {
      // Record audio via MediaRecorder for Wispr Flow Voice Interface API
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        startAudioAnalysis(stream);

        const mediaRecorder = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = e => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
          stream.getTracks().forEach(track => track.stop());
          stopAudioAnalysis();

          setSession(prev => ({ ...prev, status: 'processing' }));
          const res = await WisprService.transcribeAudio(audioBlob, session.language, shopId);
          if (res.success && res.text) {
            setSession(prev => ({
              ...prev,
              transcript: res.text,
              editableText: res.text,
              status: 'idle'
            }));
          } else {
            setSession(prev => ({
              ...prev,
              status: 'error',
              errorMessage: res.message || 'Wispr Flow API transcription failed. Falling back to browser speech.'
            }));
          }
        };

        mediaRecorder.start();
        mediaRecorderRef.current = mediaRecorder;
        setSession(prev => ({ ...prev, isListening: true }));
      } catch (err: any) {
        setSession(prev => ({
          ...prev,
          status: 'error',
          errorMessage: 'Microphone access denied or unavailable: ' + (err.message || '')
        }));
      }
    } else {
      // Browser Speech Recognition (Web Speech API)
      if (!recognitionRef.current) {
        setSession(prev => ({
          ...prev,
          status: 'error',
          errorMessage: 'Browser Speech Recognition is not supported. Please use text dictation or 1-click samples.'
        }));
        return;
      }

      const langMap = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' };
      recognitionRef.current.lang = langMap[session.language];

      try {
        // Also capture stream for waveform visualization if permitted
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          navigator.mediaDevices.getUserMedia({ audio: true }).then(startAudioAnalysis).catch(() => {});
        }
        recognitionRef.current.start();
      } catch {
        recognitionRef.current.stop();
        setTimeout(() => recognitionRef.current.start(), 200);
      }
    }
  };

  const stopListening = () => {
    if (session.provider === 'wispr-api' && mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    stopAudioAnalysis();
    setSession(prev => ({ ...prev, isListening: false }));
  };

  // Submit recognized and/or edited text to AI grocery understanding engine
  const submitText = async (overrideText?: string) => {
    const textToProcess = (overrideText ?? session.editableText ?? session.transcript).trim();
    if (!textToProcess) {
      setSession(prev => ({
        ...prev,
        errorMessage: 'Please speak or enter your grocery request before submitting.'
      }));
      return;
    }

    setSession(prev => ({
      ...prev,
      status: 'processing',
      transcript: textToProcess,
      editableText: textToProcess,
      errorMessage: undefined
    }));

    try {
      const result = await VoiceService.parseWithGeminiOrLocal(textToProcess, session.language, shopId);
      setSession(prev => ({
        ...prev,
        status: 'understood',
        matchedItems: result.matchedItems,
        totalAmount: result.totalAmount,
        spokenConfirmation: result.spokenConfirmation
      }));

      VoiceService.speak(result.spokenConfirmation, session.language);
    } catch (err: any) {
      setSession(prev => ({
        ...prev,
        status: 'error',
        errorMessage: 'Error processing grocery request: ' + (err.message || 'Please try again.')
      }));
    }
  };

  const triggerSample = (sampleText: string, lang: 'te' | 'hi' | 'en') => {
    setSession(prev => ({
      ...prev,
      language: lang,
      transcript: sampleText,
      editableText: sampleText,
      errorMessage: undefined
    }));
    submitText(sampleText);
  };

  const clearSession = () => {
    stopListening();
    setSession(prev => ({
      ...prev,
      status: 'idle',
      transcript: '',
      editableText: '',
      matchedItems: [],
      totalAmount: 0,
      spokenConfirmation: '',
      errorMessage: undefined
    }));
  };

  const cancel = () => {
    stopListening();
    setSession(prev => ({
      ...prev,
      status: 'idle',
      isListening: false,
      errorMessage: undefined
    }));
  };

  return {
    session,
    setLanguage,
    setProvider,
    updateEditableText,
    startListening,
    stopListening,
    submitText,
    processManualText: submitText,
    triggerSample,
    clearSession,
    cancel
  };
}
