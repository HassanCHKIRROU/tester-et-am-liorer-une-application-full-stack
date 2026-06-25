import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4200',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
    downloadsFolder: 'cypress/downloads',
    chromeWebSecurity: false,
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 30000,
    pageLoadTimeout: 60000,
    video: false,
    screenshotOnRunFailure: true,
    trashAssetsBeforeRuns: true,
    retries: {
      runMode: 1,
      openMode: 0
    },
    setupNodeEvents(on, config) {

      require('@cypress/code-coverage/task')(on, config);
      

      return config;
    },
  },

env: {
    codeCoverage: {
      url: 'http://localhost:4200/__coverage__',
      exclude: [
        'cypress/**/*.*',
        '**/*.spec.ts',
        '**/*.test.ts',
        '**/*.cy.ts'
      ]
    }
  }

});