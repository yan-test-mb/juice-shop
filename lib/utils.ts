/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import packageJson from '../package.json'
import fs from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import logger from './logger'
import config from 'config'
import { ProxyAgent } from 'proxy-agent'
import crypto from 'node:crypto'
import clarinet from 'clarinet'
import type { Challenge } from '@juice-shop/data/types'

import isHeroku from './is-heroku'
import isDocker from './is-docker'
import isWindows from './is-windows'
export { default as isDocker } from './is-docker'
export { default as isWindows } from './is-windows'

const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const proxyAgent = new ProxyAgent()

/**
 * @param data - Data to place in the response envelope.
 * @param status - Status to place in the response envelope.
 * @returns An object containing the result data and status.
 */
export const queryResultToJson = <T>(
  data: T,
  status: string = 'success'
): { data: T, status: string } => {
  return {
    status,
    data
  }
}

/**
 * @param url - String to check.
 * @returns Whether the value starts with the HTTP prefix recognized by this helper.
 */
export const isUrl = (url: string) => {
  return url.startsWith('http')
}

/**
 * @param str - Text to search.
 * @param element - Substring whose double quotes should be escaped before searching.
 * @returns Whether the text contains the element with its double quotes escaped.
 */
export const containsEscaped = function (str: string, element: string) {
  return str ? str.includes(element.replace(/"/g, '\\"')) : false
}

/**
 * @param str - Text to search.
 * @param element - Substring to look for in either form.
 * @returns Whether the text contains the element as given or with escaped double quotes.
 */
export const containsOrEscaped = function (str: string, element: string) {
  return (str ? str.includes(element) : false) || containsEscaped(str, element)
}

/**
 * @param str - String that may be surrounded by quotes.
 * @returns The input without matching outer quotes, or the original input.
 */
export const unquote = function (str: string) {
  if (str && str.startsWith('"') && str.endsWith('"')) {
    return str.substring(1, str.length - 1)
  } else {
    return str
  }
}

/**
 * @param str - String to shorten.
 * @param length - Length threshold that triggers truncation.
 * @returns A single-line string, shortened with an ellipsis when it exceeds the threshold.
 */
export const trunc = function (str: string, length: number) {
  str = str.replace(/(\r\n|\n|\r)/gm, '')
  return (str.length > length) ? str.substr(0, length - 1) + '...' : str
}

/**
 * @param module - Optional package name from the runtime dependencies.
 * @returns The named dependency's version range when supplied, or the application's version.
 */
export const version = (module?: string) => {
  if (module) {
    // @ts-expect-error FIXME Ignoring any type issue on purpose
    return packageJson.dependencies[module]
  } else {
    return packageJson.version
  }
}

let cachedCtfKey: string | undefined
const getCtfKey = () => {
  if (!cachedCtfKey) {
    if (process.env.CTF_KEY !== undefined && process.env.CTF_KEY !== '') {
      cachedCtfKey = process.env.CTF_KEY
    } else {
      const data = fs.readFileSync('ctf.key', 'utf8')
      cachedCtfKey = data
    }
  }
  return cachedCtfKey
}
/**
 * @param text - Text to sign with the configured competition key.
 * @returns The Capture the Flag value for the supplied text.
 */
export const ctfFlag = (text: string) => {
  return crypto.createHmac('sha1', getCtfKey()).update(text).digest('hex')
}

/**
 * @param date - Date to format.
 * @returns The date formatted as an abbreviated month and two-digit year.
 */
export const toMMMYY = (date: Date) => {
  const month = date.getMonth()
  const year = date.getFullYear()
  return months[month] + year.toString().substring(2, 4)
}

/**
 * @param date - Date to format.
 * @returns The ISO 8601 date in year-month-day form.
 */
export const toISO8601 = (date: Date) => {
  let day = '' + date.getDate()
  let month = '' + (date.getMonth() + 1)
  const year = date.getFullYear()

  if (month.length < 2) month = '0' + month
  if (day.length < 2) day = '0' + day

  return [year, month, day].join('-')
}

/**
 * @param url - URL to extract a filename from.
 * @returns The filename portion of the URL.
 */
export const extractFilename = (url: string) => {
  let file = decodeURIComponent(url.substring(url.lastIndexOf('/') + 1))
  if (file ? file.includes('?') : false) {
    file = file.substring(0, file.indexOf('?'))
  }
  return file
}

interface DownloadOptions {
  agent?: http.Agent
}

const download = async (url: string, options: DownloadOptions, redirectsLeft = 10): Promise<Buffer> => {
  return await new Promise((resolve, reject) => {
    const client = url.startsWith('https:') ? https : http
    client.get(url, { agent: options.agent }, (res) => {
      const status = res.statusCode ?? 0
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume()
        if (redirectsLeft > 0) {
          download(new URL(res.headers.location, url).toString(), options, redirectsLeft - 1).then(resolve, reject)
        } else {
          reject(new Error('Too many redirects'))
        }
      } else if (status < 200 || status >= 300) {
        res.resume()
        reject(new Error(`Response code ${status}`))
      } else {
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => chunks.push(chunk))
        res.on('end', () => resolve(Buffer.concat(chunks)))
        res.on('error', reject)
      }
    }).on('error', reject)
  })
}

/**
 * @param file - Path of the UTF-8 file to update.
 * @param regex - Pattern to match globally across lines.
 * @param replacement - Replacement text for each match.
 * @returns Nothing; writes the file only if the replacement changes its content.
 */
export const replaceInFile = (file: string, regex: string | RegExp, replacement: string) => {
  const content = fs.readFileSync(file, 'utf8')
  const replaced = content.replace(new RegExp(regex, 'gm'), replacement)
  if (replaced !== content) {
    fs.writeFileSync(file, replaced)
  }
}

/**
 * @param url - URL to download.
 * @param dest - Destination file path.
 * @param downloadData - Function that downloads the URL as a buffer.
 * @returns A promise for whether the data was downloaded and saved.
 */
export const downloadToFile = async (
  url: string,
  dest: string,
  downloadData: (url: string, options: DownloadOptions) => Promise<Buffer> = download
) => {
  try {
    const data = await downloadData(url, { agent: proxyAgent })
    fs.writeFileSync(dest, data)
    return true
  } catch (err) {
    logger.warn('Failed to download ' + url + ' (' + getErrorMessage(err) + ')')
    return false
  }
}

/**
 * @param request - Request-like object carrying the headers.
 * @returns The encoded token from the request, or undefined if none is available.
 */
export const jwtFrom = ({ headers }: { headers: any }) => {
  if (headers?.authorization) {
    const parts = headers.authorization.split(' ')
    if (parts.length === 2) {
      const scheme = parts[0]
      const token = parts[1]

      if (/^Bearer$/i.test(scheme)) {
        return token
      }
    }
  }
  return undefined
}

/**
 * @param length - Number of hexadecimal characters to generate.
 * @returns A hexadecimal string of the requested length.
 */
export const randomHexString = (length: number): string => {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length)
}

export interface ChallengeEnablementStatus {
  enabled: boolean
  disabledBecause: string | null
}

type SafetyModeSetting = 'enabled' | 'disabled' | 'auto'

type isEnvironmentFunction = () => boolean

/**
 * @param challenge - Challenge to evaluate.
 * @param safetyModeSetting - Configured safety-mode policy.
 * @param isEnvironmentFunctions - Predicates for detecting the runtime environment.
 * @returns The enabled state and applicable reason for the challenge.
 */
export function getChallengeEnablementStatus (challenge: Challenge,
  safetyModeSetting: SafetyModeSetting = config.get<SafetyModeSetting>('challenges.safetyMode'),
  isEnvironmentFunctions: {
    isDocker: isEnvironmentFunction
    isHeroku: isEnvironmentFunction
    isWindows: isEnvironmentFunction
  } = { isDocker, isHeroku, isWindows }): ChallengeEnablementStatus {
  if (!challenge?.disabledEnv) {
    return { enabled: true, disabledBecause: null }
  }

  if (safetyModeSetting === 'disabled') {
    return { enabled: true, disabledBecause: null }
  }

  if (challenge.disabledEnv?.includes('Docker') && isEnvironmentFunctions.isDocker()) {
    return { enabled: false, disabledBecause: 'Docker' }
  }
  if (challenge.disabledEnv?.includes('Heroku') && isEnvironmentFunctions.isHeroku()) {
    return { enabled: false, disabledBecause: 'Heroku' }
  }
  if (challenge.disabledEnv?.includes('Windows') && isEnvironmentFunctions.isWindows()) {
    return { enabled: false, disabledBecause: 'Windows' }
  }
  if (challenge.disabledEnv && safetyModeSetting === 'enabled') {
    return { enabled: false, disabledBecause: 'Safety Mode' }
  }

  return { enabled: true, disabledBecause: null }
}
/**
 * @param challenge - Challenge to evaluate.
 * @returns Whether the challenge is enabled under the active configuration.
 */
export function isChallengeEnabled (challenge: Challenge): boolean {
  const { enabled } = getChallengeEnablementStatus(challenge)
  return enabled
}

/**
 * @param jsonString - JSON text to parse.
 * @returns An ordered list of parsed property names and values, retaining repeated keys.
 */
export const parseJsonCustom = (jsonString: string) => {
  const parser = clarinet.parser()
  const result: any[] = []
  parser.onkey = parser.onopenobject = (k: any) => {
    result.push({ key: k, value: null })
  }
  parser.onvalue = (v: any) => {
    result[result.length - 1].value = v
  }
  parser.write(jsonString)
  parser.close()
  return result
}

/**
 * @param ipv6 - Address to simplify.
 * @returns An IPv4 form for mapped or loopback addresses, or the original address.
 */
export const toSimpleIpAddress = (ipv6: string) => {
  if (ipv6?.startsWith('::ffff:')) {
    return ipv6.substr(7)
  } else if (ipv6 === '::1') {
    return '127.0.0.1'
  } else {
    return ipv6
  }
}

/**
 * @param error - Thrown or rejected value to describe.
 * @returns The error message, or the string conversion of a non-error value.
 */
export const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message
  return String(error)
}

/**
 * @param text - Candidate file contents.
 * @returns Whether the text matches this application's Windows system-file check.
 */
export const matchesSystemIniFile = (text: string) => {
  const match = text.match(/; for 16-bit app support/gi)
  return match !== null && match.length >= 1
}

/**
 * @param text - Candidate file contents.
 * @returns Whether the text matches this application's Unix account-file check.
 */
export const matchesEtcPasswdFile = (text: string) => {
  const match = text.match(/(\w*:\w*:\d*:\d*:\w*:.*)|(Note that this file is consulted directly)/gi)
  return match !== null && match.length >= 1
}

/**
 * @param s1 - First string to compare.
 * @param s2 - Second string to compare.
 * @param n - Size of the character sequences to compare; defaults to two.
 * @returns The Sørensen–Dice similarity score based on shared character sequences.
 */
export function diceCoefficient (s1: string, s2: string, n = 2): number {
  if (s1 === s2) return 1
  if (s1.length < n || s2.length < n) return 0

  const nGrams1 = new Map<string, number>()
  for (let i = 0; i <= s1.length - n; i++) {
    const nGram = s1.substring(i, i + n)
    nGrams1.set(nGram, (nGrams1.get(nGram) ?? 0) + 1)
  }

  let intersectionSize = 0
  for (let i = 0; i <= s2.length - n; i++) {
    const nGram = s2.substring(i, i + n)
    const count = nGrams1.get(nGram) ?? 0
    if (count > 0) {
      nGrams1.set(nGram, count - 1)
      intersectionSize++
    }
  }

  return (2.0 * intersectionSize) / (s1.length + s2.length - 2 * (n - 1))
}

/**
 * Wrapper for asynchronous Express route handlers to ensure any rejected promises are caught and passed to the next() function.
 * TODO: Revisit the need for this wrapper once the project is migrated to Express 5 which supports async handlers natively.
 * @param fn - Express request handler to wrap.
 * @returns Express middleware that forwards rejected promises to the next error handler.
 */
export const asyncHandler = (fn: (req: any, res: any, next: any) => Promise<any> | any) => (req: any, res: any, next: any) => {
  void Promise.resolve(fn(req, res, next)).catch(next)
}
