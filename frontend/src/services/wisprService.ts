import { SpeechProviderInfo } from '../types/voice';

const BASE_URL = typeof window !== 'undefined'
  ? '/backend-api'
  : (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '') : 'http://127.0.0.1:8000');

export class WisprService {
  /**
   * Fetches available voice input providers and backend configuration status.
   */
  public static async getAvailableProviders(): Promise<SpeechProviderInfo[]> {
    try {
      const res = await fetch(`${BASE_URL}/voice/providers`, {
        signal: AbortSignal.timeout(2500)
      });
      if (res.ok) {
        const data = await res.json();
        return data.providers || [];
      }
    } catch {
      // Offline fallback
    }

    return [
      {
        id: 'wispr-desktop',
        name: 'Wispr Flow Desktop App (Native Dictation)',
        type: 'desktop-native',
        is_available: true,
        description: 'Focus the text area and press your system Wispr Flow hotkey (e.g. CapsLock or Fn) to dictate naturally.',
        requires_key: false,
        supported_languages: ['te', 'hi', 'en', 'mixed']
      },
      {
        id: 'browser-native',
        name: 'Browser Speech Recognition (Web Speech API)',
        type: 'browser-native',
        is_available: true,
        description: 'Client microphone recognition with live interim speech display and waveform.',
        requires_key: false,
        supported_languages: ['te-IN', 'hi-IN', 'en-IN']
      },
      {
        id: 'wispr-api',
        name: 'Wispr Flow Voice Interface Cloud API',
        type: 'cloud-api',
        is_available: false,
        description: 'Official platform-api.wisprflow.ai integration with custom Kirana dictionary context.',
        requires_key: true,
        supported_languages: ['en', 'hi', 'te']
      }
    ];
  }

  /**
   * Transcribes recorded audio blob via the backend Wispr Flow proxy.
   */
  public static async transcribeAudio(
    audioBlob: Blob,
    language: string = 'auto',
    shopId: string = 'shop_1'
  ): Promise<{ success: boolean; text: string; message?: string }> {
    try {
      const base64Audio = await this.blobToBase64(audioBlob);
      const res = await fetch(`${BASE_URL}/voice/transcribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audio_base64: base64Audio,
          language: language,
          shop_id: shopId.replace('-', '_')
        }),
        signal: AbortSignal.timeout(15000)
      });

      if (res.ok) {
        const data = await res.json();
        return {
          success: data.success,
          text: data.text || '',
          message: data.message
        };
      }
    } catch (err: any) {
      return {
        success: false,
        text: '',
        message: err.message || 'Network error connecting to Wispr Flow service'
      };
    }

    return {
      success: false,
      text: '',
      message: 'Failed to transcribe audio with Wispr Flow'
    };
  }

  /**
   * Helper to convert an Audio Blob into a base64 string.
   */
  private static blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        // Strip data:audio/xxx;base64, prefix
        const base64 = dataUrl.split(',')[1] || dataUrl;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}
