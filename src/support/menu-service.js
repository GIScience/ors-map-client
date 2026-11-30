import appConfig from '@/config/app-config'
import AppLoader from '@/app-loader'

const options = {
  httpClientOptions: {
    baseURL: appConfig.dataServiceBaseUrl, // String, an empty string is the default,
    getVueInstance: () => {
      return AppLoader.getInstance()
    }
  },
  pk: appConfig.appMenu.menuPrimaryKeyField,
  raw: true // we don't need each menu resource to be converted to a Model (@/core/model), because it is a read-only resource
}

export default menuService
