import wrapperTag from '@/fragments/wrapper/wrapper-tag'
import clickOutside from '@/directives/click-outside'
import smartTooltip from '@/directives/smart-tooltip'
import globalMixins from '@/common/global-mixins'
import AppVMenu from '@/fragments/v-menu/VMenu'
import topBorder from '@/directives/top-border'
import HMenu from '@/fragments/h-menu/HMenu'
import title from '@/directives/title'
import focus from '@/directives/focus'
import box from '@/fragments/box/Box'
import bg from '@/directives/bg'
import vuetify from '@/common/vuetify'
import { appHooks } from '@/support/app-hooks'
import { createApp } from 'vue'

/**
 * Register the app wide plugins, mixins, directives and components on a Vue app.
 * It is used by the main app and also by apps created at runtime
 * (e.g. the print templates or the html markers), so that they behave the same
 * @param {App} app - Vue app created with createApp
 * @param {Object} options - {i18n, store, router} plugins to be used, if defined
 * @returns {App}
 */
const prepareApp = (app, options = {}) => {
  app.use(vuetify)
  if (options.i18n) {
    app.use(options.i18n)
  }
  if (options.store) {
    app.use(options.store)
  }
  if (options.router) {
    app.use(options.router)
  }

  // The app hooks are shared by all components and also used by
  // plugins and the custom hooks defined in src/config/hooks.js
  app.config.globalProperties.appHooks = appHooks

  // Add global mixins to vue instance
  app.mixin(globalMixins)

  // add global custom directives
  app.directive('top-border', topBorder)
  app.directive('bg', bg)
  app.directive('title', title)
  app.directive('click-outside', clickOutside)
  app.directive('focus', focus)
  app.directive('smart-tooltip', smartTooltip)

  // add global custom components
  app.component('box', box)
  app.component('app-h-menu', HMenu)
  app.component('app-v-menu', AppVMenu)
  app.component('wrapper-tag', wrapperTag)

  return app
}

/**
 * Create a Vue app with all the app wide plugins, mixins, directives and components
 * @param {Object} rootComponent
 * @param {Object} rootProps
 * @param {Object} options - {i18n, store, router}
 * @returns {App}
 */
const createVueApp = (rootComponent, rootProps = null, options = {}) => {
  const app = createApp(rootComponent, rootProps)
  return prepareApp(app, options)
}

export { prepareApp, createVueApp }
export default createVueApp
