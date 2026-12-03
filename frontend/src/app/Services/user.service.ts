/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { environment } from '../../environments/environment'
import { Injectable, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { catchError, map } from 'rxjs/operators'
import { Subject } from 'rxjs'

interface Passwords {
  current?: string
  new?: string
  repeat?: string
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient)

  public isLoggedIn = new Subject<any>()
  private readonly hostServer = environment.hostServer
  private readonly host = this.hostServer + '/api/Users'

  /**
   * @param params - Query parameters used to filter the records.
   * @returns An observable of matching user authentication details.
   */
  find (params?: any) {
    return this.http.get(this.hostServer + '/rest/user/authentication-details/', { params }).pipe(map((response: any) =>
      response.data), catchError((err) => { throw err }))
  }

  /**
   * @param id - Identifier of the selected user record.
   * @returns An observable of the requested user record.
   */
  get (id: number) {
    return this.http.get(`${this.host}/${id}`).pipe(map((response: any) => response.data), catchError((err) => { throw err }))
  }

  /**
   * @param params - Request fields for the user operation.
   * @returns An observable of the newly registered account.
   */
  save (params: any) {
    return this.http.post(this.host + '/', params).pipe(
      map((response: any) => response.data),
      catchError((err) => { throw err })
    )
  }

  /**
   * @param params - Account credentials to authenticate.
   * @returns An observable of the authentication result.
   */
  login (params: any) {
    this.isLoggedIn.next(true)
    return this.http.post(this.hostServer + '/rest/user/login', params).pipe(map((response: any) => response.authentication), catchError((err) => { throw err }))
  }

  /** @returns An observable of changes to the logged-in state. */
  getLoggedInState () {
    return this.isLoggedIn.asObservable()
  }

  /**
   * @param passwords - Passwords supplied to the change password operation.
   * @returns An observable of the password change result.
   */
  changePassword (passwords: Passwords) {
    return this.http.get(this.hostServer + '/rest/user/change-password?current=' + passwords.current + '&new=' +
    passwords.new + '&repeat=' + passwords.repeat).pipe(map((response: any) => response.user), catchError((err) => { throw err.error }))
  }

  /**
   * @param params - Request fields for the user operation.
   * @returns An observable of the password reset result.
   */
  resetPassword (params: any) {
    return this.http.post(this.hostServer + '/rest/user/reset-password', params).pipe(map((response: any) => response.user), catchError((err) => { throw err }))
  }

  /**
   * @param fields - Fields to process in order.
   * @returns An observable of the signed-in user’s requested account fields.
   */
  whoAmI (fields?: string[]) {
    const queryParam = fields && fields.length > 0 ? `?fields=${fields.join(',')}` : ''
    return this.http.get(this.hostServer + '/rest/user/whoami' + queryParam).pipe(map((response: any) => response.user), catchError((err) => { throw err }))
  }

  /**
   * @param accessToken - Access token supplied by the OAuth provider.
   * @returns An observable of the profile returned by the OAuth provider.
   */
  oauthLogin (accessToken: string) {
    return this.http.get('https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=' + accessToken)
  }

  /** @returns An observable of the response from recording the login IP address. */
  saveLastLoginIp () {
    return this.http.get(this.hostServer + '/rest/saveLoginIp').pipe(map((response: any) => response), catchError((err) => { throw err }))
  }

  /** @returns An observable of the current user’s Deluxe membership status. */
  deluxeStatus () {
    return this.http.get(this.hostServer + '/rest/deluxe-membership').pipe(map((response: any) => response.data), catchError((err) => { throw err }))
  }

  /**
   * @param paymentMode - Payment method category selected by the user.
   * @param paymentId - Identifier of the selected payment method.
   * @returns An observable of the membership upgrade result.
   */
  upgradeToDeluxe (paymentMode: string, paymentId: any) {
    return this.http.post(this.hostServer + '/rest/deluxe-membership', { paymentMode, paymentId }).pipe(map((response: any) => response.data), catchError((err) => { throw err }))
  }
}
