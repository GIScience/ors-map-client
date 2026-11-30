<template>
<div>

  <box background="white" v-if="hasRoutes" custom-class="expansion-box" no-shadow>
    <template #header>
      <div>
        <h4>{{ $t('routeDetails.legend') }}</h4>
        <div class="legend">
          <div class="flex-row"><span class="legend-box" :style="{backgroundColor: orsDictionary.colors.csv[0]}"/> {{ $t('routeDetails.legendLow') }}</div>
          <div class="flex-row"><span class="legend-box" :style="{backgroundColor: orsDictionary.colors.csv[1]}"/> {{ $t('routeDetails.legendMid') }}</div>
          <div class="flex-row"><span class="legend-box" :style="{backgroundColor: orsDictionary.colors.csv[2]}"/> {{ $t('routeDetails.legendHigh') }}</div>
        </div>
      </div>
    </template>
    <template #content>
    <v-expansion-panels class="no-shadow" v-if="hasRoutes" multiple :model-value="parsedRoutes.map((_, index) => index)">
      <v-expansion-panel style="background: transparent;" class="routes-header" :key="routeIndex" :value="routeIndex" v-for="(route, routeIndex) in parsedRoutes">
        <v-expansion-panel-title>
          <div style="display:flex; flex: 1 1 auto; align-items: center; justify-content: space-between;">
            <h4 >{{ routeIndex === 0 ? $t('routeDetails.heatRoute') : $t('routeDetails.fastestRoute') }}
              ({{ route.summary.distance }})</h4>
              <v-btn icon variant="text"  v-if="parsedRoutes.length> 1" :title="routeIndex === $store.getters.activeRouteIndex? $t('routeDetails.selectedRoute') : $t('routeDetails.selectRoute')">
                <v-icon @click.stop="changeActiveRouteIndex(routeIndex)" :color="routeIndex === $store.getters.activeRouteIndex ? 'dark' : 'grey-lighten-1'">{{ routeIndex === $store.getters.activeRouteIndex ? "visibility" : "visibility_off" }}</v-icon>
              </v-btn>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
        <v-list>
          <v-divider></v-divider>
          <v-list density="compact" class="route-details">
            <div style="padding:0 0 0 10px">
              <div v-if="route.summary.duration" >{{$t('global.duration')}}:  <b>{{route.summary.duration}} </b></div>
            </div>
            <route-extras :route="route" :idx="routeIndex"></route-extras>
          </v-list>
        </v-list>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
    </template>
  </box>
</div>
</template>

<script src="./route-details.js"></script>

<style scoped src="./route-details.css"></style>
