/**
 * core/onboarding/interview.ts — Parcours guidé (questions structurées).
 * Le persona d'accueil (SOUL.md) s'appuie sur cette liste.
 */

export interface InterviewQuestion {
  id: string;
  prompt: string;
  hint: string;
}

export const INTERVIEW: InterviewQuestion[] = [
  {
    id: 'company',
    prompt: 'Présentez votre entreprise : nom, secteur, taille d\'équipe, pays.',
    hint: 'Exemple : Fiduciaire Léman, fiduciaire, 12 personnes, CH.',
  },
  {
    id: 'useCases',
    prompt: 'Quels cas d\'usage voulez-vous confier à l\'agent en premier ?',
    hint: 'Commandes, facturation, relances, CRM, conformité, mémoire interne…',
  },
  {
    id: 'autonomy',
    prompt: 'Quel niveau d\'autonomie souhaitez-vous, et quelles validations humaines restent obligatoires ?',
    hint: 'supervised = tout sortant validé ; assisted = lectures libres ; delegated = plafond plus large, HITL toujours fail-closed sur le financier et les décisions individuelles.',
  },
  {
    id: 'residency',
    prompt: 'Où doivent résider vos données et le modèle : Suisse, EEE, ou local souverain ?',
    hint: 'nLPD pour la Suisse, RGPD pour la francophonie UE. Aucun transfert hors liste sans votre accord écrit.',
  },
  {
    id: 'connections',
    prompt: 'Quels outils métier et serveurs MCP faut-il brancher, et avec quels droits par rôle ?',
    hint: 'Moindre privilège : un rôle reader ne fait que lire.',
  },
  {
    id: 'persona',
    prompt: 'Quel persona pour VOTRE agent : nom, rôle, ton, langue, limites, style de décision ?',
    hint: 'Ce persona génère le SOUL.md de votre instance, distinct de l\'accueil E-NKI.',
  },
  {
    id: 'budget',
    prompt: 'Quels plafonds de budget, de tokens et de fréquence d\'appels par session ?',
    hint: 'Un dépassement bloque l\'appel. Le kill-switch coupe tout, immédiatement.',
  },
];

export function formatInterview(): string {
  return INTERVIEW.map((q, i) => `${i + 1}. ${q.prompt}\n   ${q.hint}`).join('\n\n');
}
