/**
 * core/confine.ts — Confinement de chemin unique.
 *
 * Toute lecture/écriture d'une skill doit passer par ici. Règle :
 *   realpath(resolve(instanceDir, candidate)) doit commencer par
 *   realpath(instanceDir) + sep.
 * Sinon : traversee (../, chemin absolu, lien symbolique) → refus.
 */

import { realpathSync, existsSync } from 'node:fs';
import { sep, resolve } from 'node:path';

export class ConfinementViolation extends Error {
  constructor(public attempt: string) {
    super(`Tentative de sortie du périmètre d'instance : ${attempt}`);
    this.name = 'ConfinementViolation';
  }
}

/** Renvoie le chemin absolu confiné, ou lève. `base` = dossier instance. */
export function confine(base: string, candidate: string): string {
  const baseReal = realpathSync(base);
  // resolve gère ../ et chemins relatifs ; on ne résout PAS les liens ici
  // (realpathSync le ferait et masquerait une traversee via symlink), donc
  // on vérifie le chemin résolu AVANT realpath.
  const resolved = resolve(base, candidate);
  if (resolved !== baseReal && !resolved.startsWith(baseReal + sep)) {
    throw new ConfinementViolation(candidate);
  }
  // Si le candidat pointe sur un lien symbolique, realpath le résout ; on
  // revérifie le résultat.
  let real: string;
  try {
    real = realpathSync(resolved);
  } catch {
    // n'existe pas encore (écriteur) : on garde le résolu
    real = resolved;
  }
  if (real !== baseReal && !real.startsWith(baseReal + sep)) {
    throw new ConfinementViolation(candidate);
  }
  return real;
}

/** Vérifie qu'un chemin existe et est bien dans le périmètre (lecture). */
export function confineRead(base: string, candidate: string): string {
  const p = confine(base, candidate);
  if (!existsSync(p)) throw new Error(`Fichier introuvable hors périmètre : ${candidate}`);
  return p;
}
