/**
 * core/runtime.ts — Orchestrateur.
 *
 * Boucle d'exécution d'une skill dans une instance :
 *   1. vérifie kill-switch
 *   2. charge scope + manifest de la skill
 *   3. PREPARED : la skill propose (ne fait rien)
 *   4. vérifie périmètre (ScopeViolation → escalade, pas d'exécution)
 *   5. OBSERVED : exécute, journalise résultat + échecs
 *   6. si sortant : SignoffRequired sauf signer fourni
 *   7. VERIFIED : signe et journalise
 *
 * Aucune décision métier ici : la skill fournit propose()/execute().
 */

import { readFileSync } from 'node:fs';
import { entry, type LedgerEntry } from './ledger.js';
import { assertInScope, isOutbound, type Scope } from './scope.js';
import { requireSignoff } from './signoff.js';
import { AuditLog, ledgerDirFor } from './audit.js';
import { isKilled } from './kill-switch.js';
import type { SkillModule } from '../skills/_template/manifest.js';

export interface RunResult {
  prepared: LedgerEntry;
  observed: LedgerEntry;
  verified: LedgerEntry | null;
  escalated: boolean;
  error?: string;
}

export interface RunContext {
  client: string;
  instanceDir: string;
  instancesRoot: string;
  skill: SkillModule;
  params: Record<string, unknown>;
  /** Signataire humain pour les actions sortantes. null → demande (échoue). */
  signer: string | null;
  /** Config de l'instance (pour résoudre les dataHandlers). */
  cfg: { dataHandlers?: Record<string, string> };
}

export function runSkill(ctx: RunContext): RunResult {
  const audit = new AuditLog(ledgerDirFor(ctx.instancesRoot, ctx.client));

  if (isKilled(ctx.instanceDir)) {
    const e = entry('prepared', ctx.skill.name, 'Bloqué', 'Kill-switch armé — exécution refusée.');
    audit.append(e);
    return { prepared: e, observed: e, verified: null, escalated: true, error: 'kill-switch' };
  }

  // 3. PREPARED — la skill décrit ce qu'elle compte faire
  const proposal = ctx.skill.propose(ctx.params);
  const prepared = entry('prepared', ctx.skill.name, proposal.label, proposal.detail);
  audit.append(prepared);

  // 4. périmètre
  try {
    assertInScope(ctx.skill.scope, proposal.action, proposal.source);
  } catch (err) {
    const e = entry('observed', ctx.skill.name, 'Escalade', `Hors périmètre : ${(err as Error).message}`);
    audit.append(e);
    return { prepared, observed: e, verified: null, escalated: true, error: (err as Error).message };
  }

  // 5. OBSERVED — exécution (préparation, pas d'effet sortant réel ici)
  let observed: LedgerEntry;
  try {
    const out = ctx.skill.execute({ ...ctx.params, _handler: ctx.cfg.dataHandlers?.[ctx.skill.name] });
    observed = entry('observed', ctx.skill.name, out.label, out.detail, { failed: false });
  } catch (err) {
    observed = entry('observed', ctx.skill.name, 'Échec', (err as Error).message, { failed: true });
    audit.append(observed);
    return { prepared, observed, verified: null, escalated: false, error: (err as Error).message };
  }
  audit.append(observed);

  // 6. signoff si sortant
  const outbound = isOutbound(proposal.action);
  try {
    const so = requireSignoff(outbound, ctx.signer, proposal.label);
    if (outbound && so.signedBy !== 'system') {
      const verified = entry('verified', ctx.skill.name, proposal.label, `Validé par ${so.signedBy}`, { signedBy: so.signedBy });
      audit.append(verified);
      return { prepared, observed, verified, escalated: false };
    }
  } catch (err) {
    const e = entry('observed', ctx.skill.name, 'En attente', `Signoff requis non fourni : ${(err as Error).message}`);
    audit.append(e);
    return { prepared, observed, verified: null, escalated: true, error: (err as Error).message };
  }

  return { prepared, observed, verified: null, escalated: false };
}

/** Charge le scope d'une instance depuis son config.yaml (yaml minimal). */
export function loadScope(configPath: string): Scope {
  // Lecture simplifiée : on s'appuie sur config.ts compilé plutôt que YAML brut.
  // Pour le MVP, le scope est fourni par l'instance via config.ts.
  throw new Error('use loadInstance()');
}
