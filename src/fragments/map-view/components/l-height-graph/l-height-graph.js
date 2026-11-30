/**
 * Leaflet height graph control (leaflet.heightgraph) as Vue component.
 * @emits closed when the graph close button is clicked
 */
import * as parsers from './height-graph-parsers'
import Leaflet from 'leaflet'
import 'leaflet.heightgraph'
import 'leaflet.heightgraph/dist/L.Control.Heightgraph.min.css'

const BREAKPOINTS_ORDER = ['xs', 'sm', 'md', 'lg', 'xl']

export default {
  name: 'l-height-graph',
  emits: ['closed'],
  props: {
    map: {
      type: Object,
      required: true
    },
    position: {
      type: String,
      default: undefined
    },
    expand: {
      type: Boolean,
      default: undefined
    },
    data: {
      type: [Object, Array],
      default: () => []
    },
    options: {
      type: Object,
      default: () => ({})
    },
    // Width of the graph in columns (of 12) of the map width
    // per breakpoint, like {sm: 11, lg: 8}
    cols: {
      type: Object,
      default: () => ({})
    }
  },
  data () {
    return {
      isOpen: false,
      hgInstance: null,
      defaultParser: 'geoJson',
      defaultPosition: 'bottomright',
      addDataDebounceTimeoutId: null
    }
  },
  computed: {
    optionsGetter () {
      const options = { ...(this.options || {}) }
      options.width = options.width || this.getWidth()
      options.parser = options.parser || this.defaultParser
      options.position = options.position || this.defaultPosition
      return options
    }
  },
  methods: {
    /**
     * Create the control, add the data, add it to
     * the map and set the close button watcher
     */
    loadData () {
      const heightGraphOptions = this.buildHeightGraphOptions()
      this.hgInstance = Leaflet.control.heightgraph(heightGraphOptions)
      this.hgInstance.addTo(this.map)
      this.isOpen = true
      this.addData(this.data)
      this.watchCloseClick()
    },
    /**
     * Remove the control from the map
     */
    removeControl () {
      if (this.hgInstance) {
        this.hgInstance.remove()
        this.hgInstance = null
      }
      this.isOpen = false
    },
    /**
     * Add data to the control (debounced)
     * @param {Object} data
     */
    addData (data) {
      clearTimeout(this.addDataDebounceTimeoutId)
      this.addDataDebounceTimeoutId = setTimeout(() => {
        if (!this.hgInstance) {
          return
        }
        const parserName = this.optionsGetter.parser
        const parser = parsers[parserName] || parsers.noParser
        try {
          this.hgInstance.addData(parser(data))
        } catch (e) {
          console.error(`Unable to parse data using ${parserName} parser \n ${e.message}`)
        }
      }, 200)
    },
    /**
     * When the window size changes update the control size
     */
    updateSize () {
      if (this.isOpen && this.hgInstance) {
        this.hgInstance.resize({ width: this.getWidth(), height: this.optionsGetter.height })
      }
    },
    /**
     * Get the width that must be used to render the control
     * @returns {Number}
     */
    getWidth () {
      const container = this.map ? this.map.getContainer() : null
      const parentWidth = container ? container.clientWidth : window.innerWidth
      const cols = this.getColsForBreakpoint(this.getViewBreakpoint())
      if (cols) {
        return (parentWidth / 12) * cols * 0.98 // make sure there is a little space on the sides
      }
      return parentWidth * 0.98
    },
    /**
     * Get the columns for the breakpoint or the closest smaller breakpoint defined
     * @param {String} breakpoint
     * @returns {Number|null}
     */
    getColsForBreakpoint (breakpoint) {
      let index = BREAKPOINTS_ORDER.indexOf(breakpoint)
      while (index >= 0) {
        const cols = this.cols[BREAKPOINTS_ORDER[index]]
        if (cols) {
          return cols
        }
        index--
      }
      return null
    },
    /**
     * Get the current view breakpoint
     * @returns {String}
     */
    getViewBreakpoint () {
      const width = window.innerWidth
      if (width < 600) return 'xs'
      if (width < 960) return 'sm'
      if (width < 1264) return 'md'
      return 'xl'
    },
    /**
     * Build the options object expected by leaflet.heightgraph
     * @returns {Object}
     */
    buildHeightGraphOptions () {
      return {
        ...this.optionsGetter,
        ...(this.position && { position: this.position }),
        ...(this.expand && { expand: this.expand })
      }
    },
    /**
     * Emit `closed` when the graph close button is clicked
     * @emits closed
     */
    watchCloseClick () {
      if (this.hgInstance && this.isOpen) {
        const closeAnchor = this.map.getContainer().querySelector('.heightgraph-close-icon')
        if (closeAnchor) {
          closeAnchor.onclick = () => {
            this.removeControl()
            this.$emit('closed')
          }
        }
      }
    }
  },
  mounted () {
    this.loadData()
    window.addEventListener('resize', this.updateSize)
  },
  beforeUnmount () {
    clearTimeout(this.addDataDebounceTimeoutId)
    window.removeEventListener('resize', this.updateSize)
    this.removeControl()
  },
  watch: {
    data: {
      handler (newVal) {
        this.$nextTick(() => {
          this.addData(newVal)
        })
      },
      deep: true
    },
    options: {
      handler () {
        this.removeControl()
        setTimeout(() => {
          this.loadData()
        }, 100)
      },
      deep: true
    }
  }
}
