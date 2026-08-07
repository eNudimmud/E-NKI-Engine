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
  skills: ['orders'] as string[],
  scope: {
    allowedActions: ['read', 'send'],
    allowedSources: ['email', 'api:shop'],
    outboundRequiresSignoff: true,
    statement: 'Périmètre défini et signé avec le client.',
  } as Scope,
  // Isolation données : le core ne sait pas où vivent les données client.
  dataHandlers: {
    orders: 'file:./data/orders.jsonl',
  },
  operator: {
    defaultSigner: 'JD', // nommé, traçable
  },
};

export default config;
