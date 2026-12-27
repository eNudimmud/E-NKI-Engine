/**
 * skills/onboarding/run.ts — Génère un brouillon de configuration validé
 * dans le dossier de l'instance courante (fichier interne, pas un sortant).
 */

import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';
import { validateOnboardingAnswers } from '../../core/onboarding/schema.js';
import { renderClientSoul } from '../../core/onboarding/generate.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['ledger'],
  outboundRequiresSignoff: false,
  statement: 'Onboarding guidé : génération et validation de l\'instance client.',
};

export const skill: SkillModule = {
  name: 'onboarding',
  scope: SCOPE,
  propose(_params): Proposal {
    return {
      action: 'write',
      source: 'ledger',
      label: 'Onboarding client',
      detail: 'Valider les réponses et préparer le SOUL.md + la configuration de l\'instance.',
    };
  },
  execute(params, caps): Observation {
    const answers = validateOnboardingAnswers(params.answers ?? params);
    const soul = renderClientSoul(answers);
    caps.write('.onboarding/SOUL.md', soul);
    caps.write('.onboarding/answers.json', JSON.stringify(answers, null, 2));
    return {
      label: 'Onboarding préparé',
      detail: `Réponses validées pour ${answers.company.name} (tenant ${answers.tenantId}). SOUL client écrit.`,
    };
  },
};

export default skill;
