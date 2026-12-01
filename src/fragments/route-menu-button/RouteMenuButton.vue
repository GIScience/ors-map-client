<template>
  <div class="route-menu-button">
    <v-btn icon variant="flat" color="white" class="open-route-menu" @click="openMenu()"
      :title="newInfoAvailable ? $t('routeMenuButton.openSidebarToSeeRouteDetails') : $t('routeMenuButton.planRoute')"
      v-smart-tooltip="{
        show: showRouteDetailsTooltip,
        text: $t('routeMenuButton.openSidebarToSeeRouteDetails'),
        position: 'right',
        dark: true
      }">
      <v-icon color="dark" size="large">directions</v-icon>
    </v-btn>
  </div>
</template>

<script src="./route-menu-button.js"></script>

<style scoped src="./route-menu-button.css"></style>
