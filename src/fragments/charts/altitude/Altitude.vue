<template>
  <div v-if="altitudeData" class="pr-20" @mouseleave="mouseLeftChart">
    <line-chart
      v-if="altitudeData"
      id="altitude-chart"
      :options="chartOptions"
      :data="altitudeData"
    />
    <v-row no-gutters v-if="summary" class="flex-nowrap">
      <v-col sm="6">
        <p><v-icon>arrow_upward</v-icon> {{ascent}} {{$t('global.units.m')}}</p>
      </v-col>
      <v-col sm="6">
        <p><v-icon>arrow_downward</v-icon> {{descent}} {{$t('global.units.m')}}</p>
      </v-col>
    </v-row>
  </div>
</template>
<script src="./altitude.js"></script>
