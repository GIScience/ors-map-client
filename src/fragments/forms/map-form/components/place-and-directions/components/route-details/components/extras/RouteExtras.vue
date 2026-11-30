<template>
  <div>
    <template v-for="(extra, extraKey) in routeExtras" :key="extraKey">
      <v-row no-gutters v-if="showExtra(extraKey)">
        <v-list style="width:95%;">
          <div style="padding:0 0 0 10px">
            <div class="extra-bar">
              <template v-for="(summary, index) in routeExtras[extraKey].summary" :key="index + extraKey">
                <v-tooltip :disabled="$lowResolution" location="top">
                  <template #activator="{ props }"><div v-bind="props" class="segment" :style="segmentStyle(extraKey, summary, index)"></div></template>
                  {{ getExtraValueLabel(extraKey, summary.value) }}
                </v-tooltip>
              </template>
            </div>
            <div
              class="extra-bar-labels"
              :class="labelsOverflow? 'has-overflow': ''"
              :id="'extra-bar-labels'+ idx"
            >
              <template v-for="(summary, index) in routeExtras[extraKey].summary" :key="'label-' + index + extraKey">
                <div
                  class="segment-label"
                  :style="{ '--seg-width': summary.amount + '%' }"
                >
                  {{ getExtraValueLabel(extraKey, summary.value) }} {{ summary.amount.toFixed(1) }} %
                </div>
              </template>
            </div>
          </div>
        </v-list>
      </v-row>
    </template>
  </div>
</template>

<script src="./route-extras.js"></script>

<style scoped src="./route-extras.css"></style>
