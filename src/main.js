// Leaflet must be loaded first: its plugins expect the global `L`
import 'leaflet'
// The Vuetify styles declare the order of the css layers, so they must come before any component css
import 'vuetify/styles'
import AppLoader from '@/app-loader'
import AppRootComponent from '@/App.vue'
import {EventBus} from '@/common/event-bus'


const main = {
  // Store the vue instance singleton
  vueInstance: null
}

let appLoader = new AppLoader()

appLoader.loadApp(AppRootComponent, '#app').then(async vueInstance => {
  main.vueInstance = vueInstance
  await main.vueInstance.appHooks.loadRegisteredHooks()
  EventBus.$emit('appLoaded')
  main.vueInstance.appHooks.run('appLoaded', main.vueInstance)
})


export default main
