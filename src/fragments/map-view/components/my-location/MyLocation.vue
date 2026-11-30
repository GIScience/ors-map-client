<template>
<div style="height:0">
  <v-menu location="top" style="box-shadow:none" transition="slide-y-transition"
          v-model="menuOpen"
          :close-on-content-click="true">
    <template #activator="{ props: menu }">
      <v-btn v-if="locationActive"
             v-bind="menu"
             icon size="small"
             class="my-location-btn" @click.stop="activatorClicked()"
             :title="$t('myLocation.stopShowingCurrentLocation')">
        <v-icon size="large" :color="continuously === true ? 'primary' : 'dark'" >my_location</v-icon>
      </v-btn>
      <v-btn @click.stop="activatorClicked()"
             v-bind="menu"
             v-else
             icon size="small" class="my-location-btn"
             :title="$t('myLocation.showCurrentLocation')">
        <v-icon size="large" color="dark" >person_pin_circle</v-icon>
      </v-btn>
    </template>
    <v-list v-if="!locationActive" theme="light" style="border-radius: 20px" class="input-pop-up-list">
      <v-list-item key="1" @click="setLocationFromBrowser(true)">
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-list-item-title v-bind="props">{{ $t('myLocation.continuously') }}</v-list-item-title>
          </template>
          <span>{{$t('myLocation.continuouslyLocation')}}</span>
        </v-tooltip>
        <template #append>
          <v-icon color="primary">autorenew</v-icon>
        </template>
      </v-list-item>
      <v-list-item key="2" @click="setLocationFromBrowser()">
        <v-tooltip location="top">
          <template #activator="{ props }">
            <v-list-item-title v-bind="props">{{ $t('myLocation.onlyOnce') }}</v-list-item-title>
          </template>
          <span>{{$t('myLocation.onlyOnceLocation')}}</span>
        </v-tooltip>
        <template #append>
          <v-icon color="primary">play_for_work</v-icon>
        </template>
      </v-list-item>
    </v-list>
  </v-menu>
</div>

</template>
<style scoped src="./my-location.css"></style>
<script src="./my-location.js"></script>
