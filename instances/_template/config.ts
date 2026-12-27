/**
 * Configuration d'instance client — instance template.
 * C'est tout ce que le client possède. Format standard, jamais captif.
 * Préférer `cli/enki.ts onboard` plutôt que l'édition manuelle.
 */

import type { Scope } from '../../core/scope.js';

export const config = {
  client: 'client-template',
  tenantId: 'client-template',
  persona: {
    name: 'Agent',
    voice: 'neutral' as 'neutral' | 'warm' | 'formal',
    tagline: 'On ne se précipite pas, on cultive.',
    language: 'fr',
    decisionStyle: 'prudent',
  },
  sector: 'generic',
  skills: ['orders', 'vault', 'invoicing', 'reminders', 'pdf-extract', 'crm-sync', 'meeting-brief', 'content-operator', 'compliance-review', 'verification-gate', 'research-brief', 'onchain-watch', 'payments', 'deploy-monitor', 'ops-observability', 'code-review', 'decide', 'task-breakdown', 'onboarding'] as string[],
  autonomy: 'supervised',
  legalFramework: 'nLPD+RGPD',
  residency: {
    home: 'CH',
    allowedJurisdictions: ['CH', 'EEA', 'FR', 'DE', 'IT', 'AT'],
    authorizedTransfers: [] as string[],
    modelHosting: 'ch-hosted',
  },
  scope: {
    allowedActions: ['read', 'write', 'send'],
    allowedSources: ['email', 'api:shop', 'orders', 'ledger', 'vault', 'doc', 'api:crm', 'api:rpc', 'api:indexer', 'api:bank', 'api:ci'],
    outboundRequiresSignoff: true,
    statement: 'Périmètre défini et signé avec le client.',
  } as Scope,
  dataHandlers: {
    orders: 'file:./data/orders.jsonl',
  },
  connections: {
    mcpServers: [] as string[],
    tools: [] as string[],
  },
  operator: {
    defaultSigner: 'Responsable client',
    killSwitchContact: 'Responsable client',
  },
};

export default config;
