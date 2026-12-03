/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { jwtDecode } from 'jwt-decode'

let config
const playbackDelays = {
  faster: 0.5,
  fast: 0.75,
  normal: 1.0,
  slow: 1.25,
  slower: 1.5
}

/**
 * @param challengeName - Name of the challenge.
 * @returns A promise for whether the named challenge is marked solved.
 */
export async function isChallengeSolved (challengeName: string): Promise<boolean> {
  try {
    const res = await fetch('/api/Challenges/')
    const json = await res.json()
    const challenges: { name: string, solved: boolean }[] = json.data || []
    return challenges.some(c => c.name === challengeName && c.solved)
  } catch {
    return false
  }
}

/**
 * @param timeInMs - Duration in milliseconds.
 * @returns A promise that resolves after the specified delay.
 */
export async function sleep (timeInMs: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, timeInMs)
  })
}

/**
 * @param inputSelector - CSS selector for the input to watch.
 * @param value - Control value to compare against.
 * @param options - Comparison settings, including whether to ignore case.
 * @returns An async step that completes when the input matches the expected value.
 */
export function waitForInputToHaveValue (inputSelector: string, value: string, options: any = { ignoreCase: true, replacement: [] }) {
  return async () => {
    const inputElement: HTMLInputElement = document.querySelector(
      inputSelector
    )

    if (options.replacement?.length === 2) {
      if (!config) {
        const res = await fetch('/rest/admin/application-configuration')
        const json = await res.json()
        config = json.config
      }
      const propertyChain = options.replacement[1].split('.')
      let replacementValue = config
      for (const property of propertyChain) {
        replacementValue = replacementValue[property]
      }
      value = value.replace(options.replacement[0], replacementValue)
    }

    while (true) {
      if (options.ignoreCase && inputElement.value.toLowerCase() === value.toLowerCase()) {
        break
      } else if (!options.ignoreCase && inputElement.value === value) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param inputSelector - CSS selector for the input to watch.
 * @param value - Control value to compare against.
 * @param options - Comparison settings, including whether to ignore case.
 * @returns An async step that completes when the input no longer matches the specified value.
 */
export function waitForInputToNotHaveValue (inputSelector: string, value: string, options = { ignoreCase: true }) {
  return async () => {
    const inputElement: HTMLInputElement = document.querySelector(
      inputSelector
    )

    while (true) {
      if (options.ignoreCase && inputElement.value.toLowerCase() !== value.toLowerCase()) {
        break
      } else if (!options.ignoreCase && inputElement.value !== value) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param inputSelector - CSS selector for the input to watch.
 * @param value - Control value to compare against.
 * @param options - Comparison settings, including whether to ignore case.
 * @returns An async step that completes when the input differs from the specified value and is nonempty.
 */
export function waitForInputToNotHaveValueAndNotBeEmpty (inputSelector: string, value: string, options = { ignoreCase: true }) {
  return async () => {
    const inputElement: HTMLInputElement = document.querySelector(
      inputSelector
    )

    while (true) {
      if (inputElement.value !== '') {
        if (options.ignoreCase && inputElement.value.toLowerCase() !== value.toLowerCase()) {
          break
        } else if (!options.ignoreCase && inputElement.value !== value) {
          break
        }
      }
      await sleep(100)
    }
  }
}

/**
 * @param inputSelector - CSS selector for the input to watch.
 * @returns An async step that completes when the input is nonempty.
 */
export function waitForInputToNotBeEmpty (inputSelector: string) {
  return async () => {
    const inputElement: HTMLInputElement = document.querySelector(
      inputSelector
    )

    while (true) {
      if (inputElement.value && inputElement.value !== '') {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param elementSelector - CSS selector for the element to watch.
 * @returns An async step that completes when the element is clicked.
 */
export function waitForElementToGetClicked (elementSelector: string) {
  return async () => {
    const element = document.querySelector(
      elementSelector
    )
    if (!element) {
      console.warn(`Could not find Element with selector "${elementSelector}"`)
    }

    await new Promise<void>((resolve) => {
      element.addEventListener('click', () => { resolve() })
    })
  }
}

/**
 * @param elementSelector - CSS selector for the element to watch.
 * @param value - Control value to compare against.
 * @returns An async step that completes when the element has the expected HTML.
 */
export function waitForElementsInnerHtmlToBe (elementSelector: string, value: string) {
  return async () => {
    while (true) {
      const element = document.querySelector(
        elementSelector
      )

      if (element && element.innerHTML === value) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param timeInMs - Duration in milliseconds.
 * @returns An async step that waits for the configured tutorial delay.
 */
export function waitInMs (timeInMs: number) {
  return async () => {
    if (!config) {
      const res = await fetch('/rest/admin/application-configuration')
      const json = await res.json()
      config = json.config
    }
    let delay = playbackDelays[config.hackingInstructor.hintPlaybackSpeed]
    delay ??= 1.0
    await sleep(timeInMs * delay)
  }
}

/**
 * @param route - Current route, including its parameters.
 * @returns An async step that completes when the router reaches the specified route.
 */
export function waitForAngularRouteToBeVisited (route: string) {
  return async () => {
    while (true) {
      if (window.location.hash.startsWith(`#/${route}`)) {
        break
      }
      await sleep(100)
    }
  }
}

/** @returns An async step that completes when an authentication token is stored. */
export function waitForLogIn () {
  return async () => {
    while (true) {
      if (localStorage.getItem('token') !== null) {
        break
      }
      await sleep(100)
    }
  }
}

/** @returns An async step that completes when an administrator signs in. */
export function waitForAdminLogIn () {
  return async () => {
    while (true) {
      let role = ''
      try {
        const token: string = localStorage.getItem('token')
        const decodedToken = jwtDecode(token)
        const payload = decodedToken as any
        role = payload.data.role
      } catch {
        console.log('Role from token could not be accessed.')
      }
      if (role === 'admin') {
        break
      }
      await sleep(100)
    }
  }
}

/** @returns An async step that completes when the authentication token is removed. */
export function waitForLogOut () {
  return async () => {
    while (true) {
      if (localStorage.getItem('token') === null) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * see https://stackoverflow.com/questions/7798748/find-out-whether-chrome-console-is-open/48287643#48287643
 * does detect when devtools are opened horizontally or vertically but not when undocked or open on page load
 * @returns An async step that waits for a change in the browser viewport consistent with opening developer tools.
 */
export function waitForDevTools () {
  const initialInnerHeight = window.innerHeight
  const initialInnerWidth = window.innerWidth
  return async () => {
    while (true) {
      if (window.innerHeight !== initialInnerHeight || window.innerWidth !== initialInnerWidth) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param selectSelector - CSS selector for the select control to watch.
 * @param value - Control value to compare against.
 * @returns An async step that completes when the selected value matches.
 */
export function waitForSelectToHaveValue (selectSelector: string, value: string) {
  return async () => {
    const selectElement: HTMLSelectElement = document.querySelector(
      selectSelector
    )

    while (true) {
      if (selectElement.options[selectElement.selectedIndex].value === value) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param selectSelector - CSS selector for the select control to watch.
 * @param value - Control value to compare against.
 * @returns An async step that completes when the selected value differs.
 */
export function waitForSelectToNotHaveValue (selectSelector: string, value: string) {
  return async () => {
    const selectElement: HTMLSelectElement = document.querySelector(
      selectSelector
    )

    while (true) {
      if (selectElement.options[selectElement.selectedIndex].value !== value) {
        break
      }
      await sleep(100)
    }
  }
}

/**
 * @param key - Key supplied to the wait for right uri query param pair operation.
 * @param value - Control value to compare against.
 * @returns An async step that completes when the URL contains the expected query parameter.
 */
export function waitForRightUriQueryParamPair (key: string, value: string) {
  return async () => {
    while (true) {
      const encodedValue: string = encodeURIComponent(value).replace(/%3A/g, ':')
      const encodedKey: string = encodeURIComponent(key).replace(/%3A/g, ':')
      const expectedHash = `#/track-result/new?${encodedKey}=${encodedValue}`

      if (window.location.hash === expectedHash) {
        break
      }
      await sleep(100)
    }
  }
}
