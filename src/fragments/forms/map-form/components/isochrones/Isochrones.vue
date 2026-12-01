<template>
  <div>
    <v-form @submit.prevent style="background:white">
      <template  v-if="places.length > 0">
          <draggable tag="ul" class="place-inputs" v-model="places" :item-key="(place) => places.indexOf(place)" @end="onReordered()" handle=".reorder-handle">
            <template #item="{ index }">
              <li>
                <v-row no-gutters class="flex-nowrap">
                  <v-col cols="1" v-if="$store.getters.mode === constants.modes.isochrones && places.length > 1">
                    <v-icon class="reorder-handle">reorder</v-icon>
                  </v-col>
                  <v-col :cols="$store.getters.mode === constants.modes.directions ? 11 : 12">
                    <place-input :ref="'place'+index"
                      id-postfix="isochrones"
                      :support-directions="false"
                      :box="places.length === 1"
                      :index="index"
                      :model="places[index]"
                      pick-place-supported
                      :single="places.length === 1"
                      :is-last="(places.length -1) === index && index !== 0"
                      :removable="isPlaceRemovable(index)"
                      :reserved-btn-count="placeInputsBtnCount"
                      :reserve-append-btn="placeInputsAppendBtn"
                      @selected="selectPlace"
                      @removeInput="removePlaceInput"
                      @addInput="addPlaceInput"
                      @cleared="placeCleared">
                    </place-input>
                  </v-col>
                </v-row>
              </li>
            </template>
          </draggable>
        </template>
      <v-row no-gutters class="form-actions-btns flex-nowrap">
        <form-actions :place-inputs="places.length" :disabled-actions="disabledActions"
          @addPlaceInput="addPlaceInput"
          @clearPlaces="clearPlaces"
          @reverseRoute="reverseRoute"
          @contentUploaded="contentUploaded">
        </form-actions>
      </v-row>
      <template v-if="mapViewData">
        <ischrones-details v-if="mapViewData && mapViewData.hasPlaces()" :map-view-data="mapViewData"></ischrones-details>
        <br>
      </template>
      <box v-if="$store.getters.mode === constants.modes.isochrones" background="white" no-shadow>
        <template #header>
          <div>
            <h3>{{$t('global.parameters')}}</h3>
          </div>
        </template>
        <fields-container @fieldUpdated="filterUpdated" :parameters="OrsMapFiltersAccessor"></fields-container>
        <br/>
      </box>
      <br>
    </v-form>
  </div>
</template>
<script src="./isochrones.js"></script>

<style scoped src="./isochrones.css"></style>
