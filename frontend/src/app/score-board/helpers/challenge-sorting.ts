import { type EnrichedChallenge } from '../types/EnrichedChallenge'

import sortBy from 'lodash-es/sortBy'

/**
 * @param challenges - Challenge records to evaluate.
 * @returns The challenges ordered according to the selected sort option.
 */
export function sortChallenges (
  challenges: EnrichedChallenge[]
): EnrichedChallenge[] {
  return sortBy(challenges, ['difficulty', 'tutorialOrder', 'name'])
}
