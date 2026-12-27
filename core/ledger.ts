/**
 * core/ledger.ts — Le principe fondamental d'E-NKI.
 *
 * Trois états, rien d'autre. Une entrée de journal = une action ou un propos.
 * Les échecs sont journalisés comme les succès : un journal sans échec est
 * un journal truqué.
 */

export type LedgerState = 'prepared' | 'observed' | 'verified';

import { createHash, randomUUID } from 'node:crypto';

const GENESIS = '0'.repeat(64);

export interface LedgerEntry {
  id: string;
  /** Hash SHA-256 de l'entrée précédente. Chaînage = preuve d'intégrité. */
  prev: string;
  /** ISO timestamp */
  at: string;
  state: LedgerState;
  /** Nom de la skill ou du composant à l'origine */
  source: string;
  label: string;
  detail: string;
  failed?: boolean;
  /** Signataire humain (verified uniquement) */
  signedBy?: string;
  /** Signature = sha256(entrée sans sig + secret partagé instance). Absent si non signé. */
  sig?: string;
  tenantId?: string;
  actor?: string;
  model?: string;
  tool?: string;
  policyDecision?: string;
  policyReason?: string;
  hitl?: string;
  result?: string;
}

/** Entrée à passer à AuditLog.append() (prev/id/at/sig calculés par le journal). */
export type LedgerInput = Omit<LedgerEntry, 'prev' | 'id' | 'at' | 'sig'>;

function nextId(): string {
  return `L${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
}

export function entry(
  state: LedgerState,
  source: string,
  label: string,
  detail: string,
  opts: {
    failed?: boolean;
    signedBy?: string;
    prev?: string;
    tenantId?: string;
    actor?: string;
    model?: string;
    tool?: string;
    policyDecision?: string;
    policyReason?: string;
    hitl?: string;
    result?: string;
  } = {},
): LedgerEntry {
  return {
    id: nextId(),
    prev: opts.prev ?? GENESIS,
    at: new Date().toISOString(),
    state,
    source,
    label,
    detail,
    failed: opts.failed,
    signedBy: opts.signedBy,
    tenantId: opts.tenantId,
    actor: opts.actor,
    model: opts.model,
    tool: opts.tool,
    policyDecision: opts.policyDecision,
    policyReason: opts.policyReason,
    hitl: opts.hitl,
    result: opts.result,
  };
}

/** Calcule le hash d'intégrité d'une entrée (pour chaînage). */
export function hashEntry(e: LedgerEntry): string {
  const { prev: _prev, ...rest } = e;
  return createHash('sha256').update(JSON.stringify(rest)).digest('hex');
}

/** Calcule la signature d'un signataire : sha256(entrée sans sig + secret). */
export function signEntry(e: Omit<LedgerEntry, 'sig'>, secret: string): string {
  return createHash('sha256').update(JSON.stringify(e) + '|' + secret).digest('hex');
}

export const STATE_ORDER: LedgerState[] = ['prepared', 'observed', 'verified'];

export function formatLedger(entries: LedgerEntry[]): string {
  const glyph = { prepared: '◷', observed: '●', verified: '✓' } as const;
  const lines = entries.map((e) => {
    const mark = e.failed ? '✗' : glyph[e.state];
    const who = e.signedBy ? ` [signé: ${e.signedBy}]` : '';
    const fail = e.failed ? ' ÉCHEC' : '';
    const sig = e.sig ? ' 🔏' : '';
    const tenant = e.tenantId ? ` · tenant:${e.tenantId}` : '';
    return `${mark} ${e.at} · ${e.state.toUpperCase()} · ${e.source}${tenant}\n   ${e.label} — ${e.detail}${fail}${who}${sig}`;
  });
  return lines.join('\n');
}
