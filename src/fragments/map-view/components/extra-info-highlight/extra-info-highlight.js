import routeData from '@/support/map-data-services/ors-response-data-extractors/route-data'
import { LPolyline, LTooltip } from '@vue-leaflet/vue-leaflet'

export default {
  props: {
    polylineData: {
      required: true,
      type: Array
    },
    extraInfo: {
      required: true,
      type: Object
    }
  },
  data () {
    return {
      highlightedPolyline: null
    }
  },
  components: {
    LPolyline,
    LTooltip
  },
  computed: {
    highlightedPolylines () {
      if (this.highlightedPolyline) {
        return this.highlightedPolyline
      }
    }
  },
  methods: {
    buildHighlightedPolyline () {
      if (this.polylineData) {
        this.highlightedPolyline = routeData.buildHighlightedPolylines(this.polylineData, this.extraInfo)
      }
    },
    removeHighlightedSegments () {
      this.highlightedPolyline = null
      this.$emit('closed')
    }
  },
  watch: {
    extraInfo: {
      handler: function () {
        this.buildHighlightedPolyline()
      },
      deep: true
    },
    '$route' () {
      this.removeHighlightedSegments()
    }
  },

  created () {
    this.buildHighlightedPolyline()
    this.$emit('beforeOpen')
  }
}
