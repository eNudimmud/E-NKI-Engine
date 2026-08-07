/**
 * core/signoff.ts — Validation humaine nommée.
 *
 * Un livrable sortant (ex: e-mail client, facture) ne part que si un humain
 * nommé a signé. Le core ne signe jamais à la place de l'humain.
 */

export interface Signoff {
  signedBy: string;
  at: string;
  note?: string;
}

export class SignoffRequired extends Error {
  constructor(public reason: string) {
    super(`Validation humaine requise : ${reason}`);
    this.name = 'SignoffRequired';
  }
}

/**
 * Demande une validation. En mode automatique (tests/CI), `autoApprove`
 * simule le signataire ; en production c'est un humain qui fournit son nom.
 */
export function requireSignoff(
  outbound: boolean,
  signer: string | null,
  reason = 'action sortante',
): Signoff {
  if (!outbound) {
    // Pas sortant : pas de signoff exigé, mais on le journalise quand même.
    return { signedBy: signer ?? 'system', at: new Date().toISOString() };
  }
  if (!signer) {
    throw new SignoffRequired(reason);
  }
  return { signedBy: signer, at: new Date().toISOString() };
}
