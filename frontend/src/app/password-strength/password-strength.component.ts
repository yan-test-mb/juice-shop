/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { NgClass } from '@angular/common'
import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core'
import { MatProgressBarModule } from '@angular/material/progress-bar'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-password-strength',
  imports: [MatProgressBarModule, NgClass],
  templateUrl: './password-strength.component.html',
  styleUrl: './password-strength.component.scss'
})

export class PasswordStrengthComponent implements OnChanges {
  @Input() password = ''
  passwordStrength = 0
  minLength = 8

  private readonly ranges = ['low', 'low-medium', 'medium', 'high-medium', 'high']

  /**
   * @param changes - Input changes provided by Angular.
   * @returns Nothing; updates derived state after Angular changes the inputs.
   */
  ngOnChanges (changes: SimpleChanges): void {
    if (changes.password) {
      this.passwordStrength = this.calculatePasswordStrength()
    }
  }

  private calculatePasswordStrength (): number {
    const checks = [
      this.containAtLeastMinChars,
      this.containAtLeastOneLowerCaseLetter,
      this.containAtLeastOneUpperCaseLetter,
      this.containAtLeastOneDigit,
      this.containAtLeastOneSpecialChar
    ]

    return checks.filter(x => x).length / checks.length * 100 // calculate percentage of checks passed
  }

  /** @returns The theme color for the current password-strength score. */
  get progressColor (): string {
    return this.ranges[Math.max(Math.floor(this.passwordStrength / (100 / this.ranges.length)) - 1, 0)] // map passwordStrength to value within ranges.length
  }

  /** @returns Whether the password contains at least min chars. */
  get containAtLeastMinChars (): boolean {
    return this.password.length >= 8
  }

  /** @returns Whether the password contains at least one lower case letter. */
  get containAtLeastOneLowerCaseLetter (): boolean {
    return /^(?=.*?[a-z])/.test(this.password)
  }

  /** @returns Whether the password contains at least one upper case letter. */
  get containAtLeastOneUpperCaseLetter (): boolean {
    return /^(?=.*?[A-Z])/.test(this.password)
  }

  /** @returns Whether the password contains at least one digit. */
  get containAtLeastOneDigit (): boolean {
    return /^(?=.*?[0-9])/.test(this.password)
  }

  /** @returns Whether the password contains at least one special char. */
  get containAtLeastOneSpecialChar (): boolean {
    return /^(?=.*?[" !"#$%&'()*+,-./:;<=>?@[\]^_`{|}~"])/.test(this.password)
  }
}
