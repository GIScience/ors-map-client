import {PlacesSearch, ReverseGeocode} from '@/support/ors-api-runner'
import appConfig from '@/config/app-config'
import GeoUtils from '@/support/geo-utils'
import Place from '@/models/place'
import Utils from '@/support/utils'
import {EventBus} from '@/common/event-bus'
import lodash from 'lodash'
import {countIconButtons, hasMapAppendBtn, isPlaceMenuAvailable} from './place-input-buttons'


export default {
  data: () => ({
    debounceTimeoutId: null,
    modelDebounceTimeoutId: null,
    searching: false,
    focused: false,
    localModel: null,
    placeInputFloatingMenu: false,
    focusIsAutomatic: false
  }),
  props: {
    index: {
      Required: true
    },
    isLast: {
      Type: Boolean,
      default: false
    },
    removable: {
      type: Boolean,
      default: false
    },
    box: {
      Type: Boolean,
      default: false
    },
    model: {
      Type: Place,
      Required: true
    },
    single: {
      Type: Boolean,
      default: false
    },
    autofocus: {
      Type: Boolean,
      default: false
    },
    height: {
      type: Number,
      default: 30
    },
    mb: {
      type: Number,
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    supportDirections: {
      type: Boolean,
      default: true
    },
    reservedBtnCount: {
      type: Number,
      default: 0
    },
    reserveAppendBtn: {
      type: Boolean,
      default: false
    },
    pickPlaceSupported: {
      type: Boolean,
      default: false
    },
    directionsButtonTooltip: {
      default: false,
      type: Boolean
    },
    directionsButtonTooltipPosition: {
      default: 'right',
      type: String
    },
    idPostfix: {
      default: '',
      type: String
    }

  },
  created () {
    this.localModel = this.model.clone()
    this.getImgSrc = Utils.getImgSrc

    const context = this

    EventBus.$on('suggestionsUpdated', (data) => {
      context.suggestionUpdated(data)
    })
    this.resolveModel()
    this.focusIsAutomatic = this.autofocus
  },
  computed: {
    /**
     * Build and returns the input predictable id
     * @returns {String}
     */
    predictableId () {
      let id = `place-input-container-${this.idPostfix}-${this.index}`
      return id
    },
    /**
     * Determines if the automatic focus must be set or not
     * @returns {Boolean}
     */
    hasAutomaticFocus () {
      // If is a mobile device, do not use automatic
      // focus to avoid opening the keyboard
      if (this.isMobile) {
        return false
      }
      return this.focusIsAutomatic
    },
    /**
     * Determines if the device is mobile
     * @returns {Boolean}
     */
    isMobile () {
      let isMobile = Utils.isMobile()
      return isMobile
    },
    /**
     * Determines if the 'pick a place' button must show its tooltip
     * @returns {Boolean}
     */
    showInputPickPlaceTooltip () {
      let show = this.model.isEmpty() && !this.single && this.$store.getters.isSidebarVisible
      return show
    },
    /**
     * Get the input hint to be displayed
     * @returns {String}
     */
    hint () {
      let hint = ''
      if (this.model.isEmpty() && !this.single) {
        hint = this.$t('placeInput.fillOrRemoveInput')
      }
      return hint
    },
    /**
     * Determines if the input details must be hidden
     * @returns {Boolean}
     */
    hideDetails () {
      let hide =  this.single || (!this.focused && !this.hasAutomaticFocus)
      return hide
    },
    /**
     * Returns the place input rule required message if it is empty
     * @returns {Boolean|String}
     */
    placeNameRules () {
      return [
        v => !!v || this.$t('placeInput.placeNameRequired')
      ]
    },
    /**
     * Return the column breakpoint that must be applied to the input flex
     * @returns {String}
     */
    inputColumns () {
      const columns = 12 - this.iconsColumnCount
      return { cols: columns, sm: columns, md: columns, lg: columns }
    },

    /**
     * Return the column breakpoint that must be applied to the input flex
     * @returns {String}
     */
    iconsColumns () {
      const columns = this.iconsColumnCount
      return { cols: columns, sm: columns, md: columns, lg: columns }
    },

    /**
     * Return the quantity of grid columns taken by the icon buttons, keeping the space
     * reserved for buttons of sibling inputs so that all inputs share the same width
     * @returns {Integer}
     */
    iconsColumnCount () {
      return Math.max(this.iconsBtnCounter, this.reservedBtnCount) * this.inputColumnFactor
    },

    /**
     * Defines the input columns factor based on the current resolution
     * @returns {Integer}
     */
    inputColumnFactor () {
      return this.$lowResolution ? 2 : 1
    },

    /**
     * Return the quantity of input icon button rendered
     * @returns {Integer}
     */
    iconsBtnCounter () {
      return countIconButtons({
        lowResolution: this.$lowResolution,
        single: this.single,
        removable: this.removable,
        switchCoords: this.switchCoordsAvailable,
        directions: this.directionsAvailable
      })
    },
    /**
     * Get the place input label based on the current view mode
     */
    placeInputLabel () {
      let label = null
      if (this.disabled) {
        return label
      }
      if (this.supportDirections) {
        if (this.isLast) {
          label = `(${this.index + 1}) ${this.$t('placeInput.routeDestination')}`
        } else {
          if (this.single) {
            label = this.model.isEmpty() ? this.$t('placeInput.findAPlace') : this.$t('placeInput.place')
          } else {
            if (this.index === 0) {
              label = `(${this.index + 1}) ${this.$t('placeInput.startingPlace')}`
            } else {
              label = this.model.isEmpty() ? `(${this.index + 1}) ${this.$t('placeInput.addRouteStop')}` : `(${this.index + 1}) ${this.$t('placeInput.routePlace')}`
            }
          }
        }
      } else {
        label= `${this.$t('placeInput.findAPlace')}`
      }
      let labelData = {label: label, supportDirections: this.supportDirections, single: this.single, placeModel: this.model}
      this.$root.appHooks.run('placeInputLabelBuilt', labelData)
      return labelData.label
    },

    // Switch the coordinates position ([lat, long] -> [long, lat] and [long, lat] -> [lat, long])
    switchCoordsAvailable () {
      const canSwitch = this.model.nameIsNumeric()
      return canSwitch
    },
    /**
     * Determines if the place input floating menu button is available for the current place input
     */
    placeMenuAvailable () {
      return isPlaceMenuAvailable({
        lowResolution: this.$lowResolution,
        single: this.single,
        removable: this.removable,
        switchCoords: this.switchCoordsAvailable
      })
    },
    /**
     * Determines if the place input directions menu button is available for the current place input
     */
    directionsAvailable () {
      if (!this.supportDirections || !appConfig.supportsDirections) {
        return false
      } else {
        return this.single && this.index === 0
      }
    },
    /**
     * Determines if the current browser location option should be prepended to the suggestion lis of the current place input
     */
    showBrowserLocationInPlacesList () {
      return this.focused
    },
    /**
     * Return an array with the place's suggestion based on the model suggestion data
     */
    placeSuggestions () {
      if (!this.focused) {
        return []
      }
      let suggestions = []
      if (this.localModel.nameIsNumeric()) {
        const latLng = this.model.getLatLng()
        const rawCoordinatesPlace = new Place(latLng.lng, latLng.lat, `${latLng.lng},${latLng.lat}`, { properties: { layer: 'rawCoordinate' } })
        rawCoordinatesPlace.rawCoordinate = true
        suggestions.push(rawCoordinatesPlace)
      }
      suggestions = suggestions.concat(this.localModel.suggestions)
      return suggestions
    },

    showSuggestion () {
      let show = this.focused && !this.focusIsAutomatic
      return show
    },
    appendBtn () {
      if (hasMapAppendBtn({lowResolution: this.$lowResolution, place: this.localModel})) {
        return 'map'
      }
    }
  },
  watch: {
    // Update local model when the model prop change outside
    model: {
      handler: function (newVal) {
        this.resolveModelWithDebouncing(newVal)
      },
      deep: true
    },
    autofocus (newVal) {
      this.focusIsAutomatic = newVal
    }
  },
  methods: {
    /**
     * highlight typed place name
     * @param {String} placeName
     * @returns {string}
     */
    highlightedName (placeName) {
      placeName = (placeName || '').trim()
      const searchTerm = (this.localModel.placeName || '').trim()
      if (!searchTerm) {
        return placeName
      }
      // escape regex chars so they do not cause crashs
      const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return placeName.replace(new RegExp(escaped, 'ig'), '<strong>$&</strong>')
    },
    /**
     * Get layer translation based on the layer name
     * or fall back to a default one if not available
     * @param {String} layer
     * @returns {String}
     */
    getLayerTranslation (layer) {
      let transKey = 'global.layers.'+ layer
      let translation = this.$t(transKey)
      if (translation !== transKey) {
        return translation
      } else {
        return this.$t('global.layers.notAvailable')
      }
    },
    /**
     * Resolve the model using a debounce to avoid unnecessary sequential requests
     * @param {*} newVal
     */
    resolveModelWithDebouncing (newVal) {
      let context = this
      clearTimeout(this.modelDebounceTimeoutId)
      this.modelDebounceTimeoutId = setTimeout(function () {
        let localSuggestions = context.localModel.suggestions
        context.localModel = newVal.clone()
        if (localSuggestions.length > 0 && newVal.suggestions.length === 0) {
          context.localModel.suggestions = localSuggestions
        }
        context.resolveModel()
      }, 1000)
    },
    showAreaIcon (place) {
      let show = place.properties.layer === 'country' || place.properties.layer === 'region'
      return show
    },
    inputFocused (event) {
      event.stopPropagation()
      event.preventDefault()
      this.$emit('focused', true)
    },
    /**
     * Handle the click on the pick a place btn
     */
    pickPlaceClick (event) {
      this.showInfo(this.$t('placeInput.clickOnTheMapToSelectAPlace'))
      this.localModel = new Place()
      this.setPickPlaceSource()
      if(this.$lowResolution) {
        this.$store.commit('setLeftSideBarIsOpen', false)
      }
      event.stopPropagation()
      event.preventDefault()
    },
    /**
     * Set the pick place input source
     * @uses index
     * @uses predictableIda
     */
    setPickPlaceSource () {
      if (this.pickPlaceSupported) {
        this.$store.commit('pickPlaceIndex', this.index)
        this.$store.commit('pickPlaceId', this.predictableId)
      }
    },
    /**
     * Empty the pick place source
     */
    emptyPickPlaceSource () {
      this.$store.commit('pickPlaceIndex', null)
      this.$store.commit('pickPlaceId', null)
    },
    /**
     * Resolve place if model is unresolved
     */
    resolveModel () {
      if (this.localModel.unresolved === true) {
        this.resolvePlace()
      }
    },
    /**
     * Resolve the coordinates of a place input index to a qualified location
     * @returns {Promise}
     */
    resolvePlace () {
      const place = this.localModel
      EventBus.$emit('showLoading', true)
      const context = this
      return new Promise((resolve, reject) => {
        context.searching = false
        place.resolve(this.$store.getters.appRouteData.options.zoom).then(() => {
          resolve(place)
        }).catch(err => {
          console.error(err)
          reject(err)
        }).finally(() => {
          context.searching = false
          EventBus.$emit('showLoading', false)
        })
      })
    },

    /**
     * Updates local suggestion list
     * @param {*} data
     */
    suggestionUpdated (data) {
      if (data.index === this.index) {
        this.localModel.suggestions = data.suggestions
      }
    },

    /**
     * Search for a place based on the place input value
     */
    autocompleteSearch () {
      // Make sure that the local model is up-to-date
      if (!this.localModel || this.localModel.placeName.length === 0) {
        this.localModel = this.model.clone()
      }
      if (this.localModel.nameIsNumeric()) {
        this.autocompleteByCoords()
      } else {
        this.autocompleteByName()
      }
    },

    /**
     * Search a place by name
     * @emits autocompleted
     * @emits showLoading [via EventBus]
     *
     */
    autocompleteByName () {
      this.searching = true
      if (!this.localModel.placeName || this.model.placeName.length === 0) {
        this.localModel = new Place()
        this.searching = false
      } else {
        const context = this

        // Run the place search
        EventBus.$emit('showLoading', true)
        PlacesSearch(this.localModel.placeName, 10).then(places => {
          context.localModel.setSuggestions(places)
          context.focused = true
          this.focusIsAutomatic = false
          if (places.length === 0) {
            context.showInfo(context.$t('placeInput.noPlaceFound'))
          } else if (places.length > 1) {
            Utils.hideMobileKeyboard()
          }
          context.$emit('autocompleted')
        }).catch(response => {
          console.log(response)
          context.showError(context.$t('placeInput.unknownSearchPlaceError'))
        }).finally(() => {
          context.searching = false
          EventBus.$emit('showLoading', false)
        })
      }
    },

    /**
     * Autocomplete input by coordinates
     *
     */
    autocompleteByCoords () {
      const latLng = this.model.getLatLng()
      EventBus.$emit('showLoading', true)
      const context = this
      ReverseGeocode(latLng.lat, latLng.lng, 10).then(places => {
        const place = new Place(latLng.lng, latLng.lat)
        place.setSuggestions(places)
        context.localModel = place
        context.focused = true
        this.focusIsAutomatic = false
        if (places.length > 1) {
          Utils.hideMobileKeyboard()
        }
        context.$emit('autocompleted')
      }).catch(response => {
        console.log(response)
      }).finally(() => {
        context.searching = false
        EventBus.$emit('showLoading', false)
      })
    },

    /**
     * Handles the input change with a debounce-timeout
     * @param {*} event
     */
    changed (event = null) {
      if (event) {
        const isFocusNavigationKey = ['Tab', 'Shift'].includes(event.key)
        if (isFocusNavigationKey) {
          return
        }
        const isPasteEvent = event instanceof ClipboardEvent
        // In case of a ClipboardEvent (ctr + v)
        // we must just ignore, since the input
        // model  has not changed yet, and it will
        // trigger another change event when it changes
        if (!isPasteEvent) {
          event.preventDefault()
          event.stopPropagation()
          clearTimeout(this.debounceTimeoutId)
          const context = this

          // Make sure that the changes in the input are debounced
          this.debounceTimeoutId = setTimeout(function () {
            if (context.localModel.nameIsNumeric()) {
              let latLng = context.localModel.getLatLng()
              context.model.setLngLat(latLng.lng, latLng.lat)
            }
            if (event.key === 'Enter') {
              context.focused = false
              context.handleSearchInputEnter()
            } else {
              context.autocompleteSearch()
            }
          }, 1000)
        }
      }
    },

    /**
     * Handle the search input enter/return action to
     * search and auto select the first result in case of
     * and address exact match or to show the autocomplete
     * suggestions for the other cases
     */
    handleSearchInputEnter () {
      // We can only try to auto select the first result
      // if the inputted text is not a coordinate
      if (!this.localModel.nameIsNumeric()) {
        let context = this
        if (appConfig.autoSelectFirstExactAddressMatchOnSearchEnter) {
          EventBus.$emit('showLoading', true)
          PlacesSearch(this.localModel.placeName, 10).then(places => {
            // If the first result is an address and the match_type is exact,
            // then we auto select the first item on the enter/return action
            const addresses = lodash.filter(places, (p) => {
              return (p.properties.layer === 'address' || p.properties.layer === 'postalcode') && p.properties.match_type === 'exact'
            })

            if (addresses.length === 1) {
              context.selectSuggestion(addresses[0])
            } else { // if not just show the autocomplete suggestions
              context.autocompleteSearch()
            }
          }).catch(response => {
            console.log(response)
            // In case of any fail, show the autocomplete suggestions
            context.autocompleteSearch()
          }).finally(() => {
            EventBus.$emit('showLoading', false)
          })
        } else {
          context.autocompleteSearch()
        }
      } else { // If a coordinate was inputted, call the auto complete
        this.autocompleteSearch()
      }
    },

    /**
     * Set a suggested place as the selected one for a given place input
     * @param {Place} place
     */
    selectPlace (place) {
      // We shall not reassign an external object, so we update each property
      this.model.placeName = place.properties.label || place.placeName
      this.model.placeId = place.properties.id
      this.model.setLngLat(place.lng, place.lat)
      this.model.properties = place.properties
      this.model.suggestions = []
      this.searching = false
      // If a place is selected from a suggestion
      // then no current location must be active.
      this.$store.commit('currentLocation', null)
    },

    /**
     * Set a suggestion item clicked as selected and emit the selected event
     * @param {Place} suggestedPlace
     */
    selectSuggestion (suggestedPlace) {
      // Only proceed if it is being selected
      // a place different from the current one
      if (!suggestedPlace.equals(this.model)) {
        // If the suggested place is a ra coordinate, remove the layer attribute
        // because it is a placeholder, not a valid layer
        if (suggestedPlace.rawCoordinate) {
          delete suggestedPlace.properties.layer
        }
        this.selectPlace(suggestedPlace)
        this.safeForceUpdate()
        this.selected()
      }
    },

    /**
     * Run the place selection hook and emit the selected event
     */
    selected () {
      this.focused = false
      let data =  { index: this.index, place: this.model, single: this.single }

      let expectedPromise = this.$root.appHooks.run('placeSelected', data)
      let context = this
      // If a promise is returned
      if (expectedPromise instanceof Promise) {
        expectedPromise.then(() => {
          context.$emit('selected', data)
        }).catch (err => {
          console.log(err)
        })
      } else { // if nothing was returned, just proceed
        context.$emit('selected', data)
      }
      this.safeForceUpdate()
    },

    /**
     * Check if a value is empty
     * @param {*} val
     * @returns boolean
     */
    isEmpty (val) {
      return (val === undefined || val == null || val.length <= 0)
    },

    /**
     * Deal with the remove a place input click
     * by hidden the floating menu (if visible)
     * and by emitting the corresponding event
     */
    removePlaceInput () {
      this.placeInputFloatingMenu = false // When a place is removed we have to make sure that the floating menu is hidden
      this.$emit('removeInput', {index: this.index})
    },

    /**
     * Deal with the start directions button click
     * by emitting the corresponding event
     */
    startDirections () {
      this.$emit('startDirections')
    },

    /**
     * Store the text typed in the input. Removing the whole text, either by
     * the clear button or by the keyboard, discards the previously selected place
     * @param {String|null} text
     */
    textChanged (text) {
      this.model.placeName = text || ''
      if (!text) {
        this.placeCleared()
      }
    },

    /**
     * Discard the selected place so that the input can receive a new one
     * @emits cleared
     */
    placeCleared () {
      clearTimeout(this.debounceTimeoutId)
      this.localModel = new Place()
      if (!this.model.isEmpty()) {
        this.$emit('cleared', this.index)
      }
      this.setFocus(true)
    },
    /**
     * Set the current input as having the focus
     * @param {*} data can be a boolean value or an Event.
     * If it is the second case, we consider it as false
     */
    setFocus (data) {
      // The click-outside directive passes a MouseEvent instead of a boolean
      if (typeof data === 'object' && data.clickedOutside) {
        this.unfocus()
      } else {
        this.focused = data // data is boolean in this case
        // If the input is focused, set the pick place source
        this.setPickPlaceSource()
      }
      // Once the focused was set to true based on a user
      // interaction event then it is not anymore in automatic mode
      if (this.focused) {
        this.focusIsAutomatic = false
      }
    },
    /**
     * Unfocus the input when the Tab key moves the focus to an element outside of this component.
     * The check is deferred because the browser moves the focus only after the keydown event.
     */
    handleTabKeyDown () {
      setTimeout(() => {
        const focusLeftComponent = !this.$el.contains(document.activeElement)
        if (focusLeftComponent) {
          this.unfocus()
        }
      })
    },
    /**
     * Focus the input when the Tab key moved the focus into it.
     * The keyup event of a Tab key press is fired on the element that received the focus.
     * @param {KeyboardEvent} event
     */
    handleTabKeyUp (event) {
      const tabbedIntoInput = event.target.tagName === 'INPUT'
      if (tabbedIntoInput) {
        this.setFocus(true)
      }
    },
    unfocus () {
      clearTimeout(this.debounceTimeoutId)
      if (this.isPickPlaceSource()) {
        this.emptyPickPlaceSource()
      }
      this.focused = false
    },
    isPickPlaceSource () {
      return this.$store.getters.pickPlaceIndex === this.index && this.$store.getters.pickPlaceId === this.predictableId
    },

    /**
     * Defines the place input values at the given index based in the browser location api
     * It will require the users' authorization to access the browser location. If denied,
     * it will show a toaster with an error message
     */
    setLocationFromBrowser () {
      this.focused = false
      const context = this

      // Set place function that receives
      // a location and builds a selectable place
      // and run functions to update the view
      const setPlace = (location) => {
        let place = new Place(location.lng, location.lat, context.$t('placeInput.yourLocation'), {properties: {layer: 'venue'}})
        context.selectPlace(place)
        context.selected()
        context.safeForceUpdate()
      }

      // Acquire location from browser
      GeoUtils.getBrowserLocation().then((location) => {
        setPlace(location)
      }).catch(error => {
        // Check if there is a location already determined by yhe ip address
        // if so, use the ip based location to resolve the browser location
        if (context.$store.getters.currentLocation) {
          setPlace(context.$store.getters.currentLocation)
          context.showWarning(context.$t('placeInput.couldNotDetermineYourPreciseLocationUsingPreviousLocation'))
        } else {
          console.log(error)
          this.showError(this.$t('placeInput.couldNotDetermineYourLocation'))
        }
      })
    },
    /**
     * Switches the coords order
     *
     * @returns void
     */
    switchCoords () {
      if (this.model.nameIsNumeric()) {
        let latLng = this.model.getLatLng()
        this.model.lat = latLng.lng
        this.model.lng = latLng.lat
        this.model.setCoordsAsName()
        this.model.placeName = `${latLng.lat},${latLng.lng}`
        this.autocompleteByCoords()
      }
    },

    /**
     * Get the distance between the current map center and a suggestion location
     * @param {*} suggestedPlace
     */
    distance (suggestedPlace) {
      // Set origin and destination
      const fromLatLng = { lat: this.$store.getters.mapCenter.lat, lng: this.$store.getters.mapCenter.lng }
      const toLatLng = { lat: suggestedPlace.lat, lng: suggestedPlace.lng }

      // calculate the distance between the two points
      let distance = GeoUtils.calculateDistanceBetweenLocations(fromLatLng, toLatLng, this.$store.getters.mapSettings.unit)

      if (distance > 0) {
        distance = distance.toFixed(1)
      } else {
        distance = 0
      }
      return distance
    },
    getNewGuid (prefix) {
      let guid = Utils.guid(prefix)
      return guid
    }
  }
}
