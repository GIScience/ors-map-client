import { createStore } from 'vuex'
import appUI from './modules/app-ui'
import mapState from './modules/map-state'
import appState from './modules/app-state'
import loader from '@/support/loader'

const storeBuilder = {
  state: {
    value: 0
  },
  getters: {
  },
  mutations: {

  },
  modules: {
    appUI,
    mapState,
    appState
  }
}

// load and get all routes from *.route.js default export using custom loader
const storeModules = loader.load(import.meta.glob('@/pages/**/*.store.js', { eager: true }), true, '/src/pages/')
const fragmentModules = loader.load(import.meta.glob('@/fragments/**/*.store.js', { eager: true }), true, '/src/fragments/')
const pluginsModules = loader.load(import.meta.glob('@/plugins/**/*.store.js', { eager: true }), true, '/src/plugins/')
const mergedModules = { ...storeModules, ...fragmentModules, ...pluginsModules }

for (let key in mergedModules) {
  storeBuilder.modules[key] = mergedModules[key]
}

const store = createStore(storeBuilder)

export default store
