/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { yaml } from '@codemirror/lang-yaml'

/**
 * @param lang - Source language identifier.
 * @returns The CodeMirror extension for the requested language.
 */
export function getLanguageExtension (lang: string): Extension {
  switch (lang) {
    case 'typescript': return javascript({ typescript: true })
    case 'javascript': return javascript()
    case 'solidity': return javascript()
    case 'json': return json()
    case 'yaml': return yaml()
    default: return javascript()
  }
}

/** @returns The CodeMirror extensions that disable editing. */
export function readOnlyExtensions (): Extension[] {
  return [
    EditorView.editable.of(false),
    EditorState.readOnly.of(true)
  ]
}

/**
 * @param code - Source text to inspect.
 * @returns The likely source language based on the snippet text.
 */
export function detectLanguage (code: string): string {
  if (code.includes('import ') || code.includes('export ') || code.includes(': ')) return 'typescript'
  if (code.trimStart().startsWith('{')) return 'json'
  if (code.includes(': ') && !code.includes(';')) return 'yaml'
  return 'javascript'
}
