import tinyColor2 from 'tinycolor2'
import lzString from 'lz-string'
import lodash from 'lodash'
import appConfig from '@/config/app-config'

const Utils = {

  /**
   * Get a text color that has a good reading contrast
   * for a given background color
   * @param {*} backgroundColor
   * @returns
   */
  contrastingTextColor (backgroundColor) {
    const textColor = tinyColor2(backgroundColor).isLight() ? 'black' : 'white'
    return textColor
  },
  /**
   * Get a hexadecimal RGB representation of decimal (0-255) color values
   * @param red
   * @param green
   * @param blue
   * @returns {string}
   */
  rgbDecimalToHex (red, green, blue) {
    let r = this.decimalToHex(red)
    let g = this.decimalToHex(green)
    let b = this.decimalToHex(blue)
    return '#'+r+g+b
  },
  /**
   * Convert a decimal value to its hexadecimal representation
   * @param decimal
   * @returns {string}
   */
  decimalToHex (decimal) {
    let hex = Number(decimal).toString(16)
    if (hex.length < 2) {
      hex = '0' + hex
    }
    return hex
  },
  /**
   * Blur the active element in order to close
   * the mobile virtual keyboard if it is open
   */
  hideMobileKeyboard () {
    if (Utils.isMobile() && document.activeElement) {
      document.activeElement.blur()
    }
  },

  /**
   * Compare two objects and get the diffs
   * @param {*} a
   * @param {*} b
   * @returns {Object}
   */
  getObjectsDiff(a, b) {
    a = a || {}
    b = b || {}
    const result = {different: [], missing_from_first: [], missing_from_second: []}

    lodash.reduce(a, function (result, value, key) {
      if ( Object.prototype.hasOwnProperty.call(b, key)) {
        if (lodash.isEqual(value, b[key])) {
          return result
        } else {
          if (typeof (a[key]) != typeof ({}) || typeof (b[key]) != typeof ({})) {
            //dead end.
            result.different.push(key)
            return result
          } else {
            const deeper = Utils.getObjectsDiff(a[key], b[key])
            result.different = result.different.concat(lodash.map(deeper.different, (sub_path) => {
              return key + '.' + sub_path
            }))

            result.missing_from_second = result.missing_from_second.concat(lodash.map(deeper.missing_from_second, (sub_path) => {
              return key + '.' + sub_path
            }))

            result.missing_from_first = result.missing_from_first.concat(lodash.map(deeper.missing_from_first, (sub_path) => {
              return key + '.' + sub_path
            }))
            return result
          }
        }
      } else {
        result.missing_from_second.push(key)
        return result
      }
    }, result)

    lodash.reduce(b, function (result, value, key) {
      if (Object.prototype.hasOwnProperty.call(a, key)) {
        return result
      } else {
        result.missing_from_first.push(key)
        return result
      }
    }, result)

    return result
  },

  /**
   * Generates pseudo unique id based in random values and current date time;
   * @return String -  the pseudo unique id
   */
  guid: (prefix) => {
    prefix = prefix ? `${prefix}-` : 'guid-'
    function s4 () {
      return Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1)
    }
    const random = s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4()
    const dateTime = new Date().getTime()
    return `${prefix}${random}-${dateTime}`
  },

  /**
   * Tries to parse a string into a JSON object
   * @param {String} str
   * @returns {Object|false}
   */
  tryParseJson: (str) => {
    if (isNaN(str)) {
      try {
        const obj = JSON.parse(str)
        return obj
      } catch (e) {
        return false
      }
    }
    return false
  },
  /**
   * Determines if the current device is a mobile one
   * @returns {Boolean}
   */
  isMobile () {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    return isMobile
  },
  /**
   * Clone an object
   * @param {*} obj
   * @param {*} intoObj
   * @param {String} type
   * @returns{*}
   */
  clone (obj, intoObj = null, type = null) {
    type = type || Array.isArray(obj) ? 'array' : 'object'

    let clone = intoObj
    if (obj === null) {
      return null
    }
    if (!clone) {
      if (type.toLowerCase() === 'object') {
        clone = {}
      } else if (type.toLowerCase() === 'array') {
        clone = []
      }
    }
    for (const key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue
      if (typeof obj[key] === 'object') {
        const prop = clone[key]
        if (prop !== undefined) {
          clone[key] = Utils.clone(obj[key], prop)
        } else {
          clone[key] = Utils.clone(obj[key], null)
        }
      } else {
        clone[key] = obj[key]
      }
    }
    return clone
  },

  merge (original, changes) {
    let clone = Utils.clone(original)
    let merged = {...clone, ...changes}
    return merged
  },

  /**
   * Compress a text to a unit 8 array
   * @param {*} txt
   */
  compressTxt (txt) {
    const compressed = lzString.compressToUint8Array(txt)
    return compressed
  },
  /**
   * Decompress a text compressed as unit 8 array
   * @param {*} data
   */
  decompressTxt (data) {
    let numericArr = []
    // Make sure that we are processing an array of numbers
    if (typeof data === 'string' && data.indexOf(',') > -1) {
      const arr = data.split(',')
      for (const key in arr) {
        numericArr.push(Number(arr[key]))
      }
    } else {
      numericArr = data
    }
    let decompressed = data
    try {
      decompressed = lzString.decompressFromUint8Array(numericArr)
    } catch (error) {
      console.log('It was not possible to decompress the data')
    }
    return decompressed
  },

  /**
   * Resolve image paths to the actual place where Webpack makes them available,
   * by passing the key from the app config where the path is stored, so paths can be set dynamically
   * @param {string} configKey -
   */
  getImgSrc (configKey) {
    const imgPath = appConfig[configKey]
    return 'static/img/' + imgPath.split('/').pop()
  }
}
export default Utils
