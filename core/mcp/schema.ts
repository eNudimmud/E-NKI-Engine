/**
 * core/mcp/schema.ts — Validation stricte d'un sous-ensemble JSON Schema
 * (MCP 2026-07-28, racine type:object, additionalProperties: false).
 */

export interface JsonSchema {
  type?: string | string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  additionalProperties?: boolean;
  enum?: unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  items?: JsonSchema;
  pattern?: string;
  description?: string;
}

export class SchemaViolation extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SchemaViolation';
  }
}

function typeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

export function validateSchema(schema: JsonSchema, value: unknown, path = '$'): void {
  if (schema.enum && !schema.enum.includes(value)) {
    throw new SchemaViolation(`${path} : valeur hors enum.`);
  }
  if (schema.type) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actual = typeOf(value);
    const numericOk = allowed.includes('integer') && actual === 'number' && Number.isInteger(value);
    if (!allowed.includes(actual) && !numericOk) {
      throw new SchemaViolation(`${path} : type ${actual} inattendu (attendu ${allowed.join('|')}).`);
    }
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      throw new SchemaViolation(`${path} : trop court.`);
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      throw new SchemaViolation(`${path} : trop long.`);
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      throw new SchemaViolation(`${path} : motif non respecté.`);
    }
  }
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      throw new SchemaViolation(`${path} : inférieur au minimum.`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      throw new SchemaViolation(`${path} : supérieur au maximum.`);
    }
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((item, i) => validateSchema(schema.items!, item, `${path}[${i}]`));
  }
  if (schema.type === 'object' || schema.properties) {
    if (typeOf(value) !== 'object') {
      throw new SchemaViolation(`${path} : objet attendu.`);
    }
    const obj = value as Record<string, unknown>;
    for (const req of schema.required ?? []) {
      if (!(req in obj)) throw new SchemaViolation(`${path}.${req} : champ requis manquant.`);
    }
    const props = schema.properties ?? {};
    for (const [k, v] of Object.entries(obj)) {
      if (props[k]) {
        validateSchema(props[k], v, `${path}.${k}`);
      } else if (schema.additionalProperties === false) {
        throw new SchemaViolation(`${path}.${k} : propriété additionnelle refusée.`);
      }
    }
  }
}
