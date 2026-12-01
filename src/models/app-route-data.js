/**
 * AppRouteData class
 */
class AppRouteData {
  /**
   * Constructor
   * @param {*} places
   * @param {*} options
   */
  constructor (places = [], options = { fitBounds: true }) {
    this.places = places
    this.options = options
  }
}
// export the AppRouteData class
export default AppRouteData
