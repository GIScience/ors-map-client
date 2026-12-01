import MapViewData from '@/models/map-view-data'
import lodash from 'lodash'

export default {
  data: () => ({
    isDownloadModalOpen: false,
    downloadFileName: null,
    downloadFormat: null,
    defaultDownloadName: 'ors-route'
  }),
  props: {
    mapViewData: {
      Type: MapViewData,
      Required: true
    },
    downloadFormatsSupported: {
      Type: Array,
      default: function () {
        return ['json', 'geojson']
      }
    }
  },
  computed: {
    downloadFormats () {
      return [
        { text: 'ORS JSON', value: 'json', ext: 'json' },
        { text: 'GeoJSON', value: 'geojson', ext: 'json' }
      ]
    },
    availableDownloadFormats () {
      const context = this
      const available = lodash.filter(this.downloadFormats, (f) => {
        return context.downloadFormatsSupported.includes(f.value)
      })
      return available
    }
  },
  methods: {
    /**
     * Set the default filename and format and open the download modal
     */
    openDownload () {
      this.downloadFileName = this.defaultDownloadName
      this.downloadFormat = this.downloadFormats[0].value
      this.isDownloadModalOpen = true
    },
    /**
     * Close the download modal
     * @emits downloadClosed
     */
    closeDownload () {
      this.isDownloadModalOpen = false
      this.$emit('downloadClosed')
    },
    /**
     * Build the string download content and force a native browser download
     */
    download () {
      const context = this

      this.showInfo(this.$t('download.preparingDownload'), { timeout: 0 })
      this.buildContent().then((content) => {
        // The way to force a native browser download of a string is by
        // creating a hidden anchor and setting its href as a data text
        const anchor = document.createElement('a')
        anchor.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(content)

        // Check if it has reached the max length
        if (anchor.href.length > 2097152) {
          context.showError(context.$t('download.fileTooBigToBeDownloaded'), { timeout: 2000 })
        } else {
          // Set the filename
          const timestamp = new Date().getTime()
          const format = lodash.find(context.downloadFormats, (df) => { return df.value === context.downloadFormat })
          // If the file has the default name, add a unique timestamp
          if (context.downloadFileName === context.defaultDownloadName) {
            anchor.download = `${context.downloadFileName}_${timestamp}.${format.ext}`
          } else {
            anchor.download = `${context.downloadFileName}.${format.ext}`
          }

          // Fire the download by triggering a click on the hidden anchor
          //document.body.appendChild(anchor)
          context.$refs.downloadContainer.appendChild(anchor)
          anchor.click()
          anchor.remove()
          context.showSuccess(context.$t('download.fileReady'), { timeout: 2000 })
          context.closeDownload()
        }
      }).catch(error => {
        console.error(error)
        context.showError(context.$t('download.errorPreparingFile'), { timeout: 2000 })
      })
    },
    /**
     * Build the content to be downloaded according the format selected
     * @returns {Promise}
     */
    buildContent () {
      let jsonData
      const context = this
      return new Promise((resolve, reject) => {
        try {
          if (context.downloadFormat === 'json') {
            // Get the ORS mapViewData model and stringify it
            const orsJSONStr = JSON.stringify(context.mapViewData)
            resolve(orsJSONStr)
          } else if (context.downloadFormat === 'geojson') {
            jsonData = context.mapViewData.getGeoJson()
            const jsonStr = JSON.stringify(jsonData)
            resolve(jsonStr)
          }
        } catch (error) {
          reject(error)
        }
      })
    }
  }
}
