<template>
  <div class="maps" :style="{height: viewHeight + 'px'}">
    <route-menu-button v-if="routeMenuButtonIsVisible"></route-menu-button>
    <map-view
      ref="mapView"
      :initial-zoom="zoom"
      :avoid-polygons="avoidPolygons"
      :map-view-data="mapViewData"
      :center="mapViewCenter"
      :show-popups="showMapViewClickPopups"
      :height="viewHeight"
      :fit-bounds="fitMapBounds"
      :custom-tile-provider-url="$store.getters.mapSettings.customTileProviderUrl"
      :shrunk="$store.getters.leftSideBarOpen"
      :show-controls="showMapControls"
      :mode="$store.getters.mode"
      :supports-drawing-tool="supportsDrawingTool"
      :routing-profile-icon="currentProfileIcon"
      @mapReady="mapReady"
      @onCreate="orsMapCreated"
      @markerDragged="markerDragged"
      @directionsFromPoint="directionsFromPoint"
      @directionsToPoint="directionsToPoint"
      @addRouteStop="addRouteStop"
      @addDestinationToRoute="addDestinationToRoute"
      @avoidPolygonsChanged="avoidPolygonsChanged"
      @zoomChanged="zoomChanged"
      @mapCenterMoved="mapCenterMoved"
      @addAsIsochroneCenter="addAsIsochroneCenter"
      @removePlace="removePlace"
      @mapCenterChanged="mapCenterChanged"
      @setInputPlace="setInputPlace">
    </map-view>

    <v-dialog v-model="isSettingsOpen" max-width="600" :persistent="true" attach="body">
      <box background="white" v-if="isSettingsOpen" class="settings-modal" resizable closable @closed="closeSettingsModal()">
        <template #header>
          <h3>{{$t('maps.settings')}}</h3>
        </template>
        <settings @saved="closeSettingsModal"></settings>
      </box>
    </v-dialog>

    <v-dialog v-model="isAboutOpen" max-width="600" :persistent="true" attach="body">
      <box background="white" v-if="isAboutOpen" class="about-modal" resizable closable @closed="closeAboutModal()">
        <template #header>
          <h3>{{$t('maps.aboutTitle')}}</h3>
        </template>
        <about></about>
      </box>
    </v-dialog>
  </div>
</template>

<script src="./maps.js"></script>
<style src="./maps.css"></style>
