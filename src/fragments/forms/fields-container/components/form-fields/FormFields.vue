<template>
  <div class="form-fields">
    <template v-if="formParameters">
      <template v-for="(parameter, index) in formParameters" :key="index">
        <v-row no-gutters v-if="showField(parameter)" class="field-row flex-nowrap" :style="{'padding-left': (level * 5) + 'px'}">
          <v-col :sm="parameter.type === constants.filterTypes.wrapper ? 12 : 11">
            <v-autocomplete v-if="parameter.isEnum || parameter.items" :ref="'field'+ index"
              class="field-input no-input-details form-fields-autocomplete"
              :class="{'multi-select': parameter.multiSelect}"
              :required="parameter.required"
              @update:model-value="multiSelectChanged({index: index, value: $event, parameter: parameter})"
              :items="getSelectableItems(parameter)"
              v-model="formParameters[index].value"
              item-title="itemText"
              item-value="itemValue"
              :label="buildLabel(parameter)"
              :title="buildLabel(parameter)"
              :clearable="!parameter.notClearable"
              v-model:search="parameter.searchInput"
              :multiple="parameter.multiSelect"
              :menu-props="{contentClass: 'form-fields-autocomplete-menu'}"
              :chips="parameter.multiSelect"
              closable-chips>
            </v-autocomplete>

            <template v-else-if="parameter.type === constants.filterTypes.steps">
              <slider-combo @change="(newVal) => sliderComboUpdated(index, newVal)" :filter="comboFilterParameter(index)" :label="buildLabel(parameter)" ></slider-combo>
            </template>

            <template v-else-if="parameter.type === constants.filterTypes.boolean">
              <v-checkbox class="pt-0 top-0 form-fields-checkbox"
              v-model="formParameters[index].value" :label="buildLabel(parameter)"
              @update:model-value="fieldUpdated({index: index, parameter: parameter})">
              </v-checkbox>
            </template>

            <v-expansion-panels v-else-if="parameter.type === constants.filterTypes.wrapper" :model-value="showPanelExpanded(parameter)" class="fields-panel">
              <v-expansion-panel style="background: transparent" :value="0">
                <v-expansion-panel-title><div><h4>{{buildLabel(parameter)}}</h4></div></v-expansion-panel-title>
                <v-expansion-panel-text>
                  <form-fields :level="level + 1" :parent-index="index" :parameters="parameter.props" @fieldUpdated="fieldUpdated"></form-fields>
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </v-col>
          <v-col sm="1" class="txt-right top-15" v-if="parameter.type !== constants.filterTypes.wrapper">
            <v-btn :title="buildDescription(parameter)" variant="text" icon class="help-btn" @click="infoDialog(buildLabel(parameter), buildDescription(parameter), {markdown: true, resizable: true})">
              <v-icon class="pointer">help</v-icon>
            </v-btn>
          </v-col>
        </v-row>
      </template>
    </template>
  </div>
</template>
<script src="./form-fields.js"></script>
<style scoped src="./form-fields.css"></style>
<style src="./form-fields-autocomplete.css"></style>
