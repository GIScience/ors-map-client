<template>
 <box background="white" no-border ref="placeInfoBox" closable @closed="closePlaceInfo" v-show="showLeftClickPopup" noTopBorder customClass="left-context-menu" >
    <template #header>
      <div>{{placeInfoTitle}}</div>
    </template>
    <template #content>
    <div ref="placeInfoContainer">
      <template v-if="hasPlaceInfo && clickInsidePolygon">
        {{$t('mapLeftClick.polygonArea')}}: <b>{{placeInfo.containerArea}}</b><br/>
      </template>
      <template v-if="hasPlaceInfo && placeInfo.placeName">
        <b>{{placeInfo.placeName}}</b><br/>
      </template>
      <template v-if="hasPlaceInfo">
        {{$t('global.units.lng')}}, {{$t('global.units.lat')}}:
        {{placeInfo.latLng.lng.toFixed(6)}}, {{placeInfo.latLng.lat.toFixed(6)}} <br/>
        <div v-if="placeInfo.customHtml" v-html="placeInfo.customHtml"></div>
        <div v-if="!placeInfo.hideDirectionsTo" class="directions-btns">
          <v-btn variant="text" size="small" class="directions-btn" prepend-icon="my_location"
            :title="$t('mapLeftClick.directionsFromHere')" @click="directionsFromPoint(placeInfo)">
            {{ $t('mapLeftClick.directionsFromHere') }}
          </v-btn>
          <v-btn variant="text" size="small" class="directions-btn" prepend-icon="place"
            :title="$t('mapLeftClick.directionsToHere')" @click="directionsToPoint(placeInfo)">
            {{ $t('mapLeftClick.directionsToHere') }}
          </v-btn>
        </div>
<!--        <v-btn :title="$t('mapLeftClick.copyLnglat')" flat small icon  @click="copyLngLat()" > <v-icon>content_copy</v-icon> </v-btn>-->
<!--        <v-btn :title="$t('mapLeftClick.copyLatlng')" flat small color="primary" icon class="copy-inverted" @click="copyLatLng()" > <v-icon>content_copy</v-icon> </v-btn>-->
      </template>
    </div>
    </template>
  </box>
</template>
<script src="./map-left-click.js"></script>
<style scoped src="./map-left-click.css"></style>
