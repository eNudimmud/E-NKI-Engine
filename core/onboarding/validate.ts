/**
 * core/onboarding/validate.ts — Contrôle post-génération d'une instance.
 */

import { existsSync, readFileSync } from 'node:fs';
import { assertAgentCard, type AgentCard } from '../a2a/agent-card.js';
import type { OnboardingAnswers } from './schema.js';

export class OnboardingValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OnboardingValidationError';
  }
}

export function validateGeneratedInstance(dir: string, answers: OnboardingAnswers): void {
  const required = ['config.ts', 'SOUL.md', 'persona.md', 'scope.md', '.well-known/agent-card.json'];
  for (const rel of required) {
    if (!existsSync(`${dir}/${rel}`)) {
      throw new OnboardingValidationError(`Fichier généré manquant : ${rel}`);
    }
  }
  const soul = readFileSync(`${dir}/SOUL.md`, 'utf8');
  if (!soul.includes(answers.persona.name)) {
    throw new OnboardingValidationError('SOUL.md ne porte pas le nom du persona client.');
  }
  if (!soul.includes(answers.tenantId)) {
    throw new OnboardingValidationError('SOUL.md ne porte pas le tenantId.');
  }
  const cfg = readFileSync(`${dir}/config.ts`, 'utf8');
  if (!cfg.includes(`tenantId: '${answers.tenantId}'`)) {
    throw new OnboardingValidationError('config.ts ne propage pas tenantId.');
  }
  if (!cfg.includes(answers.legalFramework)) {
    throw new OnboardingValidationError('config.ts ne porte pas le cadre légal.');
  }
  const card = JSON.parse(readFileSync(`${dir}/.well-known/agent-card.json`, 'utf8')) as AgentCard;
  assertAgentCard(card);
  if (card.supportedInterfaces[0]?.tenant !== answers.tenantId) {
    throw new OnboardingValidationError('Agent Card : tenant A2A manquant ou incorrect.');
  }
}
