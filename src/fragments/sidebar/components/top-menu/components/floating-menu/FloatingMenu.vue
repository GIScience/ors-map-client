<template>
  <v-menu v-if="menuItemsReady" class="info-menu" :open-on-hover="openOnHover" :open-on-click="!openOnHover" location="bottom" :offset="-10" attach="body">
    <template #activator="{ props }">
      <v-btn v-bind="props" class="info-menu-activator no-padding pl2 pr2" variant="text" @click="menuClicked"
        v-smart-tooltip="{show: showSettingsTooltip, text: $t('floatingTopMenu.settingsTooltip'), position: 'bottom', dark: true, showOnce: true, name: 'settingsTooltip'}">
        <v-icon>{{showSettings ? 'more_vert' : 'info'}}</v-icon>
      </v-btn>
    </template>
    <v-list>
      <template v-for="(item, index) in menuItems" :key="index">
        <v-row no-gutters v-if="item.show">
          <v-btn class="floating-item" variant="text" v-if="item.emitEvent" @click="emitEvent(item.emitEvent)">
            <v-icon :title="item.title" start color="dark">{{item.icon}}</v-icon>
            {{item.title}}
          </v-btn>
          <v-btn class="floating-item" v-else variant="text" :target="item.target" :href="item.href">
            <v-icon :title="item.title" start color="dark">{{item.icon}}</v-icon>
            {{item.title}}
          </v-btn>
        </v-row>
      </template>
    </v-list>
  </v-menu>
</template>
<style scoped src="./floating-menu.css"></style>

<script src="./floating-menu.js"></script>
