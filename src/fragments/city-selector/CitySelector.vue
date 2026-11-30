<template>
  <div class="v-container">
    <v-select
      :label="$t('citySelector.country')"
      :items="countryOptions"
      item-title="text"
      item-value="value"
      v-model="selectedCountry"
    />
    <v-select
      v-if="hasStateLevel"
      :label="$t('citySelector.state')"
      :items="states"
      item-title="text"
      item-value="value"
      v-model="selectedState"
      :disabled="!selectedCountry"
    />
    <v-select
      :label="$t('citySelector.city')"
      :items="cities"
      item-title="text"
      item-value="value"
      v-model="selectedCity"
      :disabled="!selectedState"
      @update:model-value="changeCity"
    />
  </div>
</template>

<script src="./city-selector.js"></script>
<style scoped src="./city-selector.css"></style>
