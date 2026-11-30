<template>
  <div class="ors-l-polyline">
    <l-polyline ref="foregroundPolyline"
      @follow="followPolyline"
      @rightclicked="rightClicked"
      @click.exact="click($event)"
      @followmarkerclicked="click($event)"
      @addstop="addStopViaPolylineDrag"
      @add="openPopup"
      @ready="polylineReady"
      :options="options"
      :lat-lngs="coordinates"
      :weight="weight"
      :opacity="routeOpacity"
      :color="color">
    </l-polyline>
  </div>
</template>
<script src="./ors-l-polyline.js"></script>
<style src="./ors-l-polyline.css"></style>
