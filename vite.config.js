import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))

/**
 * Values injected into the app at build time (see src/support/app-env.js).
 * They are read from the process environment
 * (the `.env` file is intentionally not loaded, see `envDir` below).
 */
const appEnv = {
  PACKAGE_JSON: { version: packageJson.version },
  ORSKEY: process.env.ORSKEY,
  BITLYLOGIN: process.env.BITLYLOGIN,
  BITLYAPIKEY: process.env.BITLYAPIKEY
}

export default defineConfig({
  plugins: [
    vue({ template: { compilerOptions: { whitespace: 'preserve' } } }),
    vuetify({
      // the app has its own v-click-outside directive (src/directives/click-outside.js)
      autoImport: { ignore: ['ClickOutside'] },
      styles: { configFile: 'src/styles/vuetify-settings.scss' }
    })
  ],
  // secrets come from the process environment only
  envDir: false,
  define: {
    __APP_ENV__: JSON.stringify(appEnv)
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      fixtures: fileURLToPath(new URL('./cypress/fixtures', import.meta.url))
    },
    extensions: ['.mjs', '.js', '.json', '.vue']
  },
  server: {
    port: 8080,
    strictPort: true
  },
  preview: {
    port: 8080,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'static',
    sourcemap: true,
    chunkSizeWarningLimit: 2000
  }
})
