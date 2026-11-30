<template>
  <div>
    <template v-if="highlightedPolylines" >
      <!-- the highlights are drawn in Leaflet's shadowPane (z-index 500, unused by the app),
      so they are always above the route polylines of the overlayPane and below the markers -->
      <template v-for="(polyline, index) in highlightedPolylines" :key="index">
        <l-polyline pane="shadowPane" :lat-lngs="polyline.polylines" :weight="10" :color="'white'" :opacity="highlightedPolylines.length === 1 ? 1 : 0"></l-polyline>
        <l-polyline pane="shadowPane" :lat-lngs="polyline.polylines" :weight="8" :color="polyline.color">
          <l-tooltip><div v-html="polyline.label"></div></l-tooltip>
        </l-polyline>
        <l-polyline pane="shadowPane" :lat-lngs="polyline.polylines" :weight="2" :color="'white'" :opacity="highlightedPolylines.length === 1 ? 1 : 0" dash-array="1 4"></l-polyline>
      </template>
    </template>
  </div>
</template>

<script src="./extra-info-highlight.js"></script>
<style scoped src="./extra-info-highlight.css"></style>
