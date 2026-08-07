/**
 * core/scope.ts — Périmètre écrit AVANT toute exécution.
 *
 * Une skill ne tourne que si l'action demandée rentre dans le périmètre
 * déclaré de l'instance. Hors périmètre → escalade humaine, pas d'exécution.
 */

export interface Scope {
  /** Verbes autorisés : read, write, send, ... */
  allowedActions: string[];
  /** Domaines/sources autorisés (ex: "email", "api:shop") */
  allowedSources: string[];
  /** Toute action sortante (envoi externe) exige une validation humaine */
  outboundRequiresSignoff: boolean;
  /** Texte libre du périmètre signé, copié depuis instances/<c>/scope.md */
  statement: string;
}

export class ScopeViolation extends Error {
  constructor(public action: string, public source: string) {
    super(`Hors périmètre — action "${action}" sur "${source}" déclenche une escalade humaine.`);
    this.name = 'ScopeViolation';
  }
}

export function assertInScope(
  scope: Scope,
  action: string,
  source: string,
): void {
  if (!scope.allowedActions.includes(action)) {
    throw new ScopeViolation(action, source);
  }
  if (!scope.allowedSources.includes(source)) {
    throw new ScopeViolation(action, source);
  }
}

/**
 * Croisement de deux périmètres : le résultat est l'intersection.
 * Une skill ne peut être plus permissive que le contrat d'instance.
 */
export function intersection(a: Scope, b: Scope): Scope {
  const acts = a.allowedActions.filter((x) => b.allowedActions.includes(x));
  const srcs = a.allowedSources.filter((x) => b.allowedSources.includes(x));
  return {
    allowedActions: acts,
    allowedSources: srcs,
    outboundRequiresSignoff: a.outboundRequiresSignoff || b.outboundRequiresSignoff,
    statement: `(${a.statement}) ∩ (${b.statement})`,
  };
}

export function isOutbound(action: string): boolean {
  return action === 'send' || action === 'write-external';
}
