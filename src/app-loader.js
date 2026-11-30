import OrsFilterUtil from '@/support/map-data-services/ors-filter-util'
import defaultMapSettings from '@/config/default-map-settings'
import settingsOptions from '@/config/settings-options.js'
import { createVueApp } from '@/common/prepared-vue.js'
import I18nBuilder from '@/i18n/i18n-builder'
import constants from '@/resources/constants'
import appConfig from '@/config/app-config'
import { appHooks } from '@/support/app-hooks'
import appEnv from '@/support/app-env'
import utils from '@/support/utils'
import store from '@/store/store'
import router from '@/router'
import lodash from 'lodash'

// The mounted root component instance (set by loadApp)
let mainAppInstance = null

class AppLoader {
  constructor() {
    this.debounceTimeoutId = null
    this.vueInstance = null
  }

  /**
   * Fetch required api data to run the app
   */
  async fetchApiInitialData() {
    // If the data was already acquired, don't run the request again
    if (store.getters.dataAcquired) {
      return store.getters.mapSettings.apiKey
    }

    const BITLYLOGIN = appEnv.bitlyLogin
    const BITLYAPIKEY = appEnv.bitlyApiKey
    if (BITLYLOGIN) {
      appConfig.bitlyLogin = BITLYLOGIN
    }
    if (BITLYAPIKEY) {
      appConfig.bitlyApiKey = BITLYAPIKEY
    }

    // For some reason not yet identified (maybe a vue router bug?)
    // the `beforeEnter` guard used to fire this action is being called
    // multiple times. so, we had to implement this `apiDataRequested` flag
    // so that we avoid running several requests before the promise is resolved
    if (!store.getters.apiDataRequested) {
      store.commit('apiDataRequested', true)

      const ORSKEY = appEnv.orsKey

      // By default, the app must use an ors API key stored in config.js
      if (appConfig.useUserKey) {
        if (appConfig.orsApiKey === 'put-here-an-ors-api-key' && ORSKEY && ORSKEY !== '') {
          appConfig.orsApiKey = ORSKEY
        }
        this.setInitialSettings(appConfig.orsApiKey, constants.endpoints)
      }
    }
  }

  /**
   * Find the fitting locale
   * @returns {String}
   * @param storedLocale
   */
  getFittingLocale(storedLocale) {
    const deviceLocale = window.navigator.language || window.navigator.userLanguage
    let locale = storedLocale || deviceLocale
    if (locale) {
      locale = locale.toLowerCase()
    }
    let isLocaleValid = lodash.find(settingsOptions.appLocales, (l) => l.value === locale)

    // If the exact locale of the device is not available, try at least to use the language
    if (!isLocaleValid) {
      let language = locale
      if (locale.length > 2 && locale.indexOf('-') > -1) {
        language = locale.split('-')[0]
      }
      isLocaleValid = lodash.find(settingsOptions.appLocales, (l) => l.value.split('-')[0] === language)
      if (isLocaleValid) {
        locale = isLocaleValid.value
      }
    }

    if (!isLocaleValid) {
      locale = appConfig.defaultLocale
    }
    return locale
  }

  /**
   * Save the API data
   * @param {*} apiKey
   * @param {*} endpoints
   */
  setInitialSettings(apiKey, endpoints) {
    defaultMapSettings.apiKey = apiKey
    defaultMapSettings.endpoints = endpoints

    const mapSettings = utils.clone(defaultMapSettings)
    const serializedMapSettings = localStorage.getItem('mapSettings')
    let locale = null

    // Restore settings stored in local storage, if available
    if (serializedMapSettings) {
      const storedMapSettings = JSON.parse(serializedMapSettings)
      for (const key in storedMapSettings) {
        if (key === 'locale') {
          locale = storedMapSettings.locale
        } else {
          if (typeof storedMapSettings[key] === 'object') {
            mapSettings[key] = Object.assign({}, storedMapSettings[key])
          } else {
            mapSettings[key] = storedMapSettings[key]
          }
        }
      }
      if (typeof mapSettings.apiKey !== 'string' || mapSettings.apiKey === '') {
        mapSettings.apiKey = defaultMapSettings.apiKey
      }
      // If the settings was saved in local storage
      // then this option must start as true
      mapSettings.saveToLocalStorage = true
    }

    const profile = OrsFilterUtil.getFilterRefByName(constants.profileFilterName)
    if (!profile.value) {
      OrsFilterUtil.setFilterValue(constants.profileFilterName, defaultMapSettings.defaultProfile)
    }

    this.saveSettings(mapSettings, locale)

    const appInstance = AppLoader.getInstance()
    if (appInstance) {
      // main app instance may not be available when app is still loading
      appInstance.appHooks.run('mapSettingsChanged', mapSettings)
    }

    store.commit('dataAcquired', true)
  }

  /**
   * Store the map settings locale and routing locale
   * @param {*} mapSettings
   * @param {*} locale
   */
  saveSettings(mapSettings, locale = null) {
    const fittingLocale = this.getFittingLocale(locale)
    mapSettings.locale = fittingLocale

    let validRoutingLocale = lodash.find(settingsOptions.routingInstructionsLocales, (l) => l.value === fittingLocale)
    if (validRoutingLocale) {
      settingsOptions.routingInstructionsLocale = locale
    } else {
      validRoutingLocale = lodash.find(settingsOptions.routingInstructionsLocales, (l) => l.value === fittingLocale.split('-')[0])
      if (validRoutingLocale) {
        mapSettings.routingInstructionsLocale = validRoutingLocale.value
      }
    }

    store.commit('mapSettings', mapSettings)
  }

  /**
   * check if the embed is in the url params and set the embed state
   */
  static async checkAndSetEmbedState() {
    const isEmbed = location.href.indexOf('/embed') > -1
    store.commit('embed', isEmbed)

    const parts = location.href.split('/embed/')
    const mapSettings = store.getters.mapSettings
    if (Object.keys(mapSettings).length > 0 && isEmbed && Array.isArray(parts) && parts.length > 1 && parts[1]) {
      let locale = parts[1]
      const appLoader = new AppLoader()
      locale = appLoader.getFittingLocale(locale)
      appLoader.saveSettings(mapSettings, locale)
    }
    return isEmbed
  }

  /**
   * Load and mount the main VueJS app
   * @param {Object} App root component
   * @param {String} elementSelector
   * @returns {Promise} resolves the main (root component) Vue instance
   */
  async loadApp(App, elementSelector) {
    if (this.vueInstance) {
      return this.vueInstance
    } else if (mainAppInstance) {
      this.vueInstance = mainAppInstance
      return mainAppInstance
    }

    await this.loadAppData()
    const i18n = I18nBuilder.getI18n()

    i18n.global.locale = store.getters.mapSettings.locale === 'en' ? 'en-us' : store.getters.mapSettings.locale

    const app = createVueApp(App, null, { i18n, router, store })
    this.vueInstance = app.mount(elementSelector)
    mainAppInstance = this.vueInstance

    store.commit('mainAppInstanceRef', this.vueInstance)
    return this.vueInstance
  }

  /**
   * Load app external data
   * @returns {Promise}
   */
  async loadAppData() {
    if (this.debounceTimeoutId) {
      clearTimeout(this.debounceTimeoutId)
    }

    return new Promise((resolve) => {
      this.debounceTimeoutId = setTimeout(async () => {
        await Promise.all([
          this.fetchApiInitialData(),
          AppLoader.checkAndSetEmbedState(),
          store.dispatch('fetchMainMenu')
        ])
        resolve()
      }, 500)
    })
  }

  /**
   * Get a pointer to the main app vue instance.
   * While the app is not mounted yet (or in component tests) a lightweight
   * object with the same commonly used members is returned
   * @returns {Object} instance with at least appHooks, $t and $store
   */
  static getInstance() {
    if (mainAppInstance) {
      return mainAppInstance
    }
    const i18n = I18nBuilder.getI18n()
    return {
      appHooks,
      $store: store,
      $i18n: i18n.global,
      $t: (...args) => i18n.global.t(...args),
      $tm: (...args) => i18n.global.tm(...args)
    }
  }
}

export default AppLoader
