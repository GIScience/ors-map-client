/* global __APP_ENV__ */

/**
 * Build time values injected by Vite (see `define` in vite.config.js):
 * the package version and the optional ORSKEY, BITLYLOGIN and BITLYAPIKEY
 * environment variables.
 */
const appEnv = typeof __APP_ENV__ !== 'undefined' ? __APP_ENV__ : {}

export default {
  version: appEnv.PACKAGE_JSON ? appEnv.PACKAGE_JSON.version : '',
  orsKey: appEnv.ORSKEY,
  bitlyLogin: appEnv.BITLYLOGIN,
  bitlyApiKey: appEnv.BITLYAPIKEY
}
