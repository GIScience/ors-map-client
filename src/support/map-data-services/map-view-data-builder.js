import RouteData from '@/support/map-data-services/ors-response-data-extractors/route-data'
import OrsResponseExtractorBuilder from '@/support/map-data-services/ors-response-data-extractors/ors-response-extractor-builder'

class MapViewDataBuilder {
  constructor (rawData, options = {}) {
    this.mapRawData = rawData
    this.dataOrigin = options.origin
    this.apiVersion = options.apiVersion
    this.translations = options.translations
    this.options = options
  }

  /**
   * Build and returns map data
   * @returns {Promise} with MapViewData @see @/models/map-view-data
   */
  buildMapViewData = () => {
    this.setMapExtractorBuilder()
    const context = this
    return new Promise((resolve, reject) => {
      const sourceType = this.getSourceType()
      if (sourceType) {
        context.mapDataBuilder.buildMapData(sourceType, this.apiVersion).then(mapViewData => {
          resolve(mapViewData)
        }).catch(error => {
          reject(error)
        })
      }
    })
  }

  /**
   * Get the response type, considering the endpoint and the response format
   * It is used to determine the map data extractor that is going to be used
   * to extract the data from the response and render it
   */
  getSourceType = () => {
    return RouteData.getSourceType(this.dataOrigin)
  }

  /**
   * Define the map builder instance according the current response, request and api version
   */
  setMapExtractorBuilder = () => {
    const sourceType = this.getSourceType()

    // If we have a valid source type
    if (sourceType) {
      const data = {
        mapRawData: this.mapRawData,
        dataOrigin: this.dataOrigin,
        translations: this.translations,
        options: this.options
      }
      this.mapDataBuilder = new OrsResponseExtractorBuilder(sourceType, data, this.apiVersion)
    } else {
      console.error('Invalid source type for map extractor builder')
    }
  }

  /**
   * Build the mapViewData object
   * @param {*} data {content:..., options:...}
   * @param appRouteData
   * @emits mapViewDataChanged - using EventBus
   */
  static buildMapData = (data, appRouteData) => {
    const rawContent = data.content
    const options = data.options
    const mapViewDataBuilder = new MapViewDataBuilder(rawContent, options)

    return new Promise((resolve, reject) => {
      mapViewDataBuilder.buildMapViewData().then((mapViewData) => {
        // The places in appRouteData already contains the placeName, so we use it
        // to avoid having to resolve each place coordinates to a placeName again
        for (const key in appRouteData.places) {
          if (mapViewData.places[key]) {
            mapViewData.places[key].placeName = appRouteData.places[key].placeName
          }
        }

        // Merge the app route data options with the map view data to
        // keep the view data synced with the app url state
        Object.assign(mapViewData.options, appRouteData.options)
        resolve(mapViewData)
      }).catch(error => {
        reject(error)
      })
    })
  }
}

export default MapViewDataBuilder
