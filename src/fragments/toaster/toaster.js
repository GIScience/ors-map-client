import {EventBus} from '@/common/event-bus'

export default {
  data () {
    return {
      visible: false,
      snackbarY: 'top',
      snackbarX: 'right',
      snackbarMode: '',
      snackbarTimeout: 6000,
      snackbarText: null,
      snackbarTheme: null,
      render: true
    }
  },
  methods: {
    show (snack) {
      this.snackbarText = snack.message
      this.snackbarTheme = snack.theme

      if (snack.options) {
        this.snackbarY = snack.options.y || this.snackbarY
        this.snackbarX = snack.options.x || this.snackbarX
        this.snackbarMode = snack.options.mode || this.snackbarMode
        if (snack.options.timeout !== undefined && snack.options.timeout !== null) {
          this.snackbarTimeout = snack.options.timeout
        }
      }

      // Restart the timeout if it was already visible
      // after a while so that the computed timeout
      // is read by the component before we run the
      // component setTimeout
      if (this.visible) {
        this.visible = false
        this.$nextTick(() => {
          this.visible = true
        })
      } else {
        this.visible = true
      }
    },
    clicked (event) {
      this.visible = false
      event.preventDefault()
      event.stopPropagation()
    },
    hide () {
      this.visible = false
    }
  },
  computed: {
    timeout () {
      // A timeout of 0 means that the toaster stays open until it is closed,
      // which Vuetify expresses by -1
      return Number(this.snackbarTimeout) === 0 ? -1 : this.snackbarTimeout
    },
    location () {
      const y = this.top ? 'top' : 'bottom'
      const x = this.snackbarX === 'left' || this.snackbarX === 'right' ? this.snackbarX : 'center'
      return `${y} ${x}`
    },
    top () {
      return this.snackbarY === 'top' && this.$highResolution
    },
    bottom () {
      return this.snackbarY === 'bottom' || this.$mdAndDownResolution
    }
  },
  created () {
    EventBus.$on('showSnack', (snack) => {
      this.show(snack)
    })
    EventBus.$on('hideSnack', () => {
      this.hide()
    })
  }
}
