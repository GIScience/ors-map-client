<template>
  <div class="v-container">
    <v-select
      :label="$t('timeBasedRoute.month')"
      :items="monthsLabel"
      v-model="doy"
      @update:model-value="departHourChange()"
      item-title="label"
      item-value="value"
    />
    <v-select :label="$t('timeBasedRoute.timeOfDay')" :items="timesOfTheDayLabel"
      item-title="label"
      item-value="value"
      v-model="selectedTOD" @update:model-value="departHourChange()"
    />
  </div>
</template>

<script src="./time-based-route.js"></script>

<style scoped src="./time-based-route.css"></style>
