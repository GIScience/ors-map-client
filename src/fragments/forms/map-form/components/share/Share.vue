<template>
  <div class="share-container" ref="shareContainer">
    <v-btn class="open-share-btn" style="float:right; margin-top:0" size="small" icon variant="text" :title="$t('share.share')" @click="openShare()"><v-icon>share</v-icon></v-btn>
    <v-dialog v-model="isShareModalOpen" max-width="600" :persistent="true" attach="body">
      <box customClass="share-modal" v-model="isShareModalOpen" background="white" closable @closed="closeShare()">
        <template #header><h3>{{$t('share.shareLink')}}</h3></template>
        <v-row no-gutters>
          <v-col cols="12" sm="10" class="d-flex">
            <v-text-field append-inner-icon="file_copy"
              @click:append-inner="copyUrl()"
              @click="copyUrl()" readonly
              v-model="shareUrl"
              :label="$t('share.share')" >
            </v-text-field>
          </v-col>
          <v-col cols="12" sm="2" class="d-flex">
            <v-btn style="margin-top:11px" class="toggle-short-url" color="primary" :title="shortBtnTitle" @click="toggleShortUrl()">{{shortBtnTitle}}</v-btn>
          </v-col>
        </v-row>
        <v-alert type="info" > {{$t('share.copyUrlInfo')}}</v-alert>
        <br><br>
        <v-row no-gutters>
          <v-col cols="12" sm="12" class="d-flex">
            <v-textarea auto-grow
              @click="copyEmbed()" readonly
              v-model="embedCode"
              :label="$t('share.embed')" >
            </v-textarea>
          </v-col>
        </v-row>
        <v-alert type="info" > {{$t('share.embedInstructions')}}</v-alert>
      </box>
    </v-dialog>
  </div>
</template>

<script src="./share.js"></script>
