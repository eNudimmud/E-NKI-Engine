/**
 * skills/_template/manifest.ts — Type partagé de toute skill E*NKI Engine.
 *
 * Scission des responsabilités (correctif Opus5) :
 *   propose() : décrit, ne fait rien.
 *   execute() : effets INTERNES à l'instance (lecture confinée, préparation).
 *   emit()    : tout EFFET SORTANT (envoi, écriture externe). Jamais appelé
 *               sans signoff humain (géré par le runtime).
 *
 * Capacités injectées (jamais fs direct dans la skill) :
 *   caps.read(path)  : lecture confinée au dossier instance
 *   caps.write(path) : écriture confinée au dossier instance
 *   caps.instanceDir : racine de l'instance
 */

import type { Scope } from '../../core/scope.js';

export interface Caps {
  instanceDir: string;
  /** Générateur d'ID local à l'instance (pas de state global partagé). */
  nextId: () => string;
  read: (relativePath: string) => string; // retourne le contenu
  write: (relativePath: string, content: string) => void;
}

export interface Proposal {
  action: string;
  source: string;
  label: string;
  detail: string;
}

export interface Observation {
  label: string;
  detail: string;
}

export interface SkillModule {
  name: string;
  scope: Scope;
  /** Décrit ce qui sera fait, sans exécuter. */
  propose(params: Record<string, unknown>, caps: Caps): Proposal;
  /** Effets internes (lecture confinée, préparation). Lève en cas d'échec. */
  execute(params: Record<string, unknown>, caps: Caps): Observation;
  /** Effet sortant. UNIQUEMENT appelé après signoff. Lève en cas d'échec. */
  emit?(params: Record<string, unknown>, caps: Caps): Observation;
}
