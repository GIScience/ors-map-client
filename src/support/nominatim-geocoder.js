/**
 * Geocoding via the HeiGIT Nominatim API (https://api.heigit.org/nominatim/v1).
 *
 * The Nominatim results are converted into the GeoJSON features the rest of
 * the app works with, having the properties layer, label, name, country,
 * region, county, locality ...
 * @see https://nominatim.org/release-docs/latest/api/Overview/
 */
import httpClient from '@/support/http-client'

/**
 * Nominatim `addresstype` -> layer used by the app
 * (see src/config/layer-zoom-mapping.js and the `global.layers` translations)
 */
const ADDRESS_TYPE_LAYERS = {
  country: 'country',
  state: 'region',
  region: 'region',
  province: 'region',
  state_district: 'macrocounty',
  county: 'county',
  municipality: 'localadmin',
  city: 'locality',
  town: 'locality',
  village: 'locality',
  hamlet: 'locality',
  city_district: 'borough',
  district: 'borough',
  borough: 'borough',
  suburb: 'borough',
  subdivision: 'neighbourhood',
  neighbourhood: 'neighbourhood',
  quarter: 'neighbourhood',
  city_block: 'neighbourhood',
  isolated_dwelling: 'neighbourhood',
  allotments: 'neighbourhood',
  road: 'street',
  postcode: 'postalcode'
}

/**
 * Get the layer of a Nominatim result
 * @param {Object} result - Nominatim jsonv2 result
 * @returns {String}
 */
const getLayer = (result) => {
  const addressType = result.addresstype || result.type
  if (ADDRESS_TYPE_LAYERS[addressType]) {
    return ADDRESS_TYPE_LAYERS[addressType]
  }
  if (result.category === 'boundary' && result.type === 'postal_code') {
    return 'postalcode'
  }
  if (result.category === 'highway') {
    return 'street'
  }
  const address = result.address || {}
  if (address.house_number && (addressType === 'building' || addressType === 'house' || result.category === 'building')) {
    return 'address'
  }
  // shops, amenities, tourism etc. are points of interest
  return 'venue'
}

/**
 * Build a short label for the result (e.g. "Bismarckplatz, Heidelberg, Germany")
 * @param {Object} result - Nominatim jsonv2 result
 * @param {String} layer
 * @param {Object} properties - already extracted properties
 * @returns {String}
 */
const buildLabel = (result, layer, properties) => {
  const address = result.address || {}
  let primary = result.name
  if (layer === 'address' && address.road) {
    primary = address.house_number ? `${address.road} ${address.house_number}` : address.road
  }
  if (!primary) {
    primary = (result.display_name || '').split(',')[0].trim()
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
 * Convert a Nominatim jsonv2 result into a GeoJSON feature
 * with the properties the app expects
 * @param {Object} result - Nominatim jsonv2 result
 * @returns {Object} GeoJSON feature
 */
const resultToFeature = (result) => {
  const address = result.address || {}
  const layer = getLayer(result)
  const osmType = result.osm_type || ''
  const properties = {
    id: osmType && result.osm_id ? `${osmType}/${result.osm_id}` : `nominatim/${result.place_id}`,
    source: 'nominatim',
    layer: layer,
    name: result.name || '',
    osm_id: result.osm_id,
    osm_type: osmType,
    category: result.category,
    type: result.type,
    housenumber: address.house_number,
    street: address.road,
    postalcode: address.postcode,
    neighbourhood: address.neighbourhood || address.quarter,
    borough: address.suburb || address.city_district || address.borough,
    locality: address.city || address.town || address.village || address.municipality || address.hamlet,
    county: address.county,
    macrocounty: address.state_district,
    region: address.state || address.region || address.province,
    country: address.country,
    country_code: address.country_code,
    country_a: address.country_code ? address.country_code.toUpperCase() : undefined,
    display_name: result.display_name
  }
  properties.label = buildLabel(result, layer, properties)

  const feature = {
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [Number(result.lon), Number(result.lat)]
    },
    properties
  }
  if (Array.isArray(result.boundingbox) && result.boundingbox.length === 4) {
    // Nominatim: [min lat, max lat, min lon, max lon], GeoJSON: [min lon, min lat, max lon, max lat]
    const [minLat, maxLat, minLon, maxLon] = result.boundingbox.map(Number)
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
 * Run a request against the Nominatim API
 * @param {String} url
 * @param {Object} params
 * @param {String} apiKey
 * @returns {Promise<*>}
 */
const request = async (url, params, apiKey) => {
  const headers = { Accept: 'application/json' }
  if (apiKey) {
    headers.Authorization = apiKey
  }
  const response = await fetch(url + httpClient.buildQueryString(params), { headers })
  if (!response.ok) {
    const error = new Error(`Nominatim request failed with status ${response.status}`)
    error.response = response
    throw error
  }
  return response.json()
}

/**
 * Search places by a free text
 * @param {Object} options
 * @param {String} options.apiBaseUrl
 * @param {String} options.endpoint - search endpoint (relative to apiBaseUrl or a full url)
 * @param {String} options.apiKey
 * @param {String} options.text - the search term
 * @param {Number} options.size - max number of results (Nominatim returns at most 40)
 * @param {Array} options.bbox - [[minLat, minLng], [maxLat, maxLng]] to restrict the search to
 * @param {String} options.language - preferred language of the results (e.g. 'de')
 * @returns {Promise<Object>} GeoJSON FeatureCollection
 */
const search = async ({ apiBaseUrl, endpoint, apiKey, text, size = 10, bbox = null, language = null }) => {
  const params = {
    q: text,
    format: 'jsonv2',
    addressdetails: 1,
    limit: Math.max(1, Math.min(Math.round(size), 40)),
    'accept-language': language
  }
  if (Array.isArray(bbox) && bbox.length === 2) {
    const [[minLat, minLng], [maxLat, maxLng]] = bbox
    params.viewbox = [minLng, maxLat, maxLng, minLat].join(',')
    params.bounded = 1
  }
  const results = await request(buildUrl(apiBaseUrl, endpoint), params, apiKey)
  return {
    type: 'FeatureCollection',
    features: Array.isArray(results) ? results.map(resultToFeature) : []
  }
}

/**
 * Find the place at a location
 * @param {Object} options
 * @param {String} options.apiBaseUrl
 * @param {String} options.endpoint - reverse endpoint (relative to apiBaseUrl or a full url)
 * @param {String} options.apiKey
 * @param {Number} options.lat
 * @param {Number} options.lng
 * @param {Number} options.zoom - level of detail (3: country ... 18: building)
 * @param {String} options.language - preferred language of the results (e.g. 'de')
 * @returns {Promise<Object>} GeoJSON FeatureCollection with zero or one feature
 */
const reverse = async ({ apiBaseUrl, endpoint, apiKey, lat, lng, zoom = 18, language = null }) => {
  const params = {
    lat,
    lon: lng,
    zoom,
    format: 'jsonv2',
    addressdetails: 1,
    'accept-language': language
  }
  const result = await request(buildUrl(apiBaseUrl, endpoint), params, apiKey)
  const found = result && !result.error && result.lat !== undefined
  return {
    type: 'FeatureCollection',
    features: found ? [resultToFeature(result)] : []
  }
}

export default {
  search,
  reverse,
  resultToFeature
}
