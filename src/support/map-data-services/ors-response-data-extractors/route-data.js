
const routeData = {
  /**
   * Build an array of polylines based on extra info data that contains
   * route intervals and the color that each segment must be highlighted with
   * @param {*} polyLineData
   * @param {*} extraInfo
   * @returns {Array} of polylinesHighlighted
   */
  buildHighlightedPolylines: (polyLineData, extraInfo) => {
    if (polyLineData && extraInfo) {
      const polylinesHighlighted = []

      // Build the sections
      // Each section contains a label, a color and
      // may contain multiple polylines
      for (const section of extraInfo.sections) {
        const polylineHighlighted = {
          label: section.label,
          color: section.color,
          polylines: [] // It starts empty and will be populated below
        }
        // Use the intervals data to extract the
        // polyline data for the given interval
        for (const interval of section.intervals) {
          // since we are getting items from an array
          // starting with the index 0, the amount of
          // items is the final position + 1
          const amountOfItems = interval[1] +1
          const segment = polyLineData.slice(interval[0], amountOfItems)
          polylineHighlighted.polylines.push(segment)
        }
        if (polylineHighlighted.polylines.length > 0) {
          polylinesHighlighted.push(polylineHighlighted)
        }
      }
      return polylinesHighlighted
    }
  },

  /**
   * Get the response data source type based on the endpoint
   * @param {String} endpoint
   * @returns {String}  response source type
   */
  getSourceType (endpoint) {
    switch (endpoint) {
      case '/directions':
        return 'directionsJSON'
      case '/isochrones':
        return 'isochrones'
    }
  }
}
export default routeData
