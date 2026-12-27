/**
 * core/runtime.ts — Orchestrateur souverain.
 *
 * Séquence contraignante :
 *   1. kill-switch (avant ET après execute)
 *   2. isolation tenant
 *   3. PREPARED : propose()
 *   4. SCOPE ∩ + Action Firewall (policy)
 *   5. HITL fail-closed si décision automatisée / écriture sensible / financier interne
 *   6. EXECUTE interne
 *   7. si OUTBOUND : signoff → EMIT → VERIFIED
 */

import { type LedgerEntry } from './ledger.js';
import { assertInScope, isOutbound, intersection, type Scope } from './scope.js';
import { requireSignoff } from './signoff.js';
import { AuditLog, ledgerDirFor } from './audit.js';
import { isKilled } from './kill-switch.js';
import { confine, confineRead } from './confine.js';
import { dirname } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import type { SkillModule, Caps } from '../skills/_template/manifest.js';
import { assertTenantId, assertSameTenant } from './tenant.js';
import { defaultPolicy, evaluatePolicy, type PolicyConfig } from './policy.js';
import { classifyHitl, assertHitl, HitlDenied } from './hitl.js';
import { assertTransferAllowed, type ResidencyConfig } from './residency.js';
import { spotlightParams } from './spotlight.js';

export interface RunResult {
  prepared: LedgerEntry;
  observed: LedgerEntry;
  verified: LedgerEntry | null;
  escalated: boolean;
  error?: string;
}

export interface RunContext {
  client: string;
  tenantId?: string;
  role?: string;
  sessionId?: string;
  actor?: string;
  model?: string;
  instanceDir: string;
  instancesRoot: string;
  skill: SkillModule;
  params: Record<string, unknown>;
  signer: string | null;
  instanceScope: Scope;
  policy?: PolicyConfig;
  residency?: ResidencyConfig;
  destination?: string;
  cfg: { dataHandlers?: Record<string, string> };
}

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
  const tenantId = ctx.tenantId ?? ctx.client;
  assertTenantId(tenantId);
  assertSameTenant(tenantId, ctx.client, 'runtime.session');

  const audit = new AuditLog(
    ledgerDirFor(ctx.instancesRoot, ctx.client),
    process.env.ENKI_LEDGER_SECRET ?? '',
    tenantId,
  );

  const meta = {
    tenantId,
    actor: ctx.actor ?? ctx.signer ?? 'agent',
    model: ctx.model ?? 'enki-engine/0.2.0',
    tool: ctx.skill.name,
  };

  const blocked = (): RunResult => {
    const e = audit.append({
      state: 'prepared', source: ctx.skill.name, label: 'Bloqué',
      detail: 'Kill-switch armé — exécution refusée.',
      ...meta, policyDecision: 'deny', result: 'kill-switch',
    });
    return { prepared: e, observed: e, verified: null, escalated: true, error: 'kill-switch' };
  };

  if (isKilled(ctx.instanceDir)) return blocked();

  if (ctx.residency && ctx.destination) {
    try {
      assertTransferAllowed(ctx.residency, ctx.destination);
    } catch (err) {
      const e = audit.append({
        state: 'observed', source: ctx.skill.name, label: 'Résidence',
        detail: (err as Error).message, ...meta, policyDecision: 'deny', result: 'residency',
      });
      return { prepared: e, observed: e, verified: null, escalated: true, error: (err as Error).message };
    }
  }

  const caps = makeCaps(ctx.instanceDir);
  const params = spotlightParams(ctx.params, ['note', 'question', 'task', 'external']);

  const proposal = ctx.skill.propose(params, caps);
  const prepared = audit.append({
    state: 'prepared', source: ctx.skill.name, label: proposal.label, detail: proposal.detail,
    ...meta, result: 'prepared',
  });

  const effective = intersection(ctx.instanceScope, ctx.skill.scope);
  try {
    assertInScope(effective, proposal.action, proposal.source);
  } catch (err) {
    const e = audit.append({
      state: 'observed', source: ctx.skill.name, label: 'Escalade',
      detail: `Hors périmètre : ${(err as Error).message}`,
      ...meta, policyDecision: 'deny', result: 'scope',
    });
    return { prepared, observed: e, verified: null, escalated: true, error: (err as Error).message };
  }

  const policy = ctx.policy ?? defaultPolicy(tenantId, [ctx.skill.name]);
  const decision = evaluatePolicy(policy, {
    tenantId,
    role: ctx.role ?? 'agent',
    sessionId: ctx.sessionId ?? 'default',
    skill: ctx.skill.name,
    action: proposal.action,
    args: ctx.params,
  });
  if (decision.decision === 'deny') {
    const e = audit.append({
      state: 'observed', source: ctx.skill.name, label: 'Policy',
      detail: decision.reason, ...meta,
      policyDecision: 'deny', policyReason: decision.reason, result: 'policy',
    });
    return { prepared, observed: e, verified: null, escalated: true, error: decision.reason };
  }

  const outbound = isOutbound(proposal.action);
  const hitl = classifyHitl({
    action: proposal.action,
    skill: ctx.skill.name,
    outbound,
    sensitive: Boolean(ctx.params.sensitive),
    automatedDecision: Boolean(ctx.params.automatedDecision),
  });

  // Décisions automatisées / écritures sensibles / financier interne :
  // fail-closed AVANT execute. Les sortants gardent le flux historique
  // (execute interne, puis signoff avant emit).
  const hitlBeforeExecute = hitl.reasons.some((r) =>
    r === 'automated-decision' || r === 'sensitive-write' || r === 'irreversible' ||
    (r === 'financial' && !outbound),
  );
  if (hitlBeforeExecute) {
    try {
      assertHitl(hitl, ctx.signer);
    } catch (err) {
      const reasons = err instanceof HitlDenied ? err.reasons.join(',') : (err as Error).message;
      const e = audit.append({
        state: 'observed', source: ctx.skill.name, label: 'HITL',
        detail: (err as Error).message, ...meta,
        policyDecision: 'allow', hitl: `required:${reasons}`, result: 'hitl-denied',
      });
      return { prepared, observed: e, verified: null, escalated: true, error: (err as Error).message };
    }
  }

  let observed: LedgerEntry;
  try {
    const out = ctx.skill.execute(params, caps);
    observed = audit.append({
      state: 'observed', source: ctx.skill.name, label: out.label, detail: out.detail, failed: false,
      ...meta, policyDecision: 'allow', policyReason: decision.reason,
      hitl: hitl.required ? `required:${hitl.reasons.join(',')}` : 'none',
      result: 'observed',
    });
  } catch (err) {
    observed = audit.append({
      state: 'observed', source: ctx.skill.name, label: 'Échec', detail: (err as Error).message, failed: true,
      ...meta, result: 'error',
    });
    return { prepared, observed, verified: null, escalated: false, error: (err as Error).message };
  }

  if (isKilled(ctx.instanceDir)) return blocked();

  if (outbound) {
    try {
      const so = requireSignoff(true, ctx.signer, proposal.label);
      if (ctx.skill.emit) {
        const emitted = ctx.skill.emit(params, caps);
        const verified = audit.append({
          state: 'verified', source: ctx.skill.name, label: emitted.label, detail: emitted.detail,
          signedBy: so.signedBy, ...meta, policyDecision: 'allow',
          hitl: `approved:${so.signedBy}`, result: 'verified',
        });
        return { prepared, observed, verified, escalated: false };
      }
      audit.append({
        state: 'observed', source: ctx.skill.name, label: 'Bloqué',
        detail: 'Action sortante mais aucune implémentation emit().',
        ...meta, result: 'no-emit',
      });
      return { prepared, observed, verified: null, escalated: true, error: 'no-emit' };
    } catch (err) {
      audit.append({
        state: 'observed', source: ctx.skill.name, label: 'En attente',
        detail: `Signoff requis non fourni : ${(err as Error).message}`,
        ...meta, hitl: 'required:outbound', result: 'hitl-denied',
      });
      return { prepared, observed, verified: null, escalated: true, error: (err as Error).message };
    }
  }

  return { prepared, observed, verified: null, escalated: false };
}
