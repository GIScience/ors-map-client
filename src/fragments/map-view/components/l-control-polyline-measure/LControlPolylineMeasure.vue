<template>
  <div style="display: none;"></div>
</template>

<script>
/**
 * Leaflet.PolylineMeasure control as Vue component
 */
import Leaflet from 'leaflet'
import 'leaflet.polylinemeasure'
import 'leaflet.polylinemeasure/Leaflet.PolylineMeasure.css'

export default {
  name: 'l-control-polyline-measure',
  props: {
    map: {
      type: Object,
      required: true
    },
    options: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      control: null
    }
  },
  methods: {
    addControl () {
      this.removeControl()
      this.control = Leaflet.control.polylineMeasure({ ...this.options })
      this.control.addTo(this.map)
    },
    removeControl () {
      if (this.control) {
        this.control.remove()
        this.control = null
      }
    }
  },
  watch: {
    options: {
      handler () {
        this.addControl()
      },
      deep: true
    }
  },
  mounted () {
    this.addControl()
  },
  beforeUnmount () {
    this.removeControl()
  }
}
</script>
