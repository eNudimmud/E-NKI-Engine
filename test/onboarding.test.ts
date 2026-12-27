/**
 * Tests d'onboarding : schéma, génération, validation, Agent Card, skills.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateOnboardingAnswers } from '../core/onboarding/schema.js';
import { generateInstance } from '../core/onboarding/generate.js';
import { formatInterview, INTERVIEW } from '../core/onboarding/interview.js';
import { discoverSkills, activateSkill } from '../core/skills-catalog.js';
import { buildAgentCard, assertAgentCard } from '../core/a2a/agent-card.js';
import { SchemaViolation } from '../core/mcp/schema.js';

const INST = join(process.cwd(), 'instances');
const SKILLS = join(process.cwd(), 'skills');
const TENANT = 'demo-onboard';

const validAnswers = {
  tenantId: TENANT,
  company: { name: 'Fiduciaire Léman', sector: 'fiduciaire', teamSize: 12, country: 'CH' },
  useCases: ['orders', 'invoicing', 'compliance-review'],
  autonomy: 'supervised',
  residency: { home: 'CH', modelHosting: 'ch-hosted' },
  legalFramework: 'nLPD+RGPD',
  connections: { mcpServers: ['mcp-local'], tools: ['orders'] },
  persona: {
    name: 'Léa',
    role: 'Assistante fiduciaire',
    tone: 'warm',
    language: 'fr',
    limits: 'Aucun envoi client sans validation de la fiduciaire.',
    decisionStyle: 'prudent',
  },
  budget: { maxTokensPerSession: 20000, maxToolCallsPerSession: 20, rateLimitPerMinute: 10 },
  operator: { defaultSigner: 'Camille Rochat', killSwitchContact: 'Camille Rochat' },
};

test('interview : le parcours couvre les 7 étapes produit', () => {
  assert.equal(INTERVIEW.length, 7);
  const text = formatInterview();
  assert.match(text, /résidence|Résidence|nLPD/i);
  assert.match(text, /persona/i);
  assert.match(text, /kill-switch/i);
});

test('schéma : réponses valides acceptées', () => {
  const a = validateOnboardingAnswers(validAnswers);
  assert.equal(a.tenantId, TENANT);
});

test('schéma : champ inconnu refusé', () => {
  assert.throws(() => validateOnboardingAnswers({ ...validAnswers, extra: true }), SchemaViolation);
});

test('schéma : tenantId invalide refusé', () => {
  assert.throws(() => validateOnboardingAnswers({ ...validAnswers, tenantId: 'NOPE!' }));
});

test('génération : instance complète, SOUL client, Agent Card', () => {
  rmSync(join(INST, TENANT), { recursive: true, force: true });
  const gen = generateInstance(INST, SKILLS, validAnswers);
  assert.equal(gen.tenantId, TENANT);
  for (const f of ['config.ts', 'SOUL.md', 'persona.md', 'scope.md', '.well-known/agent-card.json']) {
    assert.equal(existsSync(join(INST, TENANT, f)), true, f);
  }
  const soul = readFileSync(join(INST, TENANT, 'SOUL.md'), 'utf8');
  assert.match(soul, /Léa/);
  assert.match(soul, /demo-onboard/);
  assert.match(soul, /nLPD\+RGPD/);
  const card = JSON.parse(readFileSync(join(INST, TENANT, '.well-known/agent-card.json'), 'utf8'));
  assertAgentCard(card);
  assert.equal(card.supportedInterfaces[0].tenant, TENANT);
  const cfg = readFileSync(join(INST, TENANT, 'config.ts'), 'utf8');
  assert.match(cfg, /tenantId: 'demo-onboard'/);
  assert.match(cfg, /Camille Rochat/);
  rmSync(join(INST, TENANT), { recursive: true, force: true });
});

test('génération : skill inconnue refusée', () => {
  assert.throws(
    () => generateInstance(INST, SKILLS, { ...validAnswers, tenantId: 'x-unknown', useCases: ['not-a-skill'] }),
    /inconnue/,
  );
});

test('skills discovery : name + description seulement', () => {
  const catalog = discoverSkills(SKILLS);
  assert.ok(catalog.length >= 18);
  const orders = catalog.find((s) => s.name === 'orders');
  assert.ok(orders);
  assert.ok(orders!.description.length > 10);
  assert.equal('body' in orders!, false);
});

test('skills activation : SKILL.md < 500 lignes', () => {
  const activated = activateSkill(SKILLS, 'onboarding');
  assert.ok(activated.lines < 500);
  assert.match(activated.body, /Onboarding/);
});

test('Agent Card A2A v1 : champs requis', () => {
  const card = buildAgentCard({
    name: 'Léa',
    description: 'Agent de test',
    version: '0.2.0',
    endpoint: 'https://localhost/a2a/demo',
    tenantId: 'demo',
    skills: [{ name: 'orders', description: 'Commandes' }],
  });
  assertAgentCard(card);
  assert.equal(card.skills[0].id, 'orders');
});

test('SOUL.md moteur : accueil distinct des règles AGENTS.md', () => {
  const soul = readFileSync(join(process.cwd(), 'SOUL.md'), 'utf8');
  assert.match(soul, /Hôte E-NKI/);
  assert.match(soul, /francophon/i);
  assert.match(soul, /SOUL\.md/);
});
