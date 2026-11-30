import { defineConfig } from 'cypress'

export default defineConfig({
  projectId: '2npvgh',
  video: false,
  e2e: {
    specPattern: 'cypress/e2e/*.{cy,spec}.{js,jsx,ts,tsx}',
    baseUrl: 'http://localhost:8080'
  },
  component: {
    devServer: {
      framework: 'vue',
      bundler: 'vite'
    },
    specPattern: 'src/**/*.cy.{js,jsx,ts,tsx}'
  }
})
