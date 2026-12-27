/**
 * core/policy.ts — Action Firewall déterministe.
 *
 * Devant chaque appel d'outil / skill :
 *   allowlist tenant + rôle, validation d'arguments, rate-limit, budget.
 * Décision binaire allow | deny, journalisable.
 */

import { classifyHitl, type HitlClassification } from './hitl.js';
import { consumeSession, type SessionLimits, DEFAULT_SESSION_LIMITS } from './session.js';
import { validateSchema, type JsonSchema } from './mcp/schema.js';
import { isOutbound } from './scope.js';

export type PolicyDecision = 'allow' | 'deny';

export interface RolePolicy {
  allowedSkills: string[];
  allowedActions: string[];
}

export interface PolicyConfig {
  tenantId: string;
  allowedSkills: string[];
  roles: Record<string, RolePolicy>;
  limits: SessionLimits;
  argSchemas?: Record<string, JsonSchema>;
}

export interface PolicyRequest {
  tenantId: string;
  role: string;
  sessionId: string;
  skill: string;
  action: string;
  args: Record<string, unknown>;
  tokens?: number;
}

export interface PolicyResult {
  decision: PolicyDecision;
  reason: string;
  hitl: HitlClassification;
}

export class PolicyDenied extends Error {
  constructor(public result: PolicyResult) {
    super(`Policy deny : ${result.reason}`);
    this.name = 'PolicyDenied';
  }
}

export function defaultPolicy(tenantId: string, skills: string[]): PolicyConfig {
  return {
    tenantId,
    allowedSkills: skills,
    roles: {
      operator: { allowedSkills: skills, allowedActions: ['read', 'write', 'send', 'write-external'] },
      agent: { allowedSkills: skills, allowedActions: ['read', 'write', 'send', 'write-external'] },
      reader: { allowedSkills: skills, allowedActions: ['read'] },
    },
    limits: { ...DEFAULT_SESSION_LIMITS },
  };
}

export function evaluatePolicy(cfg: PolicyConfig, req: PolicyRequest): PolicyResult {
  const hitl = classifyHitl({
    action: req.action,
    skill: req.skill,
    outbound: isOutbound(req.action),
    sensitive: Boolean(req.args.sensitive),
    automatedDecision: Boolean(req.args.automatedDecision),
  });

  if (req.tenantId !== cfg.tenantId) {
    return { decision: 'deny', reason: `tenant mismatch (${req.tenantId} ≠ ${cfg.tenantId})`, hitl };
  }
  if (!cfg.allowedSkills.includes(req.skill)) {
    return { decision: 'deny', reason: `skill "${req.skill}" hors allowlist tenant`, hitl };
  }
  const role = cfg.roles[req.role];
  if (!role) {
    return { decision: 'deny', reason: `rôle "${req.role}" inconnu`, hitl };
  }
  if (!role.allowedSkills.includes(req.skill)) {
    return { decision: 'deny', reason: `skill "${req.skill}" hors allowlist du rôle ${req.role}`, hitl };
  }
  if (!role.allowedActions.includes(req.action)) {
    return { decision: 'deny', reason: `action "${req.action}" hors allowlist du rôle ${req.role}`, hitl };
  }
  const schema = cfg.argSchemas?.[req.skill];
  if (schema) {
    try {
      validateSchema({ ...schema, additionalProperties: schema.additionalProperties ?? false }, req.args);
    } catch (err) {
      return { decision: 'deny', reason: `arguments invalides : ${(err as Error).message}`, hitl };
    }
  }
  try {
    consumeSession(req.tenantId, req.sessionId, cfg.limits, req.tokens ?? 0);
  } catch (err) {
    return { decision: 'deny', reason: (err as Error).message, hitl };
  }
  return { decision: 'allow', reason: 'allowlist + schéma + budget OK', hitl };
}

export function assertPolicy(cfg: PolicyConfig, req: PolicyRequest): PolicyResult {
  const result = evaluatePolicy(cfg, req);
  if (result.decision === 'deny') throw new PolicyDenied(result);
  return result;
}
