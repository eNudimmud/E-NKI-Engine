/**
 * core/mcp/registry.ts — Registre d'outils MCP scopé par tenant.
 *
 * - Allowlist par tenant
 * - Validation stricte des arguments
 * - Pinning SHA-256 du manifeste (anti tool-poisoning / rug-pull)
 */

import { createHash } from 'node:crypto';
import { assertSameTenant, assertTenantId } from '../tenant.js';
import { validateSchema, type JsonSchema } from './schema.js';
import type { McpTool, PinnedManifest } from './types.js';

export class ToolPoisoningError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ToolPoisoningError';
  }
}

export class ToolNotAllowed extends Error {
  constructor(tenantId: string, tool: string) {
    super(`Outil "${tool}" hors allowlist du tenant "${tenantId}".`);
    this.name = 'ToolNotAllowed';
  }
}

export function hashManifest(manifest: unknown): string {
  return createHash('sha256').update(canonicalJson(manifest)).digest('hex');
}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

interface TenantRegistry {
  tools: Map<string, McpTool>;
  pins: Map<string, PinnedManifest>;
  allowlist: Set<string>;
}

const registries = new Map<string, TenantRegistry>();

function getOrCreate(tenantId: string): TenantRegistry {
  assertTenantId(tenantId);
  let reg = registries.get(tenantId);
  if (!reg) {
    reg = { tools: new Map(), pins: new Map(), allowlist: new Set() };
    registries.set(tenantId, reg);
  }
  return reg;
}

export function resetRegistries(): void {
  registries.clear();
}

export function registerTool(tenantId: string, tool: McpTool, manifest: unknown): PinnedManifest {
  const reg = getOrCreate(tenantId);
  if (tool.inputSchema.type !== 'object') {
    throw new ToolPoisoningError(`Outil ${tool.name} : inputSchema.type doit être "object".`);
  }
  const pin: PinnedManifest = {
    tool: tool.name,
    sha256: hashManifest(manifest),
    pinnedAt: new Date().toISOString(),
  };
  reg.tools.set(tool.name, tool);
  reg.pins.set(tool.name, pin);
  reg.allowlist.add(tool.name);
  return pin;
}

export function setAllowlist(tenantId: string, tools: string[]): void {
  const reg = getOrCreate(tenantId);
  reg.allowlist = new Set(tools);
}

export function listTools(tenantId: string): McpTool[] {
  const reg = registries.get(tenantId);
  if (!reg) return [];
  return [...reg.tools.values()].filter((t) => reg.allowlist.has(t.name));
}

export function verifyPin(tenantId: string, tool: string, manifest: unknown): void {
  assertTenantId(tenantId);
  const reg = registries.get(tenantId);
  const pin = reg?.pins.get(tool);
  if (!pin) throw new ToolPoisoningError(`Aucun pin pour l'outil "${tool}" (tenant ${tenantId}).`);
  const actual = hashManifest(manifest);
  if (actual !== pin.sha256) {
    throw new ToolPoisoningError(
      `Manifeste de "${tool}" altéré (rug-pull / tool poisoning) : pin ${pin.sha256.slice(0, 12)}… ≠ ${actual.slice(0, 12)}…`,
    );
  }
}

export function invokeTool(
  tenantId: string,
  toolName: string,
  args: unknown,
  manifest: unknown,
  callerTenantId: string,
): { tool: McpTool; args: Record<string, unknown> } {
  assertSameTenant(tenantId, callerTenantId, 'mcp.invoke');
  const reg = registries.get(tenantId);
  if (!reg || !reg.allowlist.has(toolName)) throw new ToolNotAllowed(tenantId, toolName);
  verifyPin(tenantId, toolName, manifest);
  const tool = reg.tools.get(toolName);
  if (!tool) throw new ToolNotAllowed(tenantId, toolName);
  const schema: JsonSchema = { ...tool.inputSchema, additionalProperties: false };
  validateSchema(schema, args);
  return { tool, args: args as Record<string, unknown> };
}
