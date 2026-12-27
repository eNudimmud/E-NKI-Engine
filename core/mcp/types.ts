/**
 * core/mcp/types.ts — Descripteurs d'outils MCP (spec 2026-07-28).
 */

import type { JsonSchema } from './schema.js';

export interface McpToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  openWorldHint?: boolean;
}

export interface McpTool {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema & { type: 'object' };
  outputSchema?: JsonSchema;
  annotations?: McpToolAnnotations;
}

export interface PinnedManifest {
  tool: string;
  sha256: string;
  pinnedAt: string;
}
