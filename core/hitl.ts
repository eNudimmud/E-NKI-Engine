/**
 * core/hitl.ts — Human-in-the-Loop fail-closed.
 *
 * Toute action irréversible, financière, d'écriture sensible ou constitutive
 * d'une décision individuelle automatisée (art. 21 nLPD / art. 22 RGPD)
 * exige un signataire humain nommé. Sans signataire : refus, jamais
 * d'exécution « par défaut ».
 */

export type HitlReason =
  | 'outbound'
  | 'financial'
  | 'irreversible'
  | 'sensitive-write'
  | 'automated-decision';

export interface HitlClassification {
  required: boolean;
  reasons: HitlReason[];
}

const FINANCIAL_SKILLS = new Set(['payments', 'invoicing']);
const AUTOMATED_DECISION_SKILLS = new Set(['decide']);
const IRREVERSIBLE_ACTIONS = new Set(['delete', 'purge', 'transfer', 'execute-payment']);

export function classifyHitl(input: {
  action: string;
  skill: string;
  outbound: boolean;
  sensitive?: boolean;
  automatedDecision?: boolean;
}): HitlClassification {
  const reasons: HitlReason[] = [];
  if (input.outbound) reasons.push('outbound');
  if (FINANCIAL_SKILLS.has(input.skill) && (input.action === 'send' || input.action === 'write')) {
    reasons.push('financial');
  }
  if (IRREVERSIBLE_ACTIONS.has(input.action)) reasons.push('irreversible');
  if (input.sensitive) reasons.push('sensitive-write');
  if (input.automatedDecision || AUTOMATED_DECISION_SKILLS.has(input.skill)) {
    reasons.push('automated-decision');
  }
  return { required: reasons.length > 0, reasons };
}

export class HitlDenied extends Error {
  constructor(public reasons: HitlReason[]) {
    super(`HITL fail-closed : validation humaine requise (${reasons.join(', ')}).`);
    this.name = 'HitlDenied';
  }
}

/** Fail-closed : si HITL requis et aucun signataire nommé → refus. */
export function assertHitl(classification: HitlClassification, signer: string | null): void {
  if (!classification.required) return;
  if (!signer || !signer.trim()) {
    throw new HitlDenied(classification.reasons);
  }
}
