/**
 * Small fetch based http helpers used by the app's read-only data services
 */

/**
 * Join a base url and an endpoint, avoiding double or missing slashes
 * @param {String} baseUrl
 * @param {String} endpoint
 * @returns {String}
 */
const joinUrl = (baseUrl, endpoint) => {
  if (!baseUrl) {
    return endpoint
  }
  return `${baseUrl.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`
}

/**
 * Build the url query string, skipping undefined and null values
 * @param {Object} params
 * @returns {String}
 */
const buildQueryString = (params = {}) => {
  const searchParams = new URLSearchParams()
  for (const key in params) {
    const value = params[key]
    if (value !== undefined && value !== null) {
      searchParams.append(key, value)
    }
  }
  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

export default {
  joinUrl,
  buildQueryString
}
