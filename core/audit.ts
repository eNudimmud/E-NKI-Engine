/**
 * core/audit.ts — Journal horodaté intégral, sur disque, par instance.
 *
 * Intégrité : chaque entrée porte `prev` = hash de l'entrée précédente.
 * Toute suppression/altération devient détectable via verifyChain().
 * Les entrées `verified` portent en plus `sig` = sha256(entrée + secret
 * d'instance) — MAIS seulement si `ENKI_LEDGER_SECRET` est défini.
 *   - secret posé  → piste d'audit OPPOSABLE (un tiers sans le secret ne
 *                    produit pas de sig valide) ;
 *   - secret vide  → journal COMPLET et LISIBLE, mais NON opposable (on ne
 *                    signe pas avec un secret public : ce serait un faux sceau).
 * La tête de chaîne est LOCALE au fichier (pas de variable globale).
 */

import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import type { LedgerEntry, LedgerInput } from './ledger.js';
import { entry, hashEntry, signEntry } from './ledger.js';

export class AuditLog {
  private head: string; // tête de chaîne = dérivée du DERNIER fichier (persistante entre runs)

  constructor(private readonly ledgerDir: string, private readonly secret: string = '') {
    const last = this.last();
    this.head = last ? hashEntry(last) : '0'.repeat(64);
  }

  append(e: LedgerInput): LedgerEntry {
    const full: LedgerEntry = entry(e.state, e.source, e.label, e.detail, {
      failed: e.failed,
      signedBy: e.signedBy,
      prev: this.head,
    });
    // Aucune signature si le secret est vide : mieux vaut pas de sceau
    // qu'un faux sceau (sha256 public) que n'importe qui reproduit.
    if (full.state === 'verified' && full.signedBy && this.secret) {
      const { sig, ...unsigned } = full;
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
        const { sig, ...unsigned } = e;
        const expected = signEntry(unsigned, this.secret);
        if (sig !== expected) return { ok: false, badSigAt: i };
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
