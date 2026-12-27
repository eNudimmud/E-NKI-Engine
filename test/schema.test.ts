import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSchema, SchemaViolation } from '../core/mcp/schema.js';

test('schema : objet strict refuse propriété extra', () => {
  assert.throws(
    () => validateSchema({ type: 'object', properties: { a: { type: 'string' } }, additionalProperties: false }, { a: 'x', b: 1 }),
    SchemaViolation,
  );
});

test('schema : required manquant', () => {
  assert.throws(
    () => validateSchema({ type: 'object', properties: { a: { type: 'string' } }, required: ['a'] }, {}),
    SchemaViolation,
  );
});

test('schema : enum et pattern', () => {
  validateSchema({ type: 'string', enum: ['CH', 'EEA'] }, 'CH');
  assert.throws(() => validateSchema({ type: 'string', pattern: '^[A-Z]+$' }, 'ch'), SchemaViolation);
});
