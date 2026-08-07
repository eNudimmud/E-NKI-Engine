/**
 * core/runtime.ts — Orchestrateur.
 *
 * Séquence contraignante (correctif Opus5) :
 *   1. kill-switch (vérifié avant ET après execute)
 *   2. PREPARED : propose() (aucun effet)
 *   3. SCOPE : intersection instance ∩ skill — hors périmètre → escalade
 *   4. EXECUTE : effets internes confinés (caps.injectés, jamais fs direct)
 *   5. si OUTBOUND : requireSignoff → EMIT (effet sortant) → VERIFIED (signé)
 *      sinon : fin (OBSERVED seul)
 *
 * Aucun effet sortant n'est produit sans signoff. execute() ne peut pas
 * produire de sortant : la skill doit implémenter emit() pour ça.
 */

import { entry, type LedgerEntry, type LedgerInput } from './ledger.js';
import { assertInScope, isOutbound, intersection, type Scope } from './scope.js';
import { requireSignoff } from './signoff.js';
import { AuditLog, ledgerDirFor } from './audit.js';
import { isKilled } from './kill-switch.js';
import { confine, confineRead } from './confine.js';
import { dirname } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import type { SkillModule, Caps } from '../skills/_template/manifest.js';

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
  signer: string | null;
  instanceScope: Scope;
  /** Config de l'instance (isolation données). Le secret de signature vient
   *  de l'environnement (ENKI_LEDGER_SECRET), jamais du dossier d'instance. */
  cfg: { dataHandlers?: Record<string, string> };
}

/** Construit les capacités confinées pour une instance (compteur local). */
function makeCaps(instanceDir: string): Caps {
  let counter = 0;
  return {
    instanceDir,
    nextId: () => {
      counter += 1;
      return `${Date.now().toString(36)}-${counter}`;
    },
    read: (rel) => {
      const p = confineRead(instanceDir, rel);
      return readFileSync(p, 'utf8');
    },
    write: (rel, content) => {
      const p = confine(instanceDir, rel);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, content);
    },
  };
}

export function runSkill(ctx: RunContext): RunResult {
  // Le secret ne vit PAS dans le dossier d'instance : une skill pourrait l'y lire
  // (caps.read dans son propre répertoire est autorisé). Il vient de l'environnement.
  const audit = new AuditLog(
    ledgerDirFor(ctx.instancesRoot, ctx.client),
    process.env.ENKI_LEDGER_SECRET ?? '',
  );

  const blocked = (): RunResult => {
    const e = audit.append({ state: 'prepared', source: ctx.skill.name, label: 'Bloqué', detail: 'Kill-switch armé — exécution refusée.' });
    return { prepared: e, observed: e, verified: null, escalated: true, error: 'kill-switch' };
  };

  if (isKilled(ctx.instanceDir)) return blocked();

  const caps = makeCaps(ctx.instanceDir);

  // 2. PREPARED
  const proposal = ctx.skill.propose(ctx.params, caps);
  const prepared = audit.append({ state: 'prepared', source: ctx.skill.name, label: proposal.label, detail: proposal.detail });

  // 3. SCOPE — intersection instance ∩ skill
  const effective = intersection(ctx.instanceScope, ctx.skill.scope);
  try {
    assertInScope(effective, proposal.action, proposal.source);
  } catch (err) {
    const e = audit.append({ state: 'observed', source: ctx.skill.name, label: 'Escalade', detail: `Hors périmètre : ${(err as Error).message}` });
    return { prepared, observed: e, verified: null, escalated: true, error: (err as Error).message };
  }

  // 4. EXECUTE — effets internes uniquement
  let observed: LedgerEntry;
  try {
    const out = ctx.skill.execute(ctx.params, caps);
    observed = audit.append({ state: 'observed', source: ctx.skill.name, label: out.label, detail: out.detail, failed: false });
  } catch (err) {
    observed = audit.append({ state: 'observed', source: ctx.skill.name, label: 'Échec', detail: (err as Error).message, failed: true });
    return { prepared, observed, verified: null, escalated: false, error: (err as Error).message };
  }

  // kill-switch revérifié APRÈS execute (une skill n'a pas pu le désarmer)
  if (isKilled(ctx.instanceDir)) return blocked();

  // 5. OUTBOUND ? → signoff → emit → verified (signé)
  const outbound = isOutbound(proposal.action);
  if (outbound) {
    try {
      const so = requireSignoff(true, ctx.signer, proposal.label);
      if (ctx.skill.emit) {
        const emitted = ctx.skill.emit(ctx.params, caps);
        const verified = audit.append({ state: 'verified', source: ctx.skill.name, label: emitted.label, detail: emitted.detail, signedBy: so.signedBy });
        return { prepared, observed: observed, verified, escalated: false };
      } else {
        const e = audit.append({ state: 'observed', source: ctx.skill.name, label: 'Bloqué', detail: 'Action sortante mais aucune implémentation emit().' });
        return { prepared, observed: observed, verified: null, escalated: true, error: 'no-emit' };
      }
    } catch (err) {
      const e = audit.append({ state: 'observed', source: ctx.skill.name, label: 'En attente', detail: `Signoff requis non fourni : ${(err as Error).message}` });
      return { prepared, observed: observed, verified: null, escalated: true, error: (err as Error).message };
    }
  }

  return { prepared, observed: observed, verified: null, escalated: false };
}
