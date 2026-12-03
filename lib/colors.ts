/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { styleText } from 'node:util'

type Format = Parameters<typeof styleText>[0]

const style = (format: Format) => (text: unknown) => styleText(format, String(text))

export default {
  /**
   * @param text - Value to format.
   * @returns The value as bold terminal text.
   */
  bold: style('bold'),
  /**
   * @param text - Value to format.
   * @returns The value as italic terminal text.
   */
  italic: style('italic'),
  /**
   * @param text - Value to format.
   * @returns The value as red terminal text.
   */
  red: style('red'),
  /**
   * @param text - Value to format.
   * @returns The value as green terminal text.
   */
  green: style('green'),
  /**
   * @param text - Value to format.
   * @returns The value as yellow terminal text.
   */
  yellow: style('yellow'),
  /**
   * @param text - Value to format.
   * @returns The value as cyan terminal text.
   */
  cyan: style('cyan'),
  /**
   * @param text - Value to format.
   * @returns The value as gray terminal text.
   */
  grey: style('gray')
}
