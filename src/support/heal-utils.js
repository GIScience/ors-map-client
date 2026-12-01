import orsDictionary from '@/resources/ors-dictionary'
import appConfig from '@/config/app-config'
import lodash from 'lodash'

function getExtraValueLabel(extraKey, value, $tm) {
  let dict = orsDictionary
  if (dict[extraKey] && dict[extraKey][value]) {
    const key = dict[extraKey][value]

    const labels = $tm('orsDictionary')
    if (labels[key]) {
      return labels[key]
    }
    return key
  }
  return value
}

function colorValue(extraKey, index, value = null) {
  let dict = orsDictionary
  let color
  if (value !== null) {
    color = dict.colors[extraKey][value]
  } else {
    color = dict.colors[extraKey][index]
  }

  return color
}

/**
 * @param {Array} values
 * @param {String} extraKey
 * @param {Number} index
 * @param {*} value
 * @param {Function} $tm - function that returns translation objects, like the component's $tm
 */
export function buildExtraHighlightPolylineData(values, extraKey, index, value, $tm) {
  const color = colorValue(extraKey, index, value)
  const label = getExtraValueLabel(extraKey, value, $tm).toLowerCase()
  // Values contains an array with the following data:
  // a) position `zero` - the starting index on the route polyline array of
  // where the given extra info starts
  // b) position `1` - the final index on the route polyline array where the
  // given extra info ends.
  // c) position 2 - the value that represents the extra info to be
  // shown on over the route. For example, steepness

  // As some extra info may be present in several non-continuous
  // segments we must get the intervals where the value matches
  // so that we show only the extra info wth the value selected by the user
  const intervals = lodash.filter(values, (v) => {
    return v[2] === value
  })
  return {
    intervals,
    color,
    label
  }
}

export function monthToDOY(month) {
  const monthMap = {
    4: 141,
    5: 172,
    6: 202,
    7: 233
  }
  if (month < 4) return monthMap[4]
  else if (month > 7) return monthMap[7]
  else return monthMap[month]
}


export const timesOfTheDay = [
  {
    label: 'morning',
    value: 9
  },
  {
    label: 'noon',
    value: 12
  },
  {
    label: 'afternoon',
    value: 15
  },
  {
    label: 'evening',
    value: 18
  }
]

export function getTimeOfDay(hour, minute) {
  // Function to determine the time of the day
  const totalMinutes = hour * 60 + minute

  if (totalMinutes >= 0 && totalMinutes <= 11 * 60 + 30) {
    return timesOfTheDay[0].value // Morning
  } else if (totalMinutes <= 14 * 60 + 30) {
    return timesOfTheDay[1].value // Noon
  } else if (totalMinutes <= 17 * 60 + 30) {
    return timesOfTheDay[2].value // Afternoon
  } else {
    return timesOfTheDay[3].value // Evening
  }
}

function urlQueryParams() {
  const hashQuery = window.location.hash.split('?')[1] || ''
  const params = new URLSearchParams(window.location.search)
  new URLSearchParams(hashQuery).forEach((value, key) => params.set(key, value))
  return params
}

export function getRegionFromUrl() {
  const params = urlQueryParams()
  return {
    country: params.get('country') || appConfig.defaultCountry,
    state: params.get('state') || appConfig.defaultState,
    city: params.get('city') || appConfig.defaultCity
  }
}
