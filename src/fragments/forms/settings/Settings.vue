<template>
  <v-container fluid>
    <v-form @keyup.enter="saveAll">
      <v-slide-y-transition mode="out-in">
        <div>
          <br>
          <v-expansion-panels :model-value="0">
            <v-expansion-panel class="panel-content" style="background: transparent;">
              <v-expansion-panel-title>
                <h4>{{$t('settings.language')}}</h4>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-list>
                  <v-list density="compact">
                    <div style="padding:0 0 0 10px">
                      <v-row no-gutters>
                        <v-spacer></v-spacer>
                        <v-col sm="6">
                          <v-select :label="$t('settings.appLocale')" :items="appLocales" item-title="text"
                            v-model="mapSettingsTransient.locale"></v-select>
                        </v-col>
                        <v-col sm="6">
                          <v-select :label="$t('settings.unit')" :items="availableUnits" item-title="text"
                            v-model="mapSettingsTransient.unit"></v-select>
                        </v-col>
                      </v-row>
                      <v-row no-gutters>
                        <v-spacer></v-spacer>
                        <v-col sm="6">
                          <v-select :label="$t('settings.routeInstructions')" :items="routingLocales" item-title="text"
                            v-model="mapSettingsTransient.routingInstructionsLocale"></v-select>
                        </v-col>
                        <v-col sm="6">
                          <v-select :label="$t('settings.areaUnit')" :items="availableAreaUnits" item-title="text"
                            v-model="mapSettingsTransient.areaUnit"></v-select>
                        </v-col>
                      </v-row>
                    </div>
                  </v-list>
                </v-list>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <br>
          <v-expansion-panels>
            <v-expansion-panel class="panel-content" style="background: transparent;">
              <v-expansion-panel-title>
                <h4>{{$t('settings.mapSettings')}}</h4>
              </v-expansion-panel-title>
              <v-expansion-panel-text>
                <v-list density="compact">
                  <v-container fluid style="padding-top: 0;padding-bottom: 0">
                    <h4>{{$t('settings.mapViewOptions')}}</h4>
                    <v-checkbox class="pt-0 top-0" v-model="mapSettingsTransient.alwaysFitBounds"
                      :label="$t('settings.alwaysFitBounds')"></v-checkbox>
                    <v-checkbox class="pt-0 top-0" v-model="mapSettingsTransient.prioritizeSearchingForNearbyPlaces"
                      :label="$t('settings.prioritizeSearchingForNearbyPlaces')"></v-checkbox>
                    <v-select :label="$t('settings.defaultTilesProvider')" :items="availableTileServices" item-title="text"
                      v-model="mapSettingsTransient.defaultTilesProvider"></v-select>
                  </v-container>
                </v-list>
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
          <br>
          <v-row no-gutters :class="{'flex-nowrap': !$lowResolution}">
            <v-col>
              <v-checkbox v-model="mapSettingsTransient.saveToLocalStorage" :label="$t('settings.saveToLocalStorage')">
              </v-checkbox>
            </v-col>
            <v-col>
              <v-checkbox v-model="resetShownOnceTooltips" :label="$t('settings.resetShownOnceTooltips')"></v-checkbox>
            </v-col>
          </v-row>
          <v-row no-gutters :class="{'flex-nowrap': !$lowResolution}">
            <v-spacer class="hidden-md-and-down"></v-spacer>
            <v-col class="text-right" cols="12" sm="5" md="7" :class="{'ml-2': $lowResolution, 'mb-2': $lowResolution}">
              <v-btn :block="$lowResolution" color="primary" :title="$t('settings.restoreDefaults')"
                @click="restoreDefaultMapSettings">{{$t('settings.restoreDefaults')}}</v-btn>
            </v-col>
            <v-col class="text-right" cols="12" sm="3" md="3" :class="{'ml-2': $lowResolution}">
              <v-btn :block="$lowResolution" color="primary" :title="$t('global.save')" @click="saveAll">
                {{$t('global.save')}}</v-btn>
            </v-col>
          </v-row>
          <br>
        </div>
      </v-slide-y-transition>
    </v-form>
  </v-container>
</template>

<script src="./settings.js"></script>
<style scoped src="./settings.css"></style>
