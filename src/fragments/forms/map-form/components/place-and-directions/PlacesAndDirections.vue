<template>
  <div>
    <v-form style="background:white" @submit.prevent>
      <div>
        <span class="seperator"></span>
        <h4>1. {{ $t('placesAndDirections.citySelection') }}</h4>
        <city-selector></city-selector>
        <span class="seperator"></span>
        <h4>2. {{ $t('placesAndDirections.timeBasedRouteHeader') }}</h4>
        <time-based-route :places="places" :mapViewData="mapViewData"></time-based-route>
        <span class="seperator"></span>
        <h4>3. {{ $t('placesAndDirections.planRoute') }}</h4>
        <draggable tag="ul" class="place-inputs" :model-value="getPlaces" @update:model-value="(value) => { places = value }"
          :item-key="(place) => places.indexOf(place)" @end="onReordered()" handle=".reorder-handle">
          <template #item="{ index }">
            <li>
              <v-row no-gutters class="flex-nowrap">
                <v-col sm="2" md="1" v-if="$store.getters.mode === constants.modes.directions">
                  <v-btn class="reorder-handle" size="small" variant="text" icon :title="$t('placesAndDirections.reorder')">
                    <v-icon color="dark">reorder</v-icon>
                  </v-btn>
                </v-col>
                <v-col v-bind="$store.getters.mode === constants.modes.directions ? {sm: 10, md: 11} : {sm: 12}">
                  <place-input :ref="'place'+index"
                    id-postfix="places-and-directions"
                    :support-directions="inputSupportsDirections"
                    :directions-button-tooltip="$store.getters.isSidebarVisible && active"
                    directions-button-tooltip-position="right"
                    support-direct-routing
                    :pick-place-supported="places.length > 1"
                    :support-search="places.length === 1"
                    :box="places.length === 1"
                    :index="index"
                    :autofocus="autofocusEnabled(index)"
                    :model="places[index]"
                    :single="places.length === 1"
                    :is-last="(places.length -1) === index && index !== 0"
                    @selected="selectPlace"
                    @changedDirectPlace="changedDirectPlace"
                    @removeInput="removePlaceInput"
                    @startDirections="startDirections"
                    @cleared="placeCleared">
                  </place-input>
                </v-col>
              </v-row>
            </li>
          </template>
        </draggable>
      </div>
      <v-row no-gutters class="form-actions-btns flex-nowrap">
         <form-actions :place-inputs="places.length" :disabled-actions="disabledActions"
            @addPlaceInput="addInput"
            @clearPlaces="clearPlaces"
            @reverseRoute="reverseRoute"
            @toggleRoundTrip="toggleRoundTrip"
            @contentUploaded="contentUploaded">
          </form-actions>
      </v-row>
      <br/>
      <template  v-if="showRouteDetails" >
        <route-details :map-view-data="mapViewData"></route-details>
        <br/>
      </template>
      <round-trip v-if="$store.getters.mode === constants.modes.roundTrip" @changed="roundTripFilterChanged"></round-trip>
      <!--<box v-if="$store.getters.mode === constants.modes.directions" background="white" no-shadow>
        <div slot="header">
          <h3>{{$t('global.parameters')}}</h3>
        </div>
        <fields-container @fieldUpdated="filterUpdated" :parameters="OrsMapFiltersAccessor"></fields-container>
        <br/>
      </box>-->
      <template v-if="showAltitudePreview">
        <br>
        <altitude-preview :map-view-data="mapViewData" ></altitude-preview>
        <br/>
      </template>
      <place-details v-if="showPlaceDetails" :map-view-data="mapViewData"></place-details>
    </v-form>
  </div>
</template>

<script src="./places-and-directions.js"></script>
<style scoped src="./places-and-directions.css"></style>
<style src="./form-actions.css"></style>
