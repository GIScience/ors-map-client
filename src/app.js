import Sidebar from '@/fragments/sidebar/Sidebar'
import Toaster from '@/fragments/toaster/Toaster'
import Confirm from '@/fragments/dialogs/confirm/Confirm'
import Info from '@/fragments/dialogs/info/Info'
import MainMenu from '@/common/main-menu'
import utils from '@/support/utils'
import {EventBus} from '@/common/event-bus'

export default {
  data () {
    return {
      title: '',
      showLoading: false
    }
  },
  name: 'ORSWebClientApp',
  components: {
    appSidebar: Sidebar,
    appToaster: Toaster,
    appConfirm: Confirm,
    appInfo: Info
  },
  created () {
    // Register the listener for the showLoading and titleChanged events
    EventBus.$on('showLoading', (value) => {
      this.showLoading = value
    })
    EventBus.$on('titleChanged', (title) => {
      this.title = title
    })
    const favIcon = document.getElementById('favIcon')
    favIcon.href = utils.getImgSrc('favIcon')
  },
  mounted() {
    EventBus.$on('appLoaded', () => {
      MainMenu.adjustMenu()
    })
  },
}
