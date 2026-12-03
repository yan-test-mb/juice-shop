/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { z as zod } from 'zod'
import { CHALLENGE_KEYS, type ChallengeKey } from '../models/challenge'

// -- Application sub-schemas --

const ChatBotSchema = zod.object({
  name: zod.string(),
  avatar: zod.string(),
  model: zod.string(),
  llmApiUrl: zod.string(),
  llmMaxRetries: zod.number().optional(),
  sampleQuestions: zod.array(zod.string()).optional()
})

const SocialSchema = zod.object({
  twitterUrl: zod.string(),
  facebookUrl: zod.string(),
  slackUrl: zod.string(),
  redditUrl: zod.string(),
  pressKitUrl: zod.string(),
  nftUrl: zod.string().nullable(),
  questionnaireUrl: zod.string().nullable(),
  blueSkyUrl: zod.string().optional(),
  mastodonUrl: zod.string().optional()
})

const RecyclePageSchema = zod.object({
  topProductImage: zod.string(),
  bottomProductImage: zod.string()
})

const WelcomeBannerSchema = zod.object({
  showOnFirstStart: zod.boolean(),
  title: zod.string(),
  message: zod.string()
})

const CookieConsentSchema = zod.object({
  message: zod.string(),
  dismissText: zod.string(),
  linkText: zod.string(),
  linkUrl: zod.string()
})

const SecurityTxtSchema = zod.object({
  contact: zod.string(),
  encryption: zod.string(),
  acknowledgements: zod.string(),
  hiring: zod.string(),
  csaf: zod.string()
})

const PromotionSchema = zod.object({
  video: zod.string(),
  subtitles: zod.string()
})

const EasterEggPlanetSchema = zod.object({
  name: zod.string(),
  overlayMap: zod.string()
})

const GoogleOauthSchema = zod.object({
  clientId: zod.string(),
  authorizedRedirects: zod.array(zod.object({ uri: zod.string(), proxy: zod.string().optional() }))
})

// -- Section schemas --

export const ServerSchema = zod.object({
  port: zod.number(),
  basePath: zod.string(),
  baseUrl: zod.string()
})

export const ApplicationSchema = zod.object({
  domain: zod.string(),
  name: zod.string(),
  logo: zod.string(),
  favicon: zod.string(),
  theme: zod.enum(['deeppurple-amber', 'indigo-pink', 'pink-bluegrey', 'purple-green', 'blue-lightblue', 'bluegrey-lightgreen', 'deeporange-indigo', 'lime-green', 'neon-fire']),
  showVersionNumber: zod.boolean(),
  showGitHubLinks: zod.boolean(),
  localBackupEnabled: zod.boolean(),
  numberOfRandomFakeUsers: zod.number(),
  altcoinName: zod.string(),
  privacyContactEmail: zod.string(),
  customMetricsPrefix: zod.string(),
  chatBot: ChatBotSchema,
  social: SocialSchema,
  recyclePage: RecyclePageSchema,
  welcomeBanner: WelcomeBannerSchema,
  cookieConsent: CookieConsentSchema,
  securityTxt: SecurityTxtSchema,
  promotion: PromotionSchema,
  easterEggPlanet: EasterEggPlanetSchema,
  googleOauth: GoogleOauthSchema
})

export const ChallengesSchema = zod.object({
  showSolvedNotifications: zod.boolean(),
  showHints: zod.boolean(),
  showMitigations: zod.boolean(),
  codingChallengesEnabled: zod.enum(['never', 'solved', 'always']),
  restrictToTutorialsFirst: zod.boolean(),
  overwriteUrlForProductTamperingChallenge: zod.string(),
  overwriteUrlForCsrfChallenge: zod.string(),
  xssBonusPayload: zod.string(),
  safetyMode: zod.enum(['enabled', 'disabled', 'auto']).optional(),
  csafHashValue: zod.string(),
  metricsIgnoredUserAgents: zod.array(zod.string()).optional()
})

export const HackingInstructorSchema = zod.object({
  isEnabled: zod.boolean(),
  avatarImage: zod.string(),
  hintPlaybackSpeed: zod.enum(['faster', 'fast', 'normal', 'slow', 'slower'])
})

export const AlternateImageSchema = zod.union([
  zod.object({
    file: zod.string(),
    format: zod.string(),
    density: zod.string()
  }),
  zod.object({
    file: zod.string(),
    format: zod.string(),
    width: zod.string()
  })
], {
  error: '"file" and "format" are required, plus exactly one of "density" (e.g. "1x") or "width" (e.g. "450w")'
})

export const ProductSchema = zod.object({
  name: zod.string(),
  price: zod.number(),
  description: zod.string(),
  image: zod.string(),
  alternateImages: zod.array(AlternateImageSchema).optional(),
  deluxePrice: zod.number().optional(),
  limitPerUser: zod.number().optional(),
  reviews: zod.array(zod.object({ text: zod.string(), author: zod.string() })).optional(),
  urlForProductTamperingChallenge: zod.string().optional(),
  useForChristmasSpecialChallenge: zod.boolean().optional(),
  keywordsForPastebinDataLeakChallenge: zod.array(zod.string()).optional(),
  deletedDate: zod.string().optional(),
  quantity: zod.number().optional(),
  fileForRetrieveBlueprintChallenge: zod.string().optional(),
  exifForBlueprintChallenge: zod.array(zod.string()).optional()
})

export const MemorySchema = zod.object({
  image: zod.string(),
  caption: zod.string(),
  user: zod.string().optional(),
  geoStalkingMetaSecurityQuestion: zod.number().optional(),
  geoStalkingMetaSecurityAnswer: zod.string().optional(),
  geoStalkingVisualSecurityQuestion: zod.number().optional(),
  geoStalkingVisualSecurityAnswer: zod.string().optional()
})

// Challenge country mapping keyed by ChallengeKey.
export const ChallengeKeySchema = zod.enum(CHALLENGE_KEYS as unknown as [ChallengeKey, ...ChallengeKey[]])
const CountryEntrySchema = zod.object({ name: zod.string(), code: zod.string() })
export const CountryMappingSchema = zod.record(ChallengeKeySchema, CountryEntrySchema)

export const CtfSchema = zod.object({
  showFlagsInNotifications: zod.boolean(),
  showCountryDetailsInNotifications: zod.enum(['none', 'name', 'flag', 'both']),
  countryMapping: CountryMappingSchema.nullable().optional(),
  systemWideNotifications: zod.object({
    url: zod.string().nullable().optional(),
    pollFrequencySeconds: zod.number().nullable().optional()
  }).optional()
})

export const AppConfigSchema = zod.object({
  server: ServerSchema,
  application: ApplicationSchema,
  challenges: ChallengesSchema,
  hackingInstructor: HackingInstructorSchema,
  products: zod.array(ProductSchema),
  memories: zod.array(MemorySchema),
  ctf: CtfSchema
})

// Recursively drops null-valued object keys and null array elements.
// custom configs use null to signal that a value from the default.yml should be overwritten
const dropNulls = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.filter((entry) => entry != null).map(dropNulls)
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry != null)
        .map(([key, entry]) => [key, dropNulls(entry)])
    )
  }
  return value
}

// Deep-partial schema for validating possibly-incomplete individual YAML config files.
export const ValidationSchema = zod.preprocess(dropNulls, zod.object({
  server: ServerSchema.partial().optional(),
  application: ApplicationSchema.partial().extend({
    chatBot: ChatBotSchema.partial().optional(),
    social: SocialSchema.partial().optional(),
    recyclePage: RecyclePageSchema.partial().optional(),
    welcomeBanner: WelcomeBannerSchema.partial().optional(),
    cookieConsent: CookieConsentSchema.partial().optional(),
    securityTxt: SecurityTxtSchema.partial().optional(),
    promotion: PromotionSchema.partial().optional(),
    easterEggPlanet: EasterEggPlanetSchema.partial().optional(),
    googleOauth: GoogleOauthSchema.partial().optional()
  }).optional(),
  challenges: ChallengesSchema.partial().optional(),
  hackingInstructor: HackingInstructorSchema.partial().optional(),
  products: zod.array(ProductSchema.partial()).optional(),
  memories: zod.array(MemorySchema.partial()).optional(),
  ctf: CtfSchema.partial().optional()
}))

export type ServerConfig = zod.infer<typeof ServerSchema>
export type ApplicationConfig = zod.infer<typeof ApplicationSchema>
export type ChallengesConfig = zod.infer<typeof ChallengesSchema>
export type HackingInstructorConfig = zod.infer<typeof HackingInstructorSchema>
export type Product = zod.infer<typeof ProductSchema>
export type AlternateImage = zod.infer<typeof AlternateImageSchema>
export type Memory = zod.infer<typeof MemorySchema>
export type CtfConfig = zod.infer<typeof CtfSchema>
export type AppConfig = zod.infer<typeof AppConfigSchema>
