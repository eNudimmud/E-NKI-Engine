/**
 * Instance de démonstration publique — aucune donnée personnelle.
 * Préférer l'onboarding généré pour un client réel.
 */

import type { Scope } from '../../core/scope.js';

export const config = {
  client: 'client-acme',
  tenantId: 'client-acme',
  persona: {
    name: 'Atlas',
    voice: 'neutral' as 'neutral' | 'warm' | 'formal',
    tagline: 'On ne se précipite pas, on cultive.',
    language: 'fr',
    decisionStyle: 'prudent',
  },
  sector: 'fiduciaire',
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
    allowedActions: ['read', 'send', 'write'],
    allowedSources: ['email', 'api:shop', 'orders', 'ledger', 'api:crm', 'doc', 'api:rpc', 'api:indexer', 'api:bank', 'api:ci', 'vault'],
    outboundRequiresSignoff: true,
    statement: 'Périmètre défini et signé avec le client.',
  } as Scope,
  dataHandlers: {
    orders: 'file:./data/orders.jsonl',
    invoicing: 'file:./data/orders.jsonl',
    reminders: 'file:./data/orders.jsonl',
    'pdf-extract': 'file:./data/doc.pdf.jsonl',
    'crm-sync': 'file:./data/orders.jsonl',
    'meeting-brief': 'file:./data/doc.pdf.jsonl',
    'content-operator': 'file:./data/doc.pdf.jsonl',
    'compliance-review': 'file:./data/doc.pdf.jsonl',
    'research-brief': 'file:./data/doc.pdf.jsonl',
    payments: 'file:./data/orders.jsonl',
    'deploy-monitor': 'file:./data/doc.pdf.jsonl',
    'ops-observability': 'file:./data/orders.jsonl',
    'code-review': 'file:./data/doc.pdf.jsonl',
    decide: 'file:./data/doc.pdf.jsonl',
    'task-breakdown': 'file:./data/doc.pdf.jsonl',
  },
  operator: {
    defaultSigner: 'Responsable client',
    killSwitchContact: 'Responsable client',
  },
};

export default config;
