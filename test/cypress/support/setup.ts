/* Copyright (c) 2026 Cass */

beforeEach(() => {
  cy.setCookie('cookieconsent_status', 'dismiss')
  cy.setCookie('welcomebanner_status', 'dismiss')
  cy.setCookie('language', 'en')
})
