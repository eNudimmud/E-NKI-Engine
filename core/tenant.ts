/**
 * core/tenant.ts — Isolation multi-tenant.
 *
 * Chaque exécution porte un `tenantId` (l'instance client). Sessions,
 * mémoire, registre d'outils et handoffs A2A sont scopés par ce tenant.
 * Un identifiant hors motif, ou un croisement de tenants, est refusé.
 */

export const TENANT_ID_PATTERN = /^[a-z0-9_][a-z0-9_-]{0,62}$/;

export class TenantIsolationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TenantIsolationError';
  }
}

export interface TenantContext {
  tenantId: string;
  role: string;
  sessionId: string;
  actor: string;
}

export function assertTenantId(tenantId: string): void {
  if (!TENANT_ID_PATTERN.test(tenantId)) {
    throw new TenantIsolationError(
      `tenantId invalide : "${tenantId}". Attendu : slug [a-z0-9_-], 1–63 caractères.`,
    );
  }
}

export function assertSameTenant(expected: string, actual: string, surface: string): void {
  assertTenantId(expected);
  assertTenantId(actual);
  if (expected !== actual) {
    throw new TenantIsolationError(
      `Isolation tenant violée sur ${surface} : attendu "${expected}", reçu "${actual}".`,
    );
  }
}

export function tenantScopedPath(instancesRoot: string, tenantId: string, ...parts: string[]): string {
  assertTenantId(tenantId);
  return [instancesRoot, tenantId, ...parts].join('/');
}
