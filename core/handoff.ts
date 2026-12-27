/**
 * core/handoff.ts — Délégation inter-agents scopée par tenant (A2A).
 */

import { assertSameTenant, assertTenantId } from './tenant.js';

export interface Handoff {
  tenantId: string;
  fromAgent: string;
  toAgent: string;
  task: string;
  at: string;
}

export function createHandoff(input: {
  tenantId: string;
  callerTenantId: string;
  fromAgent: string;
  toAgent: string;
  task: string;
}): Handoff {
  assertTenantId(input.tenantId);
  assertSameTenant(input.tenantId, input.callerTenantId, 'a2a.handoff');
  if (!input.toAgent.trim()) throw new Error('Handoff : agent destinataire requis.');
  return {
    tenantId: input.tenantId,
    fromAgent: input.fromAgent,
    toAgent: input.toAgent,
    task: input.task,
    at: new Date().toISOString(),
  };
}
