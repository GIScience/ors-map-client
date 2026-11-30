import { createVuetify } from 'vuetify'
import { aliases, md } from 'vuetify/iconsets/md'
import theme from '@/config/theme'
import 'vuetify/styles'

/**
 * Vuetify instance used by the app.
 * Components and directives are imported on demand by vite-plugin-vuetify.
 */
const vuetify = createVuetify({
  theme: {
    // Vuetify follows the OS color scheme by default, the app only supports light
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        // The app theme (src/config/theme.js) also defines the custom `dark` and `neutral` colors
        colors: { ...theme }
      }
    }
  },
  defaults: {
    VTextField: { variant: 'underlined', density: 'compact' },
    VTextarea: { variant: 'underlined', density: 'compact' },
    VSelect: { variant: 'underlined', density: 'compact' },
    VAutocomplete: { variant: 'underlined', density: 'compact' },
    VCheckbox: { color: 'accent' },
    VSwitch: { color: 'accent' },
    // The page itself never scrolls (html has overflow: hidden), and blocking the
    // scroll would also prevent scrolling long dialog contents
    VDialog: { scrollStrategy: 'none' },
    VExpansionPanels: { variant: 'accordion' }
  },
  // Material Icons ligatures, e.g. <v-icon>search</v-icon>
  icons: {
    defaultSet: 'md',
    aliases: { ...aliases, clear: 'clear' },
    sets: { md }
  },
  // The same values are set for the css in src/styles/vuetify-settings.scss
  display: {
    mobileBreakpoint: 'sm',
    thresholds: {
      xs: 0,
      sm: 600,
      md: 960,
      lg: 1264,
      xl: 1904,
      xxl: 2560
    }
  }
})

export default vuetify
