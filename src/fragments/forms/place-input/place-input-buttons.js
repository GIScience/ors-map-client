/**
 * Determines if the button to pick a place on the map is appended to a place input
 * @param {Object} options
 * @returns {Boolean}
 */
export const hasMapAppendBtn = ({lowResolution, place}) => {
  return lowResolution || place.isEmpty()
}

/**
 * Determines if the place input buttons are collapsed into a floating menu
 * @param {Object} options
 * @returns {Boolean}
 */
export const isPlaceMenuAvailable = ({lowResolution, single, removable, switchCoords}) => {
  return lowResolution && !single && (removable || switchCoords)
}

/**
 * Return the quantity of icon buttons rendered next to a place input
 * @param {Object} options
 * @returns {Integer}
 */
export const countIconButtons = ({lowResolution, single, removable, switchCoords, directions}) => {
  if (isPlaceMenuAvailable({lowResolution, single, removable, switchCoords})) {
    return 1
  }
  return [removable, switchCoords, directions].filter(Boolean).length
}
