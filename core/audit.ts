/**
 * core/audit.ts — Journal horodaté intégral, append-only, par tenant.
 *
 * Intégrité : chaque entrée porte `prev` = hash de l'entrée précédente.
 * Toute suppression/altération devient détectable via verifyChain().
 * Les entrées `verified` portent en plus `sig` = sha256(entrée + secret)
 * seulement si `ENKI_LEDGER_SECRET` est défini.
 *
 * Append-only : aucune API de réécriture. Toute mutation hors append
 * casse la chaîne.
 */

import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import type { LedgerEntry, LedgerInput } from './ledger.js';
import { entry, hashEntry, signEntry } from './ledger.js';

export class AuditLog {
  private head: string;

  constructor(
    private readonly ledgerDir: string,
    private readonly secret: string = '',
    private readonly tenantId: string = '',
  ) {
    const last = this.last();
    this.head = last ? hashEntry(last) : '0'.repeat(64);
  }

  append(e: LedgerInput): LedgerEntry {
    const full: LedgerEntry = entry(e.state, e.source, e.label, e.detail, {
      failed: e.failed,
      signedBy: e.signedBy,
      prev: this.head,
      tenantId: e.tenantId ?? (this.tenantId || undefined),
      actor: e.actor,
      model: e.model,
      tool: e.tool ?? e.source,
      policyDecision: e.policyDecision,
      policyReason: e.policyReason,
      hitl: e.hitl,
      result: e.result,
    });
    if (full.state === 'verified' && full.signedBy && this.secret) {
      const { sig: _sig, ...unsigned } = full;
      full.sig = signEntry(unsigned, this.secret);
    }
    mkdirSync(this.ledgerDir, { recursive: true });
    const file = `${this.ledgerDir}/ledger.jsonl`;
    appendFileSync(file, JSON.stringify(full) + '\n');
    this.head = hashEntry(full);
    return full;
  }

  all(): LedgerEntry[] {
    const file = `${this.ledgerDir}/ledger.jsonl`;
    if (!existsSync(file)) return [];
    const raw = readFileSync(file, 'utf8').trim();
    if (!raw) return [];
    return raw.split('\n').map((l) => JSON.parse(l) as LedgerEntry);
  }

  last(): LedgerEntry | null {
    const all = this.all();
    return all.length ? all[all.length - 1] : null;
  }

  /** Vérifie intégrité chaîne + signatures des entrées verified. */
  verifyChain(): { ok: boolean; brokenAt?: number; badSigAt?: number } {
    const all = this.all();
    let prev = '0'.repeat(64);
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (e.prev !== prev) return { ok: false, brokenAt: i };
      if (e.state === 'verified' && e.signedBy && this.secret) {
        const { sig: _sig, ...unsigned } = e;
        const expected = signEntry(unsigned, this.secret);
        if (e.sig !== expected) return { ok: false, badSigAt: i };
      }
      prev = hashEntry(e);
    }
    return { ok: true };
  }
}

/** Répertoire du journal d'une instance, à partir de la racine instances/. */
export function ledgerDirFor(instancesRoot: string, client: string): string {
  return `${instancesRoot}/${client}/.ledger`;
}
