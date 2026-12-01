// Geocoding (search, autocomplete and reverse) uses the HeiGIT Nominatim API.
// Full urls are used, so it does not depend on the `apiBaseUrl` map setting
const nominatimApiUrl = 'https://api.heigit.org/nominatim/v1'

const constants = {
  apiVersion: '5.0',
  orsPublicHost: 'https://maps.openrouteservice.org',
  orsApiRequestTimeout: 60000,
  endpoints: {
    directions: 'directions',
    isochrones: 'isochrones',
    geocodeSearch: `${nominatimApiUrl}/search`,
    autocomplete: `${nominatimApiUrl}/search`,
    reverseGeocode: `${nominatimApiUrl}/reverse`
  },
  avoidPolygonsFilterName: 'avoid_polygons',
  avoidPolygonsOptionsPath: 'options.options.avoid_polygons',
  profileFilterName: 'profile',
  responseErrorCodePath: 'response.error.code',
  dataOrigins: {
    directions: '/directions',
    isochrones: '/isochrones',
    fileImporter: 'fileImporter'
  },
  modes: {
    directions: 'directions',
    place: 'place',
    isochrones: 'isochrones',
    pageNotFound: 'pageNotFound'
  },
  importableModes: {
    directions: 'directions',
    isochrones: 'isochrones'
  },
  services: {
    directions: 'directions',
    autocomplete: 'autocomplete',
    reverseGeocode: 'reverseGeocode',
    isochrones: 'isochrones'
  },
  filterTypes: {
    wrapper: 'wrapper',
    array: 'array',
    string: 'string',
    steps: 'steps',
    boolean: 'boolean'
  },
  extraInfos: {
    surface: 'surface',
    steepness: 'steepness',
    waytype: 'waytype',
    suitability: 'suitability',
    waycategory: 'waycategory',
    tollways: 'tollways',
    traildifficulty: 'traildifficulty',
    osmid: 'osmid',
    roadaccessrestrictions: 'roadaccessrestrictions',
    countryinfo: 'countryinfo',
    green: 'green',
    noise: 'noise',
    csv: 'csv'
  },
  orsKmlDocumentDescription: 'ORS route file',
  alternativeRouteColor: '#6E6E6E',
  mapViewElementId: 'map-view',
  links: {
    source: 'https://github.com/GIScience/ors-map-client',
    forum: 'https://ask.openrouteservice.org/c/maps/20',
    newIssue: 'https://github.com/GIScience/ors-map-client/issues/new',
    termsOfService: 'https://openrouteservice.org/terms-of-service',
    privacyPolicy: 'https://openrouteservice.org/privacy-policy/',
    donate: 'https://openrouteservice.org/donations/',
    ghsl: 'https://ghsl.jrc.ec.europa.eu/about.php',
    heigit: 'https://heigit.org',
    osm: 'https://osm.org',
    disaster: 'https://disaster.openrouteservice.org',
    ors: 'https://openrouteservice.org'
  }
}

export default constants
