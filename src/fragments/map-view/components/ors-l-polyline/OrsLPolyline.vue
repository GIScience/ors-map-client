<template>
  <div class="ors-l-polyline">
    <l-polyline ref="foregroundPolyline"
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
      <l-tooltip v-if="notActive && title" :options="{sticky: true}">{{ title }}</l-tooltip>
    </l-polyline>
  </div>
</template>
<script src="./ors-l-polyline.js"></script>
