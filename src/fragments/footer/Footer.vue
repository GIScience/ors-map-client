<template>
  <v-footer theme="dark"
  :style="{'margin-top':'-' + $store.getters.footerHeight + 'px'}"
  :height="$store.getters.footerHeight">
      <div class="d-flex flex-column align-center justify-center flex-wrap w-100">
        <span><a :style="linkColor" target="_blank" href="https://github.com/GIScience/ors-map-client">v{{ appVersion }}</a>&nbsp;|&nbsp;© {{currentYear}} <strong>{{footerMainSiteName}}</strong></span>
        <div>{{ $t('global.developedByIntro') }}
            <a :style="linkColor" target="_blank" :title="$t('global.developedBy')" :href="footerLink">{{ $t('global.developedBy') }}</a>
        </div>
        <a :style="linkColor" class="link" :title="$t('about.privacyPolicy')" :href="constants.links.privacyPolicy"
           target="_blank">{{ $t('about.privacyPolicy') }}</a>

        <a :style="linkColor" class="link" :title="$t('about.termsOfService')" :href="constants.links.termsOfService" target="_blank">{{$t('about.termsOfService')}}</a>
      </div>
    </v-footer>
</template>

<script src="./footer.js">

</script>

<style src="./footer.css" scoped></style>
