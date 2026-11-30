<template>
  <v-snackbar :style="{color: snackbarTheme === 'warning'? 'black': 'white'}" v-if="render"
    :color="snackbarTheme"
    :timeout="timeout"
    :location="location"
    :vertical="snackbarMode === 'vertical'"
    v-model="visible">
    <div v-html="snackbarText"></div>
    <template #actions>
      <v-btn :style="{color: snackbarTheme === 'warning'? 'black': 'white'}" variant="text" @click="clicked($event)">{{ $t('global.close') }}</v-btn>
    </template>
  </v-snackbar>
</template>

<script src="./toaster.js"></script>
