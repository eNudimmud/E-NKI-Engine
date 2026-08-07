/**
 * Configuration d'instance client — instance template.
 * C'est tout ce que le client possède. Format standard, jamais captif.
 * Pas de YAML : importable directement sous tsx, zéro dépendance.
 */

import type { Scope } from '../../core/scope.js';

export const config = {
  client: 'client-template',
  persona: {
    name: 'Atlas', // renommer par client, ex: "Atlas"
    voice: 'neutral' as 'neutral' | 'warm' | 'formal',
    tagline: "On ne se précipite pas, on cultive.", // remplaçable par la sienne
  },
  sector: 'fiduciaire', // fiduciaire | artisan | web3 | generic
  skills: ['orders', 'vault', 'invoicing', 'reminders', 'pdf-extract', 'crm-sync', 'meeting-brief', 'content-operator', 'compliance-review', 'verification-gate', 'research-brief', 'onchain-watch', 'payments', 'deploy-monitor', 'ops-observability', 'code-review', 'decide', 'task-breakdown'] as string[],
  scope: {
    allowedActions: ['read', 'send', 'write'],
    allowedSources: ['email', 'api:shop', 'orders', 'ledger', 'api:crm', 'doc', 'api:rpc', 'api:indexer', 'api:bank', 'api:ci'],
    outboundRequiresSignoff: true,
    statement: 'Périmètre défini et signé avec le client.',
  } as Scope,
  // Isolation données : le core ne sait pas où vivent les données client.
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
    'payments': 'file:./data/orders.jsonl',
    'deploy-monitor': 'file:./data/doc.pdf.jsonl',
    'ops-observability': 'file:./data/orders.jsonl',
    'code-review': 'file:./data/doc.pdf.jsonl',
    'decide': 'file:./data/doc.pdf.jsonl',
    'task-breakdown': 'file:./data/doc.pdf.jsonl',
  },
  operator: {
    defaultSigner: 'JD', // nommé, traçable
  },
};

export default config;
