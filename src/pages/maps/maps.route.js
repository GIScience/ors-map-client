import Maps from '@/pages/maps/Maps'
import store from '@/store/store'
import RoutesResolver from '@/support/routes-resolver'
import constants from '@/resources/constants'
import appConfig from '@/config/app-config'

const placePath = RoutesResolver.place()
const directionsPath = RoutesResolver.directions()
const isochronesPath = RoutesResolver.isochronesPath()
const embedParameters = '/:embed?/:locale?'

// Build the optional placesNames Path
let optionalPlaceNamesPath = ''
for (let index = 2; index <= appConfig.maxPlaceInputs; index++) {
  optionalPlaceNamesPath += `/:placeName${index}?`
}

const mapRoutes = [
  {
    path: '/',
    name: 'Maps',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.directions)
    }
  },
  {
    path: `${placePath}:placeName/@:coordinates/data/:data${embedParameters}`,
    name: 'MapPlace',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.directions)
    }
  },
  {
    path: `${placePath}@:coordinates`,
    redirect: (to) => ({name: 'Maps', query: to.query})
  },
  {
    // The maximum number of places/points of a route is 15. so, we can have 15 places more the data parameter that
    // contains the coordinates for all the places in que query encoded in base64 format
    path: `${directionsPath}:placeName1${optionalPlaceNamesPath}/data/:data${embedParameters}`,
    name: 'MapDirections',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.directions)
    }
  },
  {
    path: `${isochronesPath}:placeName1${optionalPlaceNamesPath}/data/:data${embedParameters}`,
    name: 'MapIsochrones',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.isochrones)
    }
  },
  {
    path: `${isochronesPath}`,
    name: 'MapIsochronesHome',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.isochrones)
    }
  },
  {
    path: '/settings',
    name: 'MapSettings',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.directions)
      store.commit('openSettings', true)
    }
  },
  {
    path: '/about',
    name: 'MapAbout',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.directions)
      store.commit('openAbout', true)
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: '404',
    component: Maps,
    beforeEnter: () => {
      store.commit('mode', constants.modes.pageNotFound)
    }
  }
]

export default mapRoutes
