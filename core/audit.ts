/**
 * core/audit.ts — Journal horodaté intégral, sur disque, par instance.
 *
 * Isolation données : chaque instance écrit dans son propre dossier
 * (instances/<client>/.ledger/). Le core ne sait rien d'autre.
 */

import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import type { LedgerEntry } from './ledger.js';

export class AuditLog {
  constructor(private readonly ledgerDir: string) {}

  append(e: LedgerEntry): void {
    mkdirSync(this.ledgerDir, { recursive: true });
    const file = `${this.ledgerDir}/ledger.jsonl`;
    appendFileSync(file, JSON.stringify(e) + '\n');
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
}

/** Répertoire du journal d'une instance, à partir de la racine instances/. */
export function ledgerDirFor(instancesRoot: string, client: string): string {
  return `${instancesRoot}/${client}/.ledger`;
}
