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
  skills: ['orders', 'vault', 'invoicing', 'reminders', 'pdf-extract'] as string[],
  scope: {
    allowedActions: ['read', 'send', 'write'],
    allowedSources: ['email', 'api:shop', 'orders', 'ledger', 'api:crm', 'doc'],
    outboundRequiresSignoff: true,
    statement: 'Périmètre défini et signé avec le client.',
  } as Scope,
  // Isolation données : le core ne sait pas où vivent les données client.
  dataHandlers: {
    orders: 'file:./data/orders.jsonl',
    invoicing: 'file:./data/orders.jsonl',
    reminders: 'file:./data/orders.jsonl',
    'pdf-extract': 'file:./data/doc.pdf.jsonl',
  },
  operator: {
    defaultSigner: 'JD', // nommé, traçable
  },
};

export default config;
