import AppRouteData from '@/models/app-route-data'
import RouteUtils from '@/support/route-utils'
import GeoUtils from '@/support/geo-utils'
import AppLoader from '@/app-loader'
import Place from '@/models/place'

/**
 * PlaceMode class
 */
class PlaceMode {
  /**
   * Decode single place path
   * @param {*} currentRoute
   * @returns {AppRouteData}
   */
  decodePath = (currentRoute) => {
    const appRouteData = new AppRouteData()
    const data = RouteUtils.decodeDataParam(currentRoute.params.data)
    if (data && data !== '') {
      appRouteData.options = data
    }

    if (currentRoute.params.coordinates) {
      const coordinates = currentRoute.params.coordinates.split(',')
      appRouteData.options.center =  GeoUtils.buildLatLong(coordinates[1], coordinates[0])
      if (coordinates.length > 2) {
        appRouteData.options.zoom = Number(coordinates[2])
      }

      // Get and format the place name
      if (currentRoute.params.placeName) {
        const placeName = currentRoute.params.placeName.replace(/, /g, ',').replace(',', ', ')
        if (placeName && placeName !== 'null') {
          // Recreate the place object
          const place = new Place(coordinates[0], coordinates[1], placeName, { properties: data })
          // Add the single place to the route data
          appRouteData.places.push(place)
        }
      }
    }
    // Return the object
    AppLoader.getInstance().appHooks.run('afterPlacePathDecoded', appRouteData)
    return appRouteData
  }
}
// export the class
export default PlaceMode
