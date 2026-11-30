import resolver from '@/support/routes-resolver'
import MapViewData from '@/models/map-view-data'
import constants from '@/resources/constants'
import geoUtils from '@/support/geo-utils'

export default {
  props: {
    mapViewData: {
      required: true,
      type: MapViewData
    },
    activeIndex: {
      default: 0,
      type: Number
    }
  },
  watch: {
    'horizontalListRef.position' (newIndex) {
      if (this.mapViewData.places[newIndex]) {
        const place = this.mapViewData.places[newIndex]
        this.placeActive = place
        this.$emit('placeSelected', newIndex)
      }
    },
    'activeIndex' (newIndex) {
      // The place change comes from outside
      this.horizontalListRef.go(newIndex)
    }
  },
  data: () => ({
    imageUrlFallBack: (resolver.homeUrl() + '/static/img/map-pin-600x400.jpg').replace('//', '/'),
    worldImageryTileProviderBaseUrl: constants.worldImageryTileProviderBaseUrl,
    horizontalListRef: null,
    placeActive: null
  }),
  methods: {
    /**
     * Get the image path for a given place
     * @param {*} place
     * @returns {String} image path
     */
    imagePath (place) {
      if (this.placeLayer) {
        const zoom = geoUtils.zoomLevelByLayer(this.placeLayer(place))
        const tileData = geoUtils.getTileData(place.lat, place.lng, zoom)
        const url = `${this.worldImageryTileProviderBaseUrl}/${tileData.z}/${tileData.y}/${tileData.x}`
        return url
      } else {
        return this.imageUrlFallBack
      }
    },
    /**
     * Determines if a place must be considered as active
     * @param {*} place
     * @returns {Boolean}
     */
    isActive (place) {
      if (this.placeActive) {
        return this.placeActive.equals(place)
      } else {
        // If there is no place active yet, return the place
        // at index 0 as active
        return place.findIndex(this.mapViewData.places) === 0
      }
    },
    /**
     * Retrieves the place layer
     * @param {*} place
     */
    placeLayer (place) {
      const layer = place.properties.layer
      if (layer && layer !== this.$t('placesCarousel.notAvailable')) {
        return layer
      }
    },

    getItemLayer (place) {
      const layer = this.placeLayer(place)
      if (layer) {
        let translation = this.$t('global.layers.'+ layer)
        return translation
      } else {
        if (place.properties.category_ids) {
          let categoriesKeys = Object.keys(place.properties.category_ids)
          if (categoriesKeys.length > 0) {
            // TODO: map every category name and create a translation for them
            let firstCategory = place.properties.category_ids[categoriesKeys[0]]
            return firstCategory.category_name
          }
        }
      }
    },
    /**
     * Handles the place item clicked by
     * setting the place as active and
     * emitting a place selected local event
     * @param {*} place
     */
    itemClicked (place) {
      this.placeActive = place
      const index = place.findIndex(this.mapViewData.places)
      this.$emit('placeSelected', index)
    },
    /**
     * Handles the click outside event
     * emitting the closed event
     * @emits close
     */
    clickOutside (event) {
      const source = event.currentTarget.activeElement
      // If the accessibility button is hit
      // we don't have to emit the closed
      if (!source.classList.contains('do-not-trigger-close-bottom-nav')) {
        this.$emit('close')
      }
    },
    /**
     * Scroll to the next block of places
     */
    next () {
      if (this.horizontalListRef._hasNext) {
        this.horizontalListRef.next()
      } else {
        // Go to first
        this.horizontalListRef.go(0)
      }
    },
    /**
     * Scroll to the previous block of places
     */
    previous () {
      if (this.horizontalListRef._hasPrev) {
        this.horizontalListRef.prev()
      } else {
        // Go to last
        this.horizontalListRef.go(this.horizontalListRef._size)
      }
    },
    /**
     * Emit 'directionsToPoint'
     * @param {*} place
     */
    directionsTo (place) {
      this.$emit('directionsToPoint', { place })
      this.$emit('closed')
    },
    /**
     * Emit 'gotToPlace'
     * @param {*} place
     */
    gotToPlace (place) {
      this.$emit('gotToPlace', place)
      this.$emit('closed')
    }
  },
  mounted () {
    const context = this

    // Set the active index after a second
    setTimeout(() => {
      context.horizontalListRef.go(context.activeIndex)
    }, 1000)
  }
}
