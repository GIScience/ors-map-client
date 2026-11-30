import resolver from '@/support/routes-resolver'
import appConfig from '@/config/app-config'
import loader from '@/support/loader'
import AppLoader from '@/app-loader'
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'

const history = appConfig.urlMode === 'history'
  ? createWebHistory(resolver.homeUrl())
  : createWebHashHistory(resolver.homeUrl())

const router = createRouter({
  history,
  // We use the feature-by-folder strategy, so
  // each component declares its routes and
  // these routes are loaded below, with the loader helper
  routes: []
})

router.beforeEach(async () => {
  await AppLoader.checkAndSetEmbedState()
})



// load and get all routes from components with name following the pattern *.route.js
const pageRoutes = loader.load(import.meta.glob('@/pages/**/*.route.js', { eager: true }), false, '/src/pages/')

// load and get all routes from plugins with name following the pattern *.route.js
const pluginRoutes = loader.load(import.meta.glob('@/plugins/**/*.route.js', { eager: true }), false, '/src/plugins/')

let routeFiles = pageRoutes.concat(pluginRoutes)

routeFiles.forEach(routeFile => {
  if (Array.isArray(routeFile)) {
    routeFile.forEach(route => {
      router.addRoute(route)
    })
  } else {
    router.addRoute(routeFile)
  }
})

export default router
