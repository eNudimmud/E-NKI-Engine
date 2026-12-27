/**
 * core/residency.ts — Résidence et routage des données par tenant.
 *
 * Cadres : Suisse (nLPD), EEE / francophonie UE (RGPD), local souverain.
 * Tout transfert hors liste d'adéquation, sans autorisation explicite
 * du tenant, est refusé.
 */

export type ResidencyHome = 'CH' | 'EEA' | 'LOCAL';

export interface ResidencyConfig {
  home: ResidencyHome;
  /** Juridictions vers lesquelles le tenant autorise un transfert. */
  allowedJurisdictions: string[];
  /** Transferts explicitement autorisés hors liste d'adéquation. */
  authorizedTransfers: string[];
}

/**
 * Liste d'adéquation opérationnelle (CH + EEE + pays reconnus).
 * Conservatrice : un code absent est traité comme hors adéquation.
 */
export const ADEQUACY_JURISDICTIONS = new Set([
  'CH',
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
  'EEA',
  'AD', 'AR', 'CA', 'FO', 'GG', 'IL', 'IM', 'JP', 'JE', 'NZ', 'KR', 'GB', 'UY',
  'LOCAL',
]);

export class ResidencyViolation extends Error {
  constructor(public from: string, public to: string) {
    super(`Transfert de données refusé : ${from} → ${to} (hors résidence / adéquation, sans autorisation explicite).`);
    this.name = 'ResidencyViolation';
  }
}

export function defaultResidency(home: ResidencyHome = 'CH'): ResidencyConfig {
  const allowed =
    home === 'LOCAL' ? ['LOCAL'] :
    home === 'EEA' ? ['EEA', 'CH', 'FR', 'BE', 'LU'] :
    ['CH', 'EEA', 'FR', 'DE', 'IT', 'AT'];
  return { home, allowedJurisdictions: allowed, authorizedTransfers: [] };
}

export function assertTransferAllowed(cfg: ResidencyConfig, destination: string): void {
  const dest = destination.toUpperCase();
  if (dest === cfg.home || dest === 'LOCAL') return;
  if (cfg.authorizedTransfers.map((x) => x.toUpperCase()).includes(dest)) return;
  const allowed = cfg.allowedJurisdictions.map((x) => x.toUpperCase());
  if (allowed.includes(dest) && ADEQUACY_JURISDICTIONS.has(dest)) return;
  throw new ResidencyViolation(cfg.home, dest);
}
