import global from './global.js'
import loader from '@/support/loader'

/**
 * Fetch required api data to run the app
 */
const build = () => {
  // FR LANGUAGE

  let translationsObj = global

  const componentMessages = loader.load(import.meta.glob('@/pages/**/*.i18n.fr-fr.js', { eager: true }), true, '/src/pages/')
  addComponentKeys(componentMessages, translationsObj)

  const sharedPartsMessages = loader.load(import.meta.glob('@/fragments/**/*.i18n.fr-fr.js', { eager: true }), true, '/src/fragments/')
  addComponentKeys(sharedPartsMessages, translationsObj)

  const resourcesMessages = loader.load(import.meta.glob('@/resources/**/*.i18n.fr-fr.js', { eager: true }), true, '/src/resources/')
  addComponentKeys(resourcesMessages, translationsObj)

  const pluginsMessages = loader.load(import.meta.glob('@/plugins/**/*.i18n.fr-fr.js', { eager: true }), true, '/src/plugins/')
  addComponentKeys(pluginsMessages, translationsObj)

  return translationsObj
}

const addComponentKeys = (localeSharedPartsMessages, translationsObj) => {
  for (let messages in localeSharedPartsMessages) {
    let translations = localeSharedPartsMessages[messages]
    for (let key in translations) {
      // Skip loop if the property is from prototype
      if (!Object.prototype.hasOwnProperty.call(translations, key)) continue
      translationsObj[key] = translations[key]
    }
  }
}


const translationsBuilder = {
  build,
}

export default translationsBuilder
