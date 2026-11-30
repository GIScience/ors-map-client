import js from '@eslint/js'
import globals from 'globals'
import pluginVue from 'eslint-plugin-vue'
import pluginVuetify from 'eslint-plugin-vuetify'
import pluginCypress from 'eslint-plugin-cypress'

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'src/ors-js/**', 'public/**']
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  // The vuetify flat configs register their own copy of eslint-plugin-vue,
  // so only the vuetify plugin and its rules are used here
  {
    files: ['**/*.vue'],
    plugins: { vuetify: pluginVuetify },
    rules: {
      ...pluginVuetify.configs.base.rules,
      ...pluginVuetify.configs.recommended.rules,
      ...pluginVuetify.configs['recommended-v4'].rules
    }
  },
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser
      }
    },
    rules: {
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      indent: ['error', 2, { SwitchCase: 1 }],
      'linebreak-style': ['error', 'unix'],
      quotes: ['error', 'single'],
      semi: ['error', 'never'],
      // the components are named by their file names (e.g. Box.vue, Header.vue)
      'vue/multi-word-component-names': 'off',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
      'no-useless-assignment': 'off'
    }
  },
  {
    files: ['cypress/**/*.js', 'src/**/*.cy.js'],
    ...pluginCypress.configs.recommended,
    rules: {
      ...pluginCypress.configs.recommended.rules,
      // the specs compare with long literal coordinates
      'no-loss-of-precision': 'off'
    },
    languageOptions: {
      ...pluginCypress.configs.recommended.languageOptions,
      globals: {
        ...globals.browser,
        ...globals.mocha,
        ...(pluginCypress.configs.recommended.languageOptions || {}).globals
      }
    }
  },
  {
    files: ['*.config.js'],
    languageOptions: {
      globals: {
        ...globals.node
      }
    }
  }
]
