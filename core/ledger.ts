/**
 * core/ledger.ts — Le principe fondamental d'E*NKI.
 *
 * Trois états, rien d'autre. Une entrée de journal = une action ou un propos.
 * Les échecs sont journalisés comme les succès : un journal sans échec est
 * un journal truqué.
 */

export type LedgerState = 'prepared' | 'observed' | 'verified';

import { createHash } from 'node:crypto';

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
  /** Ce qui a été proposé / exécuté / validé */
  label: string;
  detail: string;
  /** true si l'action a échoué (observé) */
  failed?: boolean;
  /** Signataire humain (verified uniquement) */
  signedBy?: string;
}

let seq = 0;

function nextId(): string {
  seq += 1;
  return `L${Date.now().toString(36)}-${seq}`;
}

export function entry(
  state: LedgerState,
  source: string,
  label: string,
  detail: string,
  opts: { failed?: boolean; signedBy?: string; prev?: string } = {},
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
  };
}

/** Calcule le hash d'une entrée (pour vérification de chaîne). */
export function hashEntry(e: LedgerEntry): string {
  const { prev, ...rest } = e;
  return createHash('sha256').update(JSON.stringify(rest)).digest('hex');
}

/** Entrée à passer à AuditLog.append() (prev/id/at calculés par le journal). */
export type LedgerInput = Omit<LedgerEntry, 'prev' | 'id' | 'at'>;

export function formatLedger(entries: LedgerEntry[]): string {
  const glyph = { prepared: '◷', observed: '●', verified: '✓' } as const;
  const lines = entries.map((e) => {
    const mark = e.failed ? '✗' : glyph[e.state];
    const who = e.signedBy ? ` [signé: ${e.signedBy}]` : '';
    const fail = e.failed ? ' ÉCHEC' : '';
    return `${mark} ${e.at} · ${e.state.toUpperCase()} · ${e.source}\n   ${e.label} — ${e.detail}${fail}${who}`;
  });
  return lines.join('\n');
}
