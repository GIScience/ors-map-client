import RouteMenuButton from '@/fragments/route-menu-button/RouteMenuButton'
import OrsFilterUtil from '@/support/map-data-services/ors-filter-util'
import Settings from '@/fragments/forms/settings/Settings.vue'
import Altitude from '@/fragments/charts/altitude/Altitude'
import MapView from '@/fragments/map-view/MapView.vue'
import PolygonUtils from '@/support/polygon-utils'
import AppMode from '@/support/app-modes/app-mode'
import MapViewData from '@/models/map-view-data'
import resolver from '@/support/routes-resolver'
import About from '@/fragments/about/About.vue'
import appConfig from '@/config/app-config'
import constants from '@/resources/constants'
import Place from '@/models/place'
import lodash from 'lodash'
import {EventBus} from '@/common/event-bus'

export default {
  data: () => ({
    mapViewGuid: null,
    myLocation: false,
    isAltitudeModalOpen: false,
    isSettingsOpen: false,
    isAboutOpen: false,
    defaultZoom: appConfig.initialZoomLevel,
    mapViewData: new MapViewData(),
    viewHeight: null,
    touchmoveDebounceTimeoutId: null,
    firstLoad: true,
    localAvoidPolygons: [],
    previousMapViewDataTimeStamp: null
  }),
  components: {
    MapView,
    RouteMenuButton,
    Altitude,
    About,
    Settings
  },
  computed: {
    showMapViewClickPopups () {
      let show = ((!this.$store.getters.isSidebarVisible || this.$mdAndUpResolution) || (this.$mdAndUpResolution && this.$store.getters.leftSideBarPinned))
      return show
    },
    /**
     * Determines if the map controls
     * must be shown based on the current
     * view resolution and the shrink value
     * @returns {Boolean} show
     */
    showMapControls () {
      let show = true
      if ((this.$store.getters.isSidebarVisible && this.$lowResolution) || this.$store.getters.embed) {
        show = false
      }
      return show
    },

    /**
     * Returns a reference to the custom map controls container
     */
    customMapControlsContainerRef () {
      return this.$refs.customMapControlsContainer
    },

    /**
     * Return the local avoid polygons
     * @returns {Array}
     */
    avoidPolygons () {
      return this.localAvoidPolygons
    },
    /**
     * Determines if the route menu button (shown instead of the collapsed sidebar) is visible
     * based on the embed mode value, the mapReady state and the sidebar visibility state
     * @returns {Boolean} isVisible
     */
    routeMenuButtonIsVisible () {
      let isVisible = !this.$store.getters.embed && this.$store.getters.mapReady && !this.$store.getters.isSidebarVisible
      return isVisible
    },
    /**
     * Get the current routing profile icon, if available
     * @returns {Object}
     */
    currentProfileIcon () {
      if (this.mapViewData.options.profile) {
        let profile = this.mapViewData.options.profile
        const filterRef = OrsFilterUtil.getFilterRefByName(constants.profileFilterName)
        if (filterRef.mapping[profile]) {
          return filterRef.mapping[profile].icon
        } else {
          for (let key in filterRef.mapping) {
            let hasNestedProfiles = filterRef.mapping[key].nestedProfiles && filterRef.mapping[key].nestedProfiles.includes(profile)
            let hasVehicleType = filterRef.mapping[key].vehicleTypes && filterRef.mapping[key].vehicleTypes.includes(profile)
            if (hasNestedProfiles || hasVehicleType) {
              return filterRef.mapping[key].icon
            }
          }
        }
      }
    },
    /**
     * Returns the zoom level tha must be used based on
     * the app route options and the default zoom level
     * @returns {Number} zoom
     */
    zoom () {
      return this.$store.getters.appRouteData.options.zoom || this.defaultZoom
    },
    /**
     * Determines if the bounds of the map
     * must be fitted based on differ of the last mapViewDta timestamp
     * and if it is the firs load
     * @returns {Boolean} fit
     *
     */
    fitMapBounds () {
      if (this.mapViewData.timestamp
        && this.previousMapViewDataTimeStamp !== this.mapViewData.timestamp
        && this.$store.getters.mapSettings.alwaysFitBounds) {
        return true
      } else if (this.firstLoad && (this.$route.name !== 'MapLocation' || !this.$store.getters.appRouteData.options.zoom)) {
        return true
      }
      return false
    },
    /**
     * Returns the map center based on the app route data
     * of this is available. If it is not available, returns null
     * @returns {Latlng|null}
     */
    mapViewCenter () {
      let center = null
      if (this.$store.getters.appRouteData.options.center) {
        center = this.$store.getters.appRouteData.options.center
      } else { // set the map center based on the only place available (if it is the case)
        const filledPlaces = lodash.filter(this.$store.getters.appRouteData.places, (p) => { if (!p.isEmpty()) { return p } })
        if (filledPlaces.length === 1) {
          center = {lat: filledPlaces[0].lat, lng: filledPlaces[0].lng}
        }
      }
      return center
    },
    /**
     * Returns a boolean determining if the drawing tool
     * is available based on the app mode
     * @returns {Boolean}
     */
    supportsDrawingTool () {
      const modeWithDrawingTools = [constants.modes.directions]
      // If the app is in one of the modes that supports drawing tool
      return modeWithDrawingTools.includes(this.$store.getters.mode)
    }
  },
  beforeRouteUpdate (to) {
    // Although the mode is defined in the beforeEnter route event
    // when te browser back button is pressed, and we are changing
    // between two directions routes, then the beforeEnter is not triggered
    if (to.fullPath.startsWith(resolver.directions())) {
      this.$store.commit('mode', constants.modes.directions)
    }
  },
  watch: {
    $route: function () {
      this.hideMessages()
      this.loadRoute()
      this.setModalState()
      this.loadAvoidPolygonsFromAppRoute()
    }
  },
  methods: {
    mapReady (mapObject) {
      if (mapObject) {
        this.$store.commit('mapReady', true)
        this.$root.appHooks.run('mapReady', {context: this.$refs.mapView, map: mapObject})
      } else {
        this.$store.commit('mapReady', false)
      }
    },
    /**
     * Stores the new zoom value
     * @param {Object} data { zoom: Object, map: Object, context: Object}
     */
    zoomChanged (data) {
      this.$root.appHooks.run('zoomChanged', data)
      this.storeZoomValue(data.zoom)

      if (this.$route.name === 'MapLocation') {
        const appMode = new AppMode(constants.modes.place)
        let places = this.getCurrentMapPlaces()
        const route = appMode.getRoute(places, {zoom: data.zoom})
        route.query = {
          ...this.$route.query
        }
        if (route.params && Object.keys(route.params).length > 0) { // params contains data and placeName? props
          this.$router.push(route)
        }
      }
    },
    /**
     * Get current map place center
     * @returns {Array} okf Places
     */
    getCurrentMapPlaces () {
      let places = this.$store.getters.appRouteData.places || []
      if (places.length === 0) {
        let centerPlace = new Place(this.$store.getters.mapCenter.lng, this.$store.getters.mapCenter.lat, 'null')
        places.push(centerPlace)
      }
      return places
    },
    /**
     * Keep the url in sync with the map position when there is no place
     * @param {Object} data
     */
    mapCenterMoved (data) {
      if (this.$store.getters.appRouteData.places.length === 0) {
        const appMode = new AppMode(this.$store.getters.mode)
        let places = this.getCurrentMapPlaces()
        const route = appMode.getRoute(places, {zoom: data.zoom})
        route.query = {
          ...this.$route.query
        }
        if (route.params && Object.keys(route.params).length > 0) { // params contains data and placeName? props
          this.$router.push(route)
        }
      }
    },
    /**
     * Save the new map center in mapSettings when it changes
     * and emit a mapCenterChanged event via EventBus
     * @param {*} latLng
     * @emits mapCenterChanged [via EventBus]
     */
    mapCenterChanged (latLng) {
      let context = this
      let mapSettings = this.$store.getters.mapSettings
      mapSettings.mapCenter = latLng
      this.$store.dispatch('saveSettings', mapSettings).then(() => {
        context.$root.appHooks.run('mapCenterChanged', mapSettings.mapCenter)
        EventBus.$emit('mapCenterChanged', mapSettings.mapCenter)
      })
    },
    /**
     * Set the view height using the inner height
     */
    setViewHeight () {
      this.viewHeight = window.innerHeight
    },
    /**
     * Refresh the view size using a debounce-timeout
     * it respond to touch event, so we just want
     * to apply the new size when the event ends
     */
    refreshViewSizeAfterTouchMode () {
      clearTimeout(this.touchmoveDebounceTimeoutId)
      const context = this

      // Make sure that the changes in the input are debounced
      this.touchmoveDebounceTimeoutId = setTimeout(function () {
        context.setViewHeight()
      }, 100)
    },
    /**
     * Remove place
     * @param {*} data
     */
    removePlace (data) {
      EventBus.$emit('removePlace', data)
    },
    /**
     * Set the map view data object and emit an event to redraw the map
     * @param {MapViewData} mapViewData
     */
    setMapDataAndUpdateMapView (mapViewData) {
      // If the previous state of mapViewData
      // already had places, then it is changing
      // from to a new set of data and is not
      // first load anymore
      if (this.mapViewData.hasPlaces() || this.mapViewData.hasPois()) {
        this.firstLoad = false
      }

      this.previousMapViewDataTimeStamp = this.mapViewData.timestamp

      // The mapViewData is watched by the map
      // component and its content re-rendered
      // when it changes. So, by changing it here
      // the map component is refreshed
      this.mapViewData = mapViewData
    },

    /**
     * Store the zoom level
     * @param {Number} zoom
     */
    storeZoomValue (zoom = null) {
      const appRouteData = this.$store.getters.appRouteData
      appRouteData.options = appRouteData.options || {}
      zoom = zoom || appRouteData.options.zoom || this.defaultZoom
      appRouteData.options.zoom = zoom
      this.$store.commit('appRouteData', appRouteData)
    },
    /**
     * Load route, store zoom value and mode and store appRouteData
     * @emits clearMap
     * @emits appRouteDataChanged
     */
    loadRoute () {
      EventBus.$emit('clearMap')
      // After clearing the map, wait a bit to load the new route

      let appRouteData = false

      if (this.$store.getters.mode !== constants.modes.pageNotFound) {
        appRouteData = AppMode.decodePath(this.$route)
        if (appRouteData === false) { // if there is no app route data, load default state
          this.$router.push({
            name: 'Maps', query: {
              ...this.$route.query
            }
          })
        } else {
          // TODO: When the zoom changes, the map moves a bit!
          this.$store.commit('appRouteData', appRouteData)
          if (this.$route.name !== 'MapLocation') {
            this.storeZoomValue()
            EventBus.$emit('appRouteDataChanged', appRouteData)
          }
        }
      }
    },

    /**
     * Store the current map view guid
     * in a local property. so in case
     * there are more than one map (future)
     * we can check which map must be accessed
     * @param {*} mapViewGuid
     */
    orsMapCreated (mapViewGuid) {
      this.mapViewGuid = mapViewGuid
    },
    /**
     * When a marker has been dragged
     * emits the markerDragged event (via EventBus)
     * @param {Object} marker
     * @emits markerDragged via EventBus
     */
    markerDragged (marker) {
      EventBus.$emit('markerDragged', marker)
    },

    /**
     * When a directions from point is hit,
     * emit a directionsFromPoint event via EventBus.
     * The map-view component does not emit events via
     * EventBus, only local events to its container (this component)
     * @param {Object} data
     * @emits directionsFromPoint via EventBus
     */
    directionsFromPoint (data) {
      EventBus.$emit('directionsFromPoint', data)
    },
    /**
     * Trigger directions based on the data passed
     * that includes a Place by clearing the map
     * and by emitting the directionsToPoint event (via EventBus)
     * The map-view component does not emit events via
     * EventBus, only local events to its container (this component)
     * @param {Object} data {place: Place}
     */
    directionsToPoint (data) {
      EventBus.$emit('clearMap')
      setTimeout(() => {
        this.mapViewData.places = [data.place]
        EventBus.$emit('directionsToPoint', data)
      }, 100)
    },

    /**
     * Check if the data contains the pick place index
     * and emits the setInputPlace via EventBus
     * @param {*} data
     * @emits setInputPlace
     */
    setInputPlace (data) {
      if (data.pickPlaceIndex !== null) {
        EventBus.$emit('setInputPlace', data)
      }
    },
    /**
     * When an `add isochrones center` option is hit,
     * emits an addAsIsochroneCenter event via EventBus.
     * The map-view component does not emit events via
     * EventBus, only local events to its container (this component)
     * @param {Object} data
     * @emits addAsIsochroneCenter via EventBus
     */
    addAsIsochroneCenter (data) {
      EventBus.$emit('addAsIsochroneCenter', data)
    },

    /**
     * When an `add route stop` option is hit,
     * emits an addRouteStop event via EventBus.
     * The map-view component does not emit events via
     * EventBus, only local events to its container (this component)
     * @param {Object} data
     * @emits addRouteStop via EventBus
     */
    addRouteStop (data) {
      EventBus.$emit('addRouteStop', data)
    },
    /**
     * When an `add destination to route` option is hit,
     * emits an addDestinationToRoute event via EventBus.
     * The map-view component does not emit events via
     * EventBus, only local events to its container (this component)
     * @param {Object} data
     * @emits addDestinationToRoute via EventBus
     */
    addDestinationToRoute (data) {
      EventBus.$emit('addDestinationToRoute', data)
    },
    /**
     * Set the `settings` open flag as false
     * and if the current route is MapSettings
     * clear the map and redirect the app the
     * `Maps` route
     */
    closeSettingsModal () {
      this.isSettingsOpen = false
      if (this.$route.name === 'MapSettings') {
        this.$store.commit('cleanMap', true)
        this.$router.push({
          name: 'Maps', query: {
            ...this.$route.query
          }
        })
      }
    },
    /**
     * Set the `about` open flag as false
     * and if the current route is MapSettings
     * clear the map and redirect the app the
     * `Maps` route
     */
    closeAboutModal () {
      this.isAboutOpen = false
      if (this.$route.name === 'MapAbout') {
        this.$store.commit('cleanMap', true)
        this.$router.push({
          name: 'Maps',
          query: {
            ...this.$route.query,
          }
        })

      }
    },
    /**
     * When an avoid polygons option changes,
     * merge the avoid-polygons-array into a multiPolygon and
     * emits an avoidPolygonsChanged event via EventBus.
     * @param {Array} polygons
     * @emits avoidPolygonsChanged via EventBus
     */
    avoidPolygonsChanged (polygons) {
      if (polygons) {
        // As it is possible to have several polygons, we merge them into
        // a multiPolygon so that all them are considered (array of polygons is not supported)
        let multiPolygon = PolygonUtils.mergePolygonsIntoMultiPolygon(polygons)
        EventBus.$emit('avoidPolygonsChanged', multiPolygon)
      }
    },
    /**
     * Set the app `settings` and `about` modals' state (open or closed)
     * based on the store definitions. These definitions are saved based
     * on the app route
     */
    setModalState () {
      // Open settings if it was defined in map.route.js
      if (this.$store.getters.openSettings) {
        this.isSettingsOpen = true
        this.$store.commit('openSettings', false)
      } else {
        this.isSettingsOpen = false
      }
      // Open about if it was defined in map.route.js
      if (this.$store.getters.openAbout) {
        this.isAboutOpen = true
        this.$store.commit('openAbout', false)
      } else {
        this.isAboutOpen = false
      }
    },
    /**
     * Load avoid polygons from app route
     */
    loadAvoidPolygonsFromAppRoute () {
      let polygons = []
      let multiPolygon = lodash.get(this.$store.getters.appRouteData, constants.avoidPolygonsOptionsPath)
      if (multiPolygon) {
        polygons = PolygonUtils.splitMultiPolygonIntoPolygons(multiPolygon)
      }
      this.localAvoidPolygons = polygons
    }
  },

  created () {
    // Emit an event caught by the root App component
    // telling it to update the page title
    EventBus.$emit('titleChanged', this.$t('maps.pageTitle'))

    // Set sidebar initial state (open/closed)
    let sidebarStartOpen = false
    if (appConfig.sidebarStartsOpenInHighResolution && this.$highResolution) {
      sidebarStartOpen = true
    }
    this.$store.commit('setLeftSideBarIsOpen', sidebarStartOpen)

    const context = this
    // Listen to the mapViewDataChanged event and call the
    // necessary methods when it happens
    EventBus.$on('mapViewDataChanged', function (mapViewData) {
      context.$root.appHooks.run('mapViewDataChanged', mapViewData)
      context.setMapDataAndUpdateMapView(mapViewData)
    })

    // Set the modal open flags to true when
    // a show-<something> events happen
    EventBus.$on('showAltitudeModal', () => {
      context.isAltitudeModalOpen = true
    })
    EventBus.$on('showSettingsModal', () => {
      context.isSettingsOpen = true
    })
    EventBus.$on('showAboutModal', () => {
      context.isAboutOpen = true
    })
    EventBus.$on('loadAvoidPolygons', (avoidPolygons) => {
      context.localAvoidPolygons = avoidPolygons
    })

    EventBus.$on('togglePolygonVisibility', (polygonIndex) => {
      if (context.mapViewData.polygons[polygonIndex]) {
        context.mapViewData.polygons[polygonIndex].properties.visible = !context.mapViewData.polygons[polygonIndex].properties.visible
      }
    })

    EventBus.$on('setPolygonOpacity', (data) => {
      if (context.mapViewData.polygons[data.polygonIndex]) {
        context.mapViewData.polygons[data.polygonIndex].properties.fillOpacity = data.fillOpacity
      }
    })

    EventBus.$on('setRouteOpacity', (data) => {
      if (context.mapViewData.routes[data.routeIndex]) {
        context.mapViewData.routes[data.routeIndex].properties.opacity = data.opacity
      }
    })

    // When the touch move event occurs
    // the view size may change (mobile devices)
    // due to the url bar visibility
    document.addEventListener('touchmove', () => {
      this.refreshViewSizeAfterTouchMode()
    })

    // Run the init methods whe
    // this component is created
    this.loadRoute()
    this.setModalState()
    this.setViewHeight()
    this.loadAvoidPolygonsFromAppRoute()

    // If in pageNotfound mode, show the error message
    if (this.$store.getters.mode === constants.modes.pageNotFound) {
      this.showError(this.$t('maps.pageNotFound'), {timeout: 0})
    }
  },
  mounted () {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.setViewHeight()
      })
      this.resizeObserver.observe(this.$el)
    }
  },
  beforeUnmount () {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
  }
}
