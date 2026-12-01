/**
 * Button shown in place of the collapsed sidebar.
 * It opens the sidebar (routing form) and flags
 * new route information that is only visible there
 * @listens newInfoAvailable [via EventBus]
 */
import {EventBus} from '@/common/event-bus'

export default {
  data: () => ({
    newInfoAvailable: false
  }),
  computed: {
    showRouteDetailsTooltip () {
      return this.newInfoAvailable && !this.$store.getters.isSidebarVisible
    }
  },
  methods: {
    /**
     * Open the sidebar with the routing form
     */
    openMenu () {
      this.$store.commit('setLeftSideBarIsOpen', true)
      this.newInfoAvailable = false
    },
    /**
     * When there are changes in the route and the sidebar
     * is not open, notify visually that there is new route
     * data that can be seen by opening the sidebar
     * @param {Boolean} available
     */
    onNewInfoAvailable (available) {
      if (!this.$store.getters.isSidebarVisible) {
        this.newInfoAvailable = available
      }
    }
  },
  created () {
    EventBus.$on('newInfoAvailable', this.onNewInfoAvailable)
  },
  unmounted () {
    EventBus.$off('newInfoAvailable', this.onNewInfoAvailable)
  }
}
