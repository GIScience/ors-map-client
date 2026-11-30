<template>
  <v-row no-gutters class="justify-center">
    <v-dialog v-model="show" attach="body" :max-width="infoMaxWidth" :persistent="persistent">
      <box closable @closed="onOk" v-model="show" :fillHeight="true" :resizable="resizable" background="white">
        <template #header>
          <div>
            <h3>{{infoTitle}}</h3>
          </div>
        </template>
        <template #content>
          <div>
            <div v-html="infoText"></div>
          </div>
        </template>
        <template #footer>
          <div class="text-right">
            <v-spacer></v-spacer>
            <v-btn color="primary" variant="text" @click="onOk($event)">{{infoOk}}</v-btn>
          </div>
        </template>
      </box>
    </v-dialog>
  </v-row>
</template>

<script src="./info.js"></script>

<style scoped>
.markdown-container {
  padding:10px;
}
</style>
