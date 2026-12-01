<template>
  <div>
<!--    <v-tabs-items v-model="activeTab" touchless>
      <v-tab-item key="0" class="places-and-directions-tab-form" v-if="hasPlacesAndDirectionsTab" touchless>-->
        <places-and-directions :active="$store.getters.mode !== constants.modes.isochrones"> </places-and-directions>
<!--      </v-tab-item>
      <v-tab-item key="1" class="isochrones-tab-form" v-if="hasIsochronesTab" touchless>
        <isochrones :active="$store.getters.mode === constants.modes.isochrones" ></isochrones>
      </v-tab-item>
    </v-tabs-items>-->
  </div>
</template>

<script src="./map-form.js"></script>
<style scoped src="./map-form.css"></style>
