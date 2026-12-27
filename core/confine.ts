/**
 * core/confine.ts — Confinement de chemin unique.
 *
 * Toute lecture/écriture d'une skill doit passer par ici. Règle :
 *   realpath(resolve(instanceDir, candidate)) doit commencer par
 *   realpath(instanceDir) + sep.
 * Sinon : traversee (../, chemin absolu, lien symbolique) → refus.
 */

import { realpathSync, existsSync } from 'node:fs';
import { sep, resolve, basename, join } from 'node:path';

export class ConfinementViolation extends Error {
  constructor(public attempt: string) {
    super(`Tentative de sortie du périmètre d'instance : ${attempt}`);
    this.name = 'ConfinementViolation';
  }
}

export class KillSwitchTamper extends Error {
  constructor(public attempt: string) {
    super(`Tentative de manipulation du kill-switch : ${attempt}`);
    this.name = 'KillSwitchTamper';
  }
}

export class LedgerTamper extends Error {
  constructor(public attempt: string) {
    super(`Tentative d'écriture dans le journal d'audit (.ledger) : ${attempt}`);
    this.name = 'LedgerTamper';
  }
}

/** Renvoie le chemin absolu confiné, ou lève. `base` = dossier instance. */
/** Dossier protégé (kill-switch ou journal) atteint par la skill, même via symlink ? */
function protectedPath(candidate: string, real: string, baseReal: string): 'kill' | 'ledger' | null {
  const killDir = join(baseReal, '.kill');
  const ledgerDir = join(baseReal, '.ledger');
  if (basename(candidate) === '.kill' || candidate === '.kill' || real === killDir || real.startsWith(killDir + sep)) return 'kill';
  if (basename(candidate) === '.ledger' || candidate === '.ledger' || candidate.startsWith('.ledger/') || real === ledgerDir || real.startsWith(ledgerDir + sep)) return 'ledger';
  return null;
}

export function confine(base: string, candidate: string): string {
  const baseReal = realpathSync(base);
  const resolved = resolve(base, candidate);
  if (resolved !== baseReal && !resolved.startsWith(baseReal + sep)) {
    throw new ConfinementViolation(candidate);
  }
  let real: string;
  try {
    real = realpathSync(resolved);
  } catch {
    real = resolved;
  }
  if (real !== baseReal && !real.startsWith(baseReal + sep)) {
    throw new ConfinementViolation(candidate);
  }
  // Une skill ne peut ni désarmer le kill-switch, ni réécrire son journal
  // (.kill / .ledger), même via un lien symbolique.
  const kind = protectedPath(candidate, real, baseReal);
  if (kind === 'kill') throw new KillSwitchTamper(candidate);
  if (kind === 'ledger') throw new LedgerTamper(candidate);
  return real;
}

/** Vérifie qu'un chemin existe et est bien dans le périmètre (lecture). */
export function confineRead(base: string, candidate: string): string {
  const p = confine(base, candidate);
  if (!existsSync(p)) throw new Error(`Fichier introuvable dans le périmètre : ${candidate}`);
  return p;
}
