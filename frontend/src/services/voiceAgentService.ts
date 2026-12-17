/**
 * Frontend Service for Kirana Connect Multilingual Voice Agent Intelligence System.
 * Connects directly to backend endpoints:
 * - POST /voice/agent/understand
 * - GET  /voice/agent/registry
 * - GET  /voice/agent/aliases
 * - POST /voice/agent/aliases
 * - POST /voice/agent/evaluate
 * - GET  /voice/agent/dataset-stats
 */

import {
  VoiceAgentRequest,
  VoiceAgentResponse,
  ClientVoiceContext,
  AdminAliasItem,
  AdminAddAliasRequest,
  BenchmarkResult,
  CommandRegistryItem
} from '../types/voiceAgent';

const BASE_URL = typeof window !== 'undefined' ? '/backend-api' : (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000');

async function agentFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  let authHeaders: Record<string, string> = {};
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('kc_admin_token') || localStorage.getItem('kirana_auth_token');
    if (token && !token.startsWith('mock_token_')) {
      authHeaders = { Authorization: `Bearer ${token}` };
    }
  }
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(options?.headers || {})
    }
  });

  if (!res.ok) {
    let errorDetail = `HTTP ${res.status}: ${res.statusText}`;
    try {
      const json = await res.json();
      if (json && json.detail) {
        errorDetail = typeof json.detail === 'string' ? json.detail : JSON.stringify(json.detail);
      }
    } catch {
      // fallback
    }
    throw new Error(errorDetail);
  }

  return res.json();
}

export const voiceAgentService = {
  /**
   * Understand and classify user voice command with context.
   */
  async understand(text: string, context?: ClientVoiceContext): Promise<VoiceAgentResponse> {
    const payload: VoiceAgentRequest = {
      text,
      context
    };
    return agentFetch<VoiceAgentResponse>('/voice/agent/understand', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  /**
   * Fetch full command registry with 34+ multilingual intent definitions.
   */
  async getCommandRegistry(): Promise<{ total_commands: number; commands: CommandRegistryItem[]; supported_categories: string[] }> {
    return agentFetch('/voice/agent/registry');
  },

  /**
   * Fetch multilingual vocabulary alias dictionary.
   */
  async getAliases(search?: string): Promise<{ total_aliases: number; aliases: AdminAliasItem[] }> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return agentFetch(`/voice/agent/aliases${query}`);
  },

  /**
   * Register a new custom product alias at runtime.
   */
  async addAlias(data: AdminAddAliasRequest): Promise<{ message: string; entry: any }> {
    return agentFetch('/voice/agent/aliases', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * Run automated test suite benchmark (781 test samples across all categories).
   */
  async runEvaluation(): Promise<BenchmarkResult> {
    return agentFetch<BenchmarkResult>('/voice/agent/evaluate', {
      method: 'POST'
    });
  },

  /**
   * Get test dataset category distribution statistics.
   */
  async getDatasetStats(): Promise<{ total_test_cases: number; categories: Record<string, number> }> {
    return agentFetch('/voice/agent/dataset-stats');
  }
};
