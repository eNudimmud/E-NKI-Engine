/**
 * core/session.ts — Plafonds de session : rate-limit et budget.
 *
 * Compteurs en mémoire, scopés par tenant + session. Un dépassement
 * refuse l'appel (fail-closed), il n'est jamais « rattrapé » plus tard.
 */

export interface SessionLimits {
  maxToolCallsPerSession: number;
  maxTokensPerSession: number;
  rateLimitPerMinute: number;
}

export const DEFAULT_SESSION_LIMITS: SessionLimits = {
  maxToolCallsPerSession: 50,
  maxTokensPerSession: 100_000,
  rateLimitPerMinute: 30,
};

interface SessionState {
  toolCalls: number;
  tokens: number;
  windowStart: number;
  windowCount: number;
}

const sessions = new Map<string, SessionState>();

function key(tenantId: string, sessionId: string): string {
  return `${tenantId}::${sessionId}`;
}

export class SessionLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SessionLimitError';
  }
}

export function resetSessions(): void {
  sessions.clear();
}

export function consumeSession(
  tenantId: string,
  sessionId: string,
  limits: SessionLimits,
  tokens = 0,
  now = Date.now(),
): void {
  const k = key(tenantId, sessionId);
  let state = sessions.get(k);
  if (!state) {
    state = { toolCalls: 0, tokens: 0, windowStart: now, windowCount: 0 };
    sessions.set(k, state);
  }
  if (now - state.windowStart >= 60_000) {
    state.windowStart = now;
    state.windowCount = 0;
  }
  if (state.windowCount + 1 > limits.rateLimitPerMinute) {
    throw new SessionLimitError(`Rate-limit dépassé pour ${tenantId}/${sessionId}.`);
  }
  if (state.toolCalls + 1 > limits.maxToolCallsPerSession) {
    throw new SessionLimitError(`Plafond d'appels d'outils dépassé pour ${tenantId}/${sessionId}.`);
  }
  if (state.tokens + tokens > limits.maxTokensPerSession) {
    throw new SessionLimitError(`Plafond de tokens dépassé pour ${tenantId}/${sessionId}.`);
  }
  state.windowCount += 1;
  state.toolCalls += 1;
  state.tokens += tokens;
}
