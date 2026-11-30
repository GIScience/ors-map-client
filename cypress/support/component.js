// ***********************************************************
// This support/component.js is processed and loaded
// automatically before the component test files.
// https://on.cypress.io/configuration
// ***********************************************************

// Leaflet must be loaded first: its plugins expect the global `L`
import 'leaflet'
import './commands'

import { mount } from 'cypress/vue'
import { prepareApp } from '@/common/prepared-vue'

/**
 * Mount a component with the app wide setup (vuetify, global mixins, directives and components).
 * The i18n, store and router instances can be passed as options:
 * cy.mount(Component, {props, i18n, store, router, slots})
 */
Cypress.Commands.add('mount', (component, options = {}) => {
  const { i18n, store, router, ...mountOptions } = options
  mountOptions.global = mountOptions.global || {}
  mountOptions.global.plugins = mountOptions.global.plugins || []
  // Wrap the setup in a plugin, so it is applied to the test app
  mountOptions.global.plugins.push({
    install (app) {
      prepareApp(app, { i18n, store, router })
    }
  })
  return mount(component, mountOptions)
})
