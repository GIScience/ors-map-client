/**
 * Geocoding via the HeiGIT Photon API (https://api.heigit.org/photon/v1).
 *
 * Photon already answers with GeoJSON. Its features are converted into the
 * features the rest of the app works with, having the properties layer,
 * label, name, country, region, county, locality ...
 * @see https://github.com/komoot/photon#search-api
 */
import httpClient from '@/support/http-client'

/**
 * Photon `type` -> layer used by the app
 * (see src/config/layer-zoom-mapping.js and the `global.layers` translations)
 */
const TYPE_LAYERS = {
  country: 'country',
  state: 'region',
  county: 'county',
  city: 'locality',
  district: 'borough',
  locality: 'neighbourhood',
  street: 'street'
}

const OSM_TYPES = {
  N: 'node',
  W: 'way',
  R: 'relation'
}

const isPostalCode = (properties) => {
  return (properties.osm_key === 'boundary' && properties.osm_value === 'postal_code') ||
    (properties.osm_key === 'place' && properties.osm_value === 'postcode')
}

/**
 * Get the layer of a Photon feature
 * @param {Object} properties - Photon feature properties
 * @returns {String}
 */
const getLayer = (properties) => {
  if (TYPE_LAYERS[properties.type]) {
    return TYPE_LAYERS[properties.type]
  }
  if (isPostalCode(properties)) {
    return 'postalcode'
  }
  if (properties.housenumber && !properties.name) {
    return 'address'
  }
  return 'venue'
}

/**
 * Build a short label for the result (e.g. "Bismarckplatz, Heidelberg, Germany")
 * @param {String} layer
 * @param {Object} properties - already extracted properties
 * @returns {String}
 */
const buildLabel = (layer, properties) => {
  let primary = properties.name
  if (layer === 'address' && properties.street) {
    primary = properties.housenumber ? `${properties.street} ${properties.housenumber}` : properties.street
  }
  if (!primary && layer === 'postalcode') {
    primary = properties.postalcode
  }
  const parts = [primary]
  const addPart = (part) => {
    if (part && !parts.includes(part)) {
      parts.push(part)
    }
  }
  if (!['locality', 'localadmin', 'county', 'macrocounty', 'region', 'country'].includes(layer)) {
    addPart(properties.locality)
  }
  if (['locality', 'localadmin', 'county', 'macrocounty'].includes(layer)) {
    addPart(properties.region)
  }
  if (layer !== 'country') {
    addPart(properties.country)
  }
  return parts.filter(Boolean).join(', ')
}

/**
 * Convert a Photon feature into a GeoJSON feature
 * with the properties the app expects
 * @param {Object} photonFeature - Photon GeoJSON feature
 * @returns {Object} GeoJSON feature
 */
const toAppFeature = (photonFeature) => {
  const photon = photonFeature.properties || {}
  const layer = getLayer(photon)
  const osmType = OSM_TYPES[photon.osm_type] || ''
  const countryCode = photon.countrycode ? photon.countrycode.toUpperCase() : undefined
  const properties = {
    id: osmType && photon.osm_id ? `${osmType}/${photon.osm_id}` : undefined,
    source: 'photon',
    layer: layer,
    name: photon.name || '',
    osm_id: photon.osm_id,
    osm_type: osmType,
    category: photon.osm_key,
    type: photon.osm_value,
    housenumber: photon.housenumber,
    street: photon.street,
    postalcode: photon.postcode,
    neighbourhood: photon.locality,
    borough: photon.district,
    locality: photon.city,
    county: photon.county,
    region: photon.state,
    country: photon.country,
    country_code: countryCode ? countryCode.toLowerCase() : undefined,
    country_a: countryCode
  }
  properties.label = buildLabel(layer, properties)

  const feature = {
    type: 'Feature',
    geometry: photonFeature.geometry,
    properties
  }
  if (Array.isArray(photon.extent) && photon.extent.length === 4) {
    // Photon: [min lon, max lat, max lon, min lat], GeoJSON: [min lon, min lat, max lon, max lat]
    const [minLon, maxLat, maxLon, minLat] = photon.extent.map(Number)
    feature.bbox = [minLon, minLat, maxLon, maxLat]
  }
  return feature
}

/**
 * Join the api base url and an endpoint (or use the endpoint if it is a full url)
 * @param {String} apiBaseUrl
 * @param {String} endpoint
 * @returns {String}
 */
const buildUrl = (apiBaseUrl, endpoint) => {
  return endpoint.startsWith('http') ? endpoint : httpClient.joinUrl(apiBaseUrl, endpoint)
}

/**
 * Run a request against the Photon API
 * @param {String} url
 * @param {Object} params
 * @param {String} apiKey
 * @returns {Promise<Object>} GeoJSON FeatureCollection with the features the app expects
 */
const request = async (url, params, apiKey) => {
  const headers = { Accept: 'application/json' }
  if (apiKey) {
    headers.Authorization = apiKey
  }
  const response = await fetch(url + httpClient.buildQueryString(params), { headers })
  if (!response.ok) {
    const error = new Error(`Photon request failed with status ${response.status}`)
    error.response = response
    throw error
  }
  const result = await response.json()
  return {
    type: 'FeatureCollection',
    features: Array.isArray(result?.features) ? result.features.map(toAppFeature) : []
  }
}

/**
 * Search places by a free text
 * @param {Object} options
 * @param {String} options.apiBaseUrl
 * @param {String} options.endpoint - search endpoint (relative to apiBaseUrl or a full url)
 * @param {String} options.apiKey
 * @param {String} options.text - the search term
 * @param {Number} options.size - max number of results
 * @param {Array} options.bbox - [[minLat, minLng], [maxLat, maxLng]] to restrict the search to
 * @param {String} options.language - preferred language of the results (e.g. 'de')
 * @returns {Promise<Object>} GeoJSON FeatureCollection
 */
const search = ({ apiBaseUrl, endpoint, apiKey, text, size = 10, bbox = null, language = null }) => {
  const params = {
    q: text,
    limit: Math.max(1, Math.round(size)),
    lang: language
  }
  if (Array.isArray(bbox) && bbox.length === 2) {
    const [[minLat, minLng], [maxLat, maxLng]] = bbox
    params.bbox = [minLng, minLat, maxLng, maxLat].join(',')
  }
  return request(buildUrl(apiBaseUrl, endpoint), params, apiKey)
}

/**
 * Find the place at a location
 * @param {Object} options
 * @param {String} options.apiBaseUrl
 * @param {String} options.endpoint - reverse endpoint (relative to apiBaseUrl or a full url)
 * @param {String} options.apiKey
 * @param {Number} options.lat
 * @param {Number} options.lng
 * @param {String} options.language - preferred language of the results (e.g. 'de')
 * @returns {Promise<Object>} GeoJSON FeatureCollection with zero or one feature
 */
const reverse = ({ apiBaseUrl, endpoint, apiKey, lat, lng, language = null }) => {
  const params = {
    lat,
    lon: lng,
    limit: 1,
    lang: language
  }
  return request(buildUrl(apiBaseUrl, endpoint), params, apiKey)
}

export default {
  search,
  reverse,
  toAppFeature
}
