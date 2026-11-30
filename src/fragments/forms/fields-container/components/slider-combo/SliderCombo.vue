<template>
  <div class="slider-combo">
    <p>{{label}} (<b>{{filter.min}}</b> - <b>{{filterMax}}</b>)</p>
    <v-row no-gutters class="flex-nowrap">
      <v-col cols="4" sm="3">
        <v-text-field hide-details class="field-input form-fields-slider-text-input no-input-details"
          type="number" variant="filled" density="compact" label="" title="" v-model="textLocalModel"
          @keyup="debounceTextFieldChange()" :required="filter.required">
        </v-text-field>
      </v-col>
      <v-col sm="8">
        <v-slider ref="slider" class="form-fields-slider" :min="filterMin" :max="filterMax" v-model="localModel"
          :thumb-size="localModel > 999 ? 32 : 24"
          :thumb-label="localModel > 0 ? 'always' : true"
          hide-details
          :title="label" @end="sliderValueChanged()" :step="filter.step">
          <template #append>
            <span class="v-label">{{ buildUnit() }}</span>
          </template>
        </v-slider>
      </v-col>
    </v-row>
  </div>
</template>
<script src="./slider-combo.js"></script>
<style scoped src="./slider-combo.css"></style>
