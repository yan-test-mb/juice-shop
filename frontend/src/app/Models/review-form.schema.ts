/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { maxLength, pattern, required, schema } from '@angular/forms/signals'

export const MAX_REVIEW_LENGTH = 160

export interface ReviewFormModel {
  message: string
}

export const reviewFormSchema = schema<ReviewFormModel>((fields) => {
  required(fields.message)
  pattern(fields.message, /\S/)
  maxLength(fields.message, MAX_REVIEW_LENGTH)
})
