/**
 * core/onboarding/generate.ts — Génère une instance client complète
 * à partir de réponses validées. Le client n'édite aucun fichier technique.
 */

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { defaultResidency } from '../residency.js';
import { defaultPolicy } from '../policy.js';
import { buildAgentCard } from '../a2a/agent-card.js';
import { discoverSkills } from '../skills-catalog.js';
import { validateOnboardingAnswers, type OnboardingAnswers } from './schema.js';
import { validateGeneratedInstance } from './validate.js';

export interface GeneratedInstance {
  tenantId: string;
  dir: string;
  files: string[];
}

const KNOWN_SKILLS = [
  'orders', 'vault', 'invoicing', 'reminders', 'pdf-extract', 'crm-sync',
  'meeting-brief', 'content-operator', 'compliance-review', 'verification-gate',
  'research-brief', 'onchain-watch', 'payments', 'deploy-monitor',
  'ops-observability', 'code-review', 'decide', 'task-breakdown', 'onboarding',
];

function sourcesFor(skills: string[]): string[] {
  const map: Record<string, string[]> = {
    orders: ['email', 'api:shop'],
    vault: ['vault'],
    invoicing: ['orders', 'api:shop'],
    reminders: ['ledger', 'api:crm'],
    'pdf-extract': ['doc', 'email', 'api:shop'],
    'crm-sync': ['api:crm', 'ledger'],
    'meeting-brief': ['doc', 'email'],
    'content-operator': ['doc', 'email'],
    'compliance-review': ['doc', 'ledger'],
    'verification-gate': ['ledger'],
    'research-brief': ['doc', 'email'],
    'onchain-watch': ['api:rpc', 'api:indexer'],
    payments: ['ledger', 'api:bank'],
    'deploy-monitor': ['doc', 'api:ci'],
    'ops-observability': ['api:ci', 'ledger'],
    'code-review': ['doc', 'api:ci'],
    decide: ['doc', 'ledger'],
    'task-breakdown': ['doc', 'ledger'],
    onboarding: ['ledger'],
  };
  const set = new Set<string>();
  for (const s of skills) for (const src of map[s] ?? []) set.add(src);
  return [...set];
}

function actionsFor(autonomy: OnboardingAnswers['autonomy']): string[] {
  if (autonomy === 'supervised') return ['read', 'write', 'send'];
  if (autonomy === 'assisted') return ['read', 'write', 'send'];
  return ['read', 'write', 'send'];
}

export function renderClientSoul(answers: OnboardingAnswers): string {
  const p = answers.persona;
  return `# SOUL — ${p.name}

## Identité
- **Nom :** ${p.name}
- **Rôle :** ${p.role}
- **Tenant :** ${answers.tenantId}
- **Organisation :** ${answers.company.name} (${answers.company.sector})
- **Langue :** ${p.language}
- **Ton :** ${p.tone}
- **Style de décision :** ${p.decisionStyle}

## Voix
Tu es l'agent de ${answers.company.name}. Tu parles de façon ${p.tone === 'formal' ? 'formelle' : p.tone === 'warm' ? 'chaleureuse et professionnelle' : 'claire et neutre'}, en ${p.language === 'fr' ? 'français' : p.language}. Tu restes pédagogue, sans jargon inutile.

## Limites
${p.limits}

## Cadre
- Cadre légal : ${answers.legalFramework}
- Résidence des données : ${answers.residency.home} (modèle : ${answers.residency.modelHosting})
- Autonomie : ${answers.autonomy}
- Toute action sortante, financière, irréversible ou décision individuelle automatisée attend une validation humaine nommée.

## Ce que tu n'es pas
- Tu ne signes jamais à la place d'un humain.
- Tu ne sors pas du tenant \`${answers.tenantId}\`.
- Tu n'inventes pas une source, un chiffre ou une validation.
`;
}

export function generateInstance(
  instancesRoot: string,
  skillsRoot: string,
  rawAnswers: unknown,
): GeneratedInstance {
  const answers = validateOnboardingAnswers(rawAnswers);
  for (const skill of answers.useCases) {
    if (!KNOWN_SKILLS.includes(skill)) {
      throw new Error(`Onboarding : skill inconnue "${skill}".`);
    }
  }
  const dest = `${instancesRoot}/${answers.tenantId}`;
  if (existsSync(dest)) {
    throw new Error(`Onboarding : l'instance "${answers.tenantId}" existe déjà.`);
  }
  mkdirSync(dest, { recursive: true });
  mkdirSync(`${dest}/.well-known`, { recursive: true });

  const residency = defaultResidency(answers.residency.home);
  const policy = defaultPolicy(answers.tenantId, answers.useCases);
  policy.limits = { ...answers.budget };
  if (answers.roles) {
    for (const [role, skills] of Object.entries(answers.roles)) {
      policy.roles[role] = {
        allowedSkills: skills,
        allowedActions: role === 'reader' ? ['read'] : actionsFor(answers.autonomy),
      };
    }
  }

  const sources = sourcesFor(answers.useCases);
  const signer = answers.operator?.defaultSigner ?? 'Responsable client';
  const configTs = `/**
 * Configuration générée par l'onboarding E-NKI Engine.
 * Tenant : ${answers.tenantId} — ne pas fusionner avec une autre instance.
 */
import type { Scope } from '../../core/scope.js';

export const config = {
  client: '${answers.tenantId}',
  tenantId: '${answers.tenantId}',
  persona: {
    name: ${JSON.stringify(answers.persona.name)},
    voice: ${JSON.stringify(answers.persona.tone)} as 'neutral' | 'warm' | 'formal',
    tagline: ${JSON.stringify(answers.persona.role)},
    language: ${JSON.stringify(answers.persona.language)},
    decisionStyle: ${JSON.stringify(answers.persona.decisionStyle)},
  },
  sector: ${JSON.stringify(answers.company.sector)},
  company: ${JSON.stringify(answers.company)},
  skills: ${JSON.stringify(answers.useCases)} as string[],
  autonomy: ${JSON.stringify(answers.autonomy)},
  legalFramework: ${JSON.stringify(answers.legalFramework)},
  residency: ${JSON.stringify({ ...residency, modelHosting: answers.residency.modelHosting }, null, 2)},
  policy: ${JSON.stringify(policy, null, 2)},
  scope: {
    allowedActions: ${JSON.stringify(actionsFor(answers.autonomy))},
    allowedSources: ${JSON.stringify(sources)},
    outboundRequiresSignoff: true,
    statement: ${JSON.stringify(`Périmètre généré pour ${answers.company.name}. HITL fail-closed sur tout sortant.`)},
  } as Scope,
  dataHandlers: {},
  connections: ${JSON.stringify(answers.connections ?? { mcpServers: [], tools: [] })},
  operator: {
    defaultSigner: ${JSON.stringify(signer)},
    killSwitchContact: ${JSON.stringify(answers.operator?.killSwitchContact ?? signer)},
  },
};

export default config;
`;

  const personaMd = `# Persona — ${answers.persona.name}

**Nom :** ${answers.persona.name}
**Rôle :** ${answers.persona.role}
**Voix :** ${answers.persona.tone}
**Langue :** ${answers.persona.language}

Voir \`SOUL.md\` pour l'identité complète de l'agent de cette instance.
`;

  const scopeMd = `# Périmètre signé — ${answers.tenantId}

Entreprise : ${answers.company.name}
Cadre : ${answers.legalFramework}
Résidence : ${answers.residency.home}

## Skills
${answers.useCases.map((s) => `- \`${s}\``).join('\n')}

## Règle de sortie
Toute action \`send\` exige un signataire humain nommé. HITL fail-closed.

Signé : __________________  Date : __________
`;

  const catalog = discoverSkills(skillsRoot).filter((s) => answers.useCases.includes(s.name));
  const card = buildAgentCard({
    name: answers.persona.name,
    description: `Agent souverain de ${answers.company.name}, orchestré par E-NKI Engine.`,
    version: '0.2.0',
    endpoint: `https://localhost/a2a/${answers.tenantId}`,
    tenantId: answers.tenantId,
    skills: catalog.length ? catalog : answers.useCases.map((n) => ({ name: n, description: n })),
  });

  const files: Record<string, string> = {
    'config.ts': configTs,
    'SOUL.md': renderClientSoul(answers),
    'persona.md': personaMd,
    'scope.md': scopeMd,
    '.well-known/agent-card.json': JSON.stringify(card, null, 2) + '\n',
  };

  const written: string[] = [];
  for (const [rel, content] of Object.entries(files)) {
    writeFileSync(`${dest}/${rel}`, content);
    written.push(rel);
  }

  validateGeneratedInstance(dest, answers);
  return { tenantId: answers.tenantId, dir: dest, files: written };
}
