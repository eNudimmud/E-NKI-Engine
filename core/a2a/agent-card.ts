/**
 * core/a2a/agent-card.ts — Agent Card A2A v1.0.0.
 *
 * Découverte : `/.well-known/agent-card.json` (URI canonique v1).
 * Un alias `agent.json` est documenté pour les clients encore en v0.2.
 */

import type { SkillCatalogEntry } from '../skills-catalog.js';

export interface AgentInterface {
  url: string;
  protocolBinding: 'JSONRPC' | 'GRPC' | 'HTTP+JSON';
  protocolVersion: string;
  tenant?: string;
}

export interface AgentSkillCard {
  id: string;
  name: string;
  description: string;
  tags: string[];
}

export interface AgentCard {
  name: string;
  description: string;
  supportedInterfaces: AgentInterface[];
  version: string;
  capabilities: {
    streaming: boolean;
    pushNotifications: boolean;
    extendedAgentCard: boolean;
  };
  defaultInputModes: string[];
  defaultOutputModes: string[];
  skills: AgentSkillCard[];
  provider?: { url: string; organization: string };
}

export function buildAgentCard(input: {
  name: string;
  description: string;
  version: string;
  endpoint: string;
  tenantId?: string;
  skills: SkillCatalogEntry[];
}): AgentCard {
  return {
    name: input.name,
    description: input.description,
    supportedInterfaces: [
      {
        url: input.endpoint,
        protocolBinding: 'JSONRPC',
        protocolVersion: '1.0',
        ...(input.tenantId ? { tenant: input.tenantId } : {}),
      },
    ],
    version: input.version,
    capabilities: {
      streaming: false,
      pushNotifications: false,
      extendedAgentCard: false,
    },
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['text/plain', 'application/json'],
    skills: input.skills.map((s) => ({
      id: s.name,
      name: s.name,
      description: s.description,
      tags: ['enki', 'pme', s.name],
    })),
    provider: {
      url: 'https://github.com/eNudimmud/E-NKI-Engine',
      organization: 'E-NKI Engine',
    },
  };
}

export function assertAgentCard(card: AgentCard): void {
  const required: (keyof AgentCard)[] = [
    'name', 'description', 'supportedInterfaces', 'version',
    'capabilities', 'defaultInputModes', 'defaultOutputModes', 'skills',
  ];
  for (const key of required) {
    if (card[key] === undefined || card[key] === null) {
      throw new Error(`Agent Card incomplète : champ "${key}" requis (A2A v1.0.0).`);
    }
  }
  if (!card.supportedInterfaces.length) {
    throw new Error('Agent Card : supportedInterfaces doit contenir au moins une interface.');
  }
}
