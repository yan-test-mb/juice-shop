/*
 * Copyright (c) 2014-2021 Bjoern Kimminich.
 * SPDX-License-Identifier: MIT
 */

import { type ChallengeKey } from '@juice-shop/models/challenge'
import logger from './logger'
import colors from './colors'
const solves: Record<string, { 'find it': boolean, 'fix it': boolean, attempts: { 'find it': number, 'fix it': number } }> = {}

type Phase = 'find it' | 'fix it'

/**
 * @param challengeKey - Stable key of the coding challenge.
 * @param verdict - Whether the submitted answer was correct.
 * @returns Nothing; records the Find It attempt.
 */
export const storeFindItVerdict = (challengeKey: ChallengeKey, verdict: boolean) => {
  storeVerdict(challengeKey, 'find it', verdict)
}

/**
 * @param challengeKey - Stable key of the coding challenge.
 * @param verdict - Whether the submitted answer was correct.
 * @returns Nothing; records the Fix It attempt.
 */
export const storeFixItVerdict = (challengeKey: ChallengeKey, verdict: boolean) => {
  storeVerdict(challengeKey, 'fix it', verdict)
}

/**
 * @param challengeKey - Stable key of the coding challenge.
 * @returns The recorded Find It accuracy for the challenge.
 */
export const calculateFindItAccuracy = (challengeKey: ChallengeKey) => {
  return calculateAccuracy(challengeKey, 'find it')
}

/**
 * @param challengeKey - Stable key of the coding challenge.
 * @returns The recorded Fix It accuracy for the challenge.
 */
export const calculateFixItAccuracy = (challengeKey: ChallengeKey) => {
  return calculateAccuracy(challengeKey, 'fix it')
}

/** @returns The overall accuracy across recorded Find It attempts. */
export const totalFindItAccuracy = () => {
  return totalAccuracy('find it')
}

/** @returns The overall accuracy across recorded Fix It attempts. */
export const totalFixItAccuracy = () => {
  return totalAccuracy('fix it')
}

/**
 * @param challengeKey - Stable key of the coding challenge.
 * @returns The number of recorded Find It attempts, or zero if none exist.
 */
export const getFindItAttempts = (challengeKey: ChallengeKey) => {
  return solves[challengeKey] ? solves[challengeKey].attempts['find it'] : 0
}

/** @returns Nothing; clears the recorded coding-challenge attempts. */
export const reset = () => {
  Object.keys(solves).forEach(key => delete solves[key])
}

function totalAccuracy (phase: Phase) {
  let sumAccuracy = 0
  let totalSolved = 0
  Object.entries(solves).forEach(([key, value]) => {
    if (value[phase]) {
      sumAccuracy += 1 / value.attempts[phase]
      totalSolved++
    }
  })
  return sumAccuracy / totalSolved
}

function calculateAccuracy (challengeKey: ChallengeKey, phase: Phase) {
  let accuracy = 0
  if (solves[challengeKey][phase]) {
    accuracy = 1 / solves[challengeKey].attempts[phase]
  }
  logger.info(`Accuracy for '${phase === 'fix it' ? 'Fix It' : 'Find It'}' phase of coding challenge ${colors.cyan(challengeKey)}: ${accuracy > 0.5 ? colors.green(accuracy.toString()) : (accuracy > 0.25 ? colors.yellow(accuracy.toString()) : colors.red(accuracy.toString()))}`)
  return accuracy
}

function storeVerdict (challengeKey: ChallengeKey, phase: Phase, verdict: boolean) {
  if (!solves[challengeKey]) {
    solves[challengeKey] = { 'find it': false, 'fix it': false, attempts: { 'find it': 0, 'fix it': 0 } }
  }
  if (!solves[challengeKey][phase]) {
    solves[challengeKey][phase] = verdict
    solves[challengeKey].attempts[phase]++
  }
}
