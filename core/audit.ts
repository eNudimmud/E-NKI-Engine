/**
 * core/audit.ts — Journal horodaté intégral, sur disque, par instance.
 *
 * Intégrité : chaque entrée porte `prev` = hash de l'entrée précédente.
 * Toute suppression/altération devient détectable via verifyChain().
 * La tête de chaîne est LOCALE au fichier (pas de variable globale) : en
 * mode daemon/hybride, deux instances ne se croisent pas.
 * Isolation données : chaque instance écrit dans son propre dossier.
 */

import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import type { LedgerEntry, LedgerInput } from './ledger.js';
import { entry, hashEntry } from './ledger.js';

export class AuditLog {
  private head = '0'.repeat(64); // genesis local au fichier

  constructor(private readonly ledgerDir: string) {
    const last = this.last();
    if (last) this.head = last.prev;
  }

  append(e: LedgerInput): LedgerEntry {
    const full: LedgerEntry = entry(e.state, e.source, e.label, e.detail, {
      failed: e.failed,
      signedBy: e.signedBy,
      prev: this.head,
    });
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

  /** Vérifie l'intégrité chaînée. Renvoie true si aucune altération. */
  verifyChain(): { ok: boolean; brokenAt?: number } {
    const all = this.all();
    let prev = '0'.repeat(64);
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (e.prev !== prev) return { ok: false, brokenAt: i };
      const h = hashEntry(e);
      prev = h;
    }
    return { ok: true };
  }
}

/** Répertoire du journal d'une instance, à partir de la racine instances/. */
export function ledgerDirFor(instancesRoot: string, client: string): string {
  return `${instancesRoot}/${client}/.ledger`;
}
