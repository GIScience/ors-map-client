import OrsParamsParser from '@/support/map-data-services/ors-params-parser'
import constants from '@/resources/constants'
import GeoUtils from '@/support/geo-utils'
import AppLoader from '@/app-loader'
import Place from '@/models/place'
import store from '@/store/store'
import lodash from 'lodash'

import OrsApiClient from 'openrouteservice-js'
import NominatimGeocoder from '@/support/nominatim-geocoder'

// By default, we use the openrouteservice-js npm package to query the API.
// But, if it is needed to test and change the openrouteservice-js itself the lib source code
// can be put in the /src/ors-js folder, and then we can use it to apply changes and see
// these changes on the fly. This is only to developers who will work on
// the openrouteservice-js project. If you want to do this, comment the OrsApiClient import above
// and uncomment the import line below to use a local and unpacked openrouteservice-js lib
// import OrsApiClient from '@/ors-js/src'

function getCustomEndpointSettings(apiBaseUrl, endpoint) {
  let host
  let service
  if (!endpoint.startsWith('http')){
    return [apiBaseUrl, endpoint]
  } else {
    let parts = endpoint.split('/')
    if ( parts.includes('ors') ) {
      host = parts.slice(0,4).join('/')
    } else {
      host = parts.slice(0,3).join('/')
    }
    service = '/' + parts.slice(-1)
    return [host, service]
  }
}

function createArgsWithoutWeights(args) {
  const argsWithoutWeightings = JSON.parse(JSON.stringify(args))
  argsWithoutWeightings.options.profile_params.weightings.csv_factor = 0

  return argsWithoutWeightings
}

/**
 * Get the Directions function accessor
 * @param {Array} places
 * @param {Object} customArgs
 * @returns {Promise}
 */
const Directions = (places, customArgs = null) => {
  const mapSettings = store.getters.mapSettings

  const [host, service] = getCustomEndpointSettings(mapSettings.healRouteApiUrl + '/ors', mapSettings.endpoints.directions)
  // Build the ors client object
  const directions = new OrsApiClient.Directions({
    api_key: mapSettings.apiKey,
    host: host,
    service: service,
    timeout: constants.orsApiRequestTimeout
  })

  return new Promise((resolve, reject) => {
    OrsParamsParser.buildRoutingArgs(places).then(args => {
      if (customArgs) {
        args = Object.assign(args, customArgs)
      }
      delete args.alternative_routes
      const argsWithoutWeightings = createArgsWithoutWeights(args)


      Promise.all([directions.calculate(args), directions.calculate(argsWithoutWeightings)])
        .then(([response1, response2]) => {

          const combinedResponse = {
            ...response1,
            features: [response1.features[0], response2.features[0]]
          }

          const data = {
            options: { origin: constants.dataOrigins.directions, apiVersion: constants.apiVersion },
            content: combinedResponse
          }
          resolve(data)
        })
        .catch(err => {
          if (err instanceof DOMException && err.name === 'AbortError') {
            reject('TimeoutError')
          } else if (err && err.response && typeof err.response.json === 'function') {
            err.response.json().then((error) => {
              const result = { response: error, args: args }
              reject(result)
            }).catch(() => {
              reject({ response: err, args: args })
            })
          } else {
            reject({ response: err, args: args })
          }
        })
    })
  })
}

/**
 * Get the settings used for the geocoding requests (Nominatim)
 * @param {String} endpointKey - key of the endpoint in mapSettings.endpoints
 * @returns {Object} {apiBaseUrl, endpoint, apiKey, language}
 */
const getGeocoderSettings = (endpointKey) => {
  const mapSettings = store.getters.mapSettings
  const locale = mapSettings.locale || ''
  return {
    apiBaseUrl: mapSettings.apiBaseUrl,
    endpoint: mapSettings.endpoints[endpointKey],
    apiKey: mapSettings.apiKey,
    language: locale ? locale.split('-')[0] : null
  }
}

/**
 * Get the Geocode function accessor
 * @param {String} term
 * @param {Number} size
 * @returns {Promise}
 */
const Geocode = (term, size = 10) => {
  const args = OrsParamsParser.buildPlaceSearchArgs(term)
  args.size = size
  return new Promise((resolve, reject) => {
    NominatimGeocoder.search({
      ...getGeocoderSettings('geocodeSearch'),
      text: args.text,
      size: args.size,
      bbox: args.boundary_bbox
    }).then((response) => {
      const places = Place.placesFromFeatures(response.features)
      resolve(places)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * Find places by using reverse geocode
 * @param {Number} lat
 * @param {Number} lng
 * @param {Number} size
 * @returns {Promise}
 */
// eslint-disable-next-line no-unused-vars
const ReverseGeocode = (lat, lng, size = 10) => {
  const args = OrsParamsParser.buildReverseSearchArgs(lat, lng)
  const [argsLat, argsLng] = args.point.lat_lng
  return new Promise((resolve, reject) => {
    NominatimGeocoder.reverse({
      ...getGeocoderSettings('reverseGeocode'),
      lat: argsLat,
      lng: argsLng
    }).then((response) => {
      const places = Place.placesFromFeatures(response.features)
      resolve(places)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * Run a search for places given a term, restricted to the
 * area (bounding box) of the selected city
 * @param {*} term
 * @param {*} quantity - default 40 (the maximum returned by Nominatim)
 * @returns {Promise}
 */
const PlacesSearch = (term, quantity = 40) => {
  return new Promise((resolve, reject) => {
    const args = OrsParamsParser.buildPlaceSearchArgs(term)
    args.size = quantity

    let promises = [NominatimGeocoder.search({
      ...getGeocoderSettings('geocodeSearch'),
      text: args.text,
      size: args.size,
      bbox: args.boundary_bbox
    })]

    // Plugins can add more promises that resolve GeoJSON feature collections
    promises = AppLoader.getInstance().appHooks.run('placeSearchPromisesDefined', promises)

    Promise.all(promises).then((responses) => {
      const places = buildPlacesSearchResult(responses, quantity)
      resolve(places)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * Build places result from promises response
 * @param {Array} responses - GeoJSON feature collections
 * @param quantity
 * @returns {Array} of Places
 */
const buildPlacesSearchResult = (responses, quantity) => {
  let features = []
  if (Array.isArray(responses)) {
    for (const response of responses) {
      if (response && Array.isArray(response.features)) {
        features = features.concat(response.features)
      }
    }
  }
  features = sortFeatures(features).slice(0, quantity)

  let places = Place.placesFromFeatures(features)
  places = AppLoader.getInstance().appHooks.run('placeSearchResultPrepared', places)
  return places
}

/**
 * Sort features by layer and distance from current map center
 * @param {*} features
 * @returns {Array} features
 */
const sortFeatures  = (features) => {
  if (features.length < 2) {
    return features
  }
  // Se the distance of each location considering the current map center
  for (let key in features) {
    let featureLatLng = GeoUtils.buildLatLong(features[key].geometry.coordinates[1], features[key].geometry.coordinates[0])
    features[key].distance = GeoUtils.calculateDistanceBetweenLocations(store.getters.mapSettings.mapCenter, featureLatLng, store.getters.mapSettings.unit)
    // Add a unique id for each feature
    features[key].properties.unique_id = features[key].properties.id || `osm_id_${features[key].properties.osm_id}`
  }
  // Sort by distance
  features = lodash.sortBy(features, ['distance', 'asc'])

  let bestMatchIndex = lodash.findIndex(features, function(f) { return f.bestMatch === true})
  if (bestMatchIndex > -1) {
    // Move best match to first position (duplicated items will be removed later)
    features.splice(0, 0, features[bestMatchIndex])
  }

  let postalCodeIndex = lodash.findIndex(features, function(f) { return f.properties.layer === 'postalcode'})
  if (postalCodeIndex > 1) {
    // Move postalcode place to first position (duplicated items will be removed later)
    features.splice(0, 0, features[postalCodeIndex])
  } else {
    let closestCityIndex = lodash.findIndex(features, function(f) { return f.properties.layer === 'locality' || f.properties.layer === 'city'})
    if (closestCityIndex > 1) {
      // Move the closest city to second position (duplicated items will be removed later)
      features.splice(1, 0, features[closestCityIndex])
    }
  }
  let closestCountyIndex = lodash.findIndex(features, function(f) { return f.properties.layer === 'county' })
  if (closestCountyIndex > 1) {
    // Move the closest city to second position (duplicated items will be removed later)
    features.splice(2, 0, features[closestCountyIndex])
  }

  let closestCountryIndex = lodash.findIndex(features, function(f) { return f.properties.layer === 'country'})
  if (closestCountryIndex > 2) {
    // Move the closest city to third position (duplicated items will be removed later)
    features.splice(3, 0, features[closestCountryIndex])
  }
  // remove duplicated
  features = lodash.uniqBy(features, function (f) { return f.properties.unique_id })
  return features
}

/**
 * Get the POIs
 * @param {Object} filters {
 *  category_group_ids: Array,
 *  category_ids: Array,
 *  name: Array [String],
 *  wheelchair: Array ["yes","no","limited","designated"],
 *  smoking: Array ['dedicated','yes','no','separated','isolated','outside'],
 *  fee: Array ['yes', 'no']
 * } @see https://openrouteservice.org/dev/#/api-docs/pois/post
 * @param {Number} limit
 * @param {Number} distanceBuffer
 * @returns {Promise}
 */
const Pois = (filters, limit = 100, distanceBuffer = 500) => {
  const mapSettings = store.getters.mapSettings
  const [host, service] = getCustomEndpointSettings(mapSettings.apiBaseUrl, mapSettings.endpoints.pois)

  const pois = new OrsApiClient.Pois({
    api_key: mapSettings.apiKey,
    host: host,
    service: service
  })

  return new Promise((resolve, reject) => {
    let args = OrsParamsParser.buildPoisSearchArgs(filters, limit, distanceBuffer)
    pois.pois(args).then((response) => {
      resolve(response)
    }).catch((err) => {
      err.response.json().then((error) => {
        reject(error)
      })
    })
  })
}

/**
 * Get isochrones for a list of places
 * @param {*} places
 * @returns {Promise}
 */
const Isochrones = (places) => {
  const mapSettings = store.getters.mapSettings
  const [host, service] = getCustomEndpointSettings(mapSettings.apiBaseUrl, mapSettings.endpoints.isochrones)

  const isochrones = new OrsApiClient.Isochrones({
    api_key: mapSettings.apiKey,
    host: host,
    service: service,
    timeout: constants.orsApiRequestTimeout
  })
  return new Promise((resolve, reject) => {
    OrsParamsParser.buildIsochronesArgs(places).then(args => {
      isochrones.calculate(args).then((response) => {
        const data = { options: { origin: constants.dataOrigins.isochrones, apiVersion: constants.apiVersion }, content: response }
        resolve(data)
      }).catch((err) => {
        if (err instanceof DOMException  && err.name === 'AbortError') {
          reject('TimeoutError')
        } else {
          err.response.json().then((error) => {
            const result = { response: error, args: args }
            reject(result)
          })
        }
      })
    })
  })
}

export { Directions }
export { Geocode }
export { Pois }
export { PlacesSearch }
export { ReverseGeocode }
export { Isochrones }
