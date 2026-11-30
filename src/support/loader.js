/**
 * Helper to load the default exports of modules collected
 * with Vite's `import.meta.glob(pattern, { eager: true })`
 */
const loader = {
  /**
   * Get the default exports of the eagerly loaded glob modules
   * @param {Object} globModules - result of import.meta.glob(..., { eager: true })
   * @param {Boolean} namedKey - return an object keyed by a safe file path key instead of an array
   * @param {String} baseDir - directory the glob is relative to (e.g. '/src/pages/'), the keys are relative to it
   * @returns {Array|Object}
   */
  load: function (globModules, namedKey, baseDir = '/src/') {
    const defaultExports = namedKey === true ? {} : []

    for (const path in globModules) {
      const module = globModules[path]
      if (namedKey === true) {
        defaultExports[buildSafeKey(path, baseDir)] = module.default
      } else {
        defaultExports.push(module.default)
      }
    }
    return defaultExports
  }
}

/**
 * Build a safe key from the module path, considering that the file path can contain dots and slashes.
 * The path is first made relative to the base dir (`./sub-dir/file.js`),
 * as e.g. the store module names are derived from the keys
 * @param {String} path
 * @param {String} baseDir
 * @returns {String}
 */
const buildSafeKey = (path, baseDir) => {
  const baseIndex = path.indexOf(baseDir)
  const relativePath = baseIndex > -1 ? './' + path.substring(baseIndex + baseDir.length) : path
  return relativePath.split('.').join('_').replace(/\//g, '_')
}

export default loader
