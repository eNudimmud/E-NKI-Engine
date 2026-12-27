/**
 * core/onboarding/schema.ts — Schéma strict des réponses d'onboarding.
 */

import { validateSchema, type JsonSchema } from '../mcp/schema.js';
import { TENANT_ID_PATTERN } from '../tenant.js';

export const ONBOARDING_SCHEMA: JsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'tenantId', 'company', 'useCases', 'autonomy', 'residency',
    'legalFramework', 'persona', 'budget',
  ],
  properties: {
    tenantId: { type: 'string', pattern: TENANT_ID_PATTERN.source, minLength: 1, maxLength: 63 },
    company: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'sector', 'teamSize', 'country'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 120 },
        sector: { type: 'string', minLength: 1, maxLength: 80 },
        teamSize: { type: 'integer', minimum: 1, maximum: 100000 },
        country: { type: 'string', minLength: 2, maxLength: 8 },
      },
    },
    useCases: {
      type: 'array',
      items: { type: 'string', minLength: 1, maxLength: 64 },
    },
    autonomy: { type: 'string', enum: ['supervised', 'assisted', 'delegated'] },
    residency: {
      type: 'object',
      additionalProperties: false,
      required: ['home', 'modelHosting'],
      properties: {
        home: { type: 'string', enum: ['CH', 'EEA', 'LOCAL'] },
        modelHosting: { type: 'string', enum: ['local', 'ch-hosted', 'eea-hosted'] },
      },
    },
    legalFramework: { type: 'string', enum: ['nLPD', 'RGPD', 'nLPD+RGPD'] },
    connections: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mcpServers: { type: 'array', items: { type: 'string' } },
        tools: { type: 'array', items: { type: 'string' } },
      },
    },
    roles: {
      type: 'object',
    },
    persona: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'role', 'tone', 'language', 'limits', 'decisionStyle'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 60 },
        role: { type: 'string', minLength: 1, maxLength: 80 },
        tone: { type: 'string', enum: ['neutral', 'warm', 'formal'] },
        language: { type: 'string', enum: ['fr', 'de', 'it', 'en'] },
        limits: { type: 'string', minLength: 1, maxLength: 500 },
        decisionStyle: { type: 'string', enum: ['prudent', 'balanced', 'decisive'] },
      },
    },
    budget: {
      type: 'object',
      additionalProperties: false,
      required: ['maxTokensPerSession', 'maxToolCallsPerSession', 'rateLimitPerMinute'],
      properties: {
        maxTokensPerSession: { type: 'integer', minimum: 1000, maximum: 10_000_000 },
        maxToolCallsPerSession: { type: 'integer', minimum: 1, maximum: 10_000 },
        rateLimitPerMinute: { type: 'integer', minimum: 1, maximum: 600 },
      },
    },
    operator: {
      type: 'object',
      additionalProperties: false,
      properties: {
        defaultSigner: { type: 'string', minLength: 1, maxLength: 80 },
        killSwitchContact: { type: 'string', minLength: 1, maxLength: 120 },
      },
    },
  },
};

export interface OnboardingAnswers {
  tenantId: string;
  company: { name: string; sector: string; teamSize: number; country: string };
  useCases: string[];
  autonomy: 'supervised' | 'assisted' | 'delegated';
  residency: { home: 'CH' | 'EEA' | 'LOCAL'; modelHosting: 'local' | 'ch-hosted' | 'eea-hosted' };
  legalFramework: 'nLPD' | 'RGPD' | 'nLPD+RGPD';
  connections?: { mcpServers?: string[]; tools?: string[] };
  roles?: Record<string, string[]>;
  persona: {
    name: string;
    role: string;
    tone: 'neutral' | 'warm' | 'formal';
    language: 'fr' | 'de' | 'it' | 'en';
    limits: string;
    decisionStyle: 'prudent' | 'balanced' | 'decisive';
  };
  budget: {
    maxTokensPerSession: number;
    maxToolCallsPerSession: number;
    rateLimitPerMinute: number;
  };
  operator?: { defaultSigner?: string; killSwitchContact?: string };
}

export function validateOnboardingAnswers(input: unknown): OnboardingAnswers {
  validateSchema(ONBOARDING_SCHEMA, input);
  const answers = input as OnboardingAnswers;
  if (!answers.useCases.length) {
    throw new Error('Onboarding : au moins un cas d\'usage (skill) est requis.');
  }
  return answers;
}
