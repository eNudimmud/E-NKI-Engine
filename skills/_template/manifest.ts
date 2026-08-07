/**
 * skills/_template/manifest.ts — Type partagé de toute skill E*NKI Engine.
 *
 * Une skill = un module qui propose() puis execute(). Elle déclare son
 * scope (verbe + source). Le runtime vérifie le périmètre avant execute().
 */

import type { Scope } from '../../core/scope.js';

export interface Proposal {
  /** Verbe : read | send | write | ... (doit être dans le scope) */
  action: string;
  /** Source : email | api:shop | ... (doit être dans le scope) */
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
  propose(params: Record<string, unknown>): Proposal;
  /** Exécute. Lève une erreur en cas d'échec (journalisé comme ÉCHEC). */
  execute(params: Record<string, unknown>): Observation;
}
