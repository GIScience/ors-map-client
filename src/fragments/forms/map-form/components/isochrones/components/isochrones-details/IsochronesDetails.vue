<template>
  <box background="white" no-shadow>
    <template #header>
      <div>
        <download :download-formats-supported="['json', 'geojson']" :map-view-data="localMapViewData"></download>
        <share :url="shareUrl"></share>
        <print :map-view-data="localMapViewData"></print>
        <h3>{{$t('isochrones.isochrones')}}</h3>
      </div>
    </template>
    <template #content>
      <div>
        <h4>{{$t('isochronesDetails.reachCenters')}}</h4>
        <v-list density="compact" class="centers">
          <template v-for="(place, index) in localMapViewData.places" :key="index">
            <v-expansion-panels style="box-shadow: none;" :model-value="index === 0 ? 0 : null">
              <v-expansion-panel class="polygons-header" :value="0">
                <v-expansion-panel-title>
                  <h5>{{place.placeName}}</h5>
                </v-expansion-panel-title>
                <v-expansion-panel-text>
                <template v-for="(polygon, polygonIndex) in localMapViewData.polygons" :key="polygonIndex">
                  <template v-if="hasAsCenter(place, polygon)">
                    <div style="padding-left:10px">
                      <v-row no-gutters class="action-options-wrapper flex-nowrap">
                        <v-col v-bind="$highResolution ? {lg: 4} : {md: 12}">
                          <v-btn icon variant="text" @click="toggleVisibility(polygonIndex)" class="no-margin"
                            :title="$t('isochronesDetails.toggleVisibility')">
                            <v-icon :color="polygon.properties.visible? 'primary' : 'dark' ">visibility</v-icon>
                          </v-btn>
                          <span class="polygon-area" :style="{background: polygon.properties.color}">
                            <b style="font-size:11px" :style="{color: polygonAreaTextColor(polygon.properties.color)}">{{polygon.properties.label.replace('Polygon', '')}}</b>
                          </span>
                        </v-col>
                         <v-col lg="3">
                           <template v-if="polygon.properties.total_pop !== null">
                             <div style="font-size:12px">
                              <span >{{$t('global.population')}}</span> <br/> <span>{{polygon.properties.total_pop}}</span>
                             </div>
                           </template>
                        </v-col>
                         <v-spacer></v-spacer>
                        <v-col md="5" v-if="$highResolution">
                          <v-slider class="polygon-opacity-slider" :min="0" :max="1"
                            prepend-icon="opacity"
                            :thumb-size="24"
                            thumb-label="always"
                            hide-details
                            v-model="polygon.properties.fillOpacity" label="" :title="$t('isochronesDetails.opacity')"
                            @end="polygonOpacityChanged(polygonIndex)" :step="0.1">
                          </v-slider>
                          <br/>
                        </v-col>
                      </v-row>
                    </div>
                  </template>
                </template>
                <br />
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </template>
        </v-list>
      </div>
    </template>
  </box>
</template>
<script src="./isochrones-details.js"></script>
<style scoped src="./isochrones-details.css"></style>
