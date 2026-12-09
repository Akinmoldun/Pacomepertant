<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import MainMenu from "@/components/menu/MainMenu.vue";
import HeaderLogo from "@/components/others/HeaderLogo.vue";
import SoundButton from "@/components/others/SoundButton.vue";
import ProjectViewSwitch from "@/components/ProjectViewSwitch.vue";
import ShowreelThumbnail from "@/components/ShowreelThumbnail.vue";
import { useContentStore } from "@/stores";

const route = useRoute();
const isOverlayVisible = computed(
  () => route.path === "/" || route.path === "/about"
);
const isHome = computed(() => route.path === "/");
const { showreel } = storeToRefs(useContentStore());
</script>

<template>
  <div :class="['home-overlay-wrapper', { hide: !isOverlayVisible }]">
    <HeaderLogo />
    <Transition name="fade">
      <ProjectViewSwitch v-if="isHome" />
    </Transition>
    <MainMenu />
    <ShowreelThumbnail v-if="showreel" />
    <SoundButton />
  </div>
</template>

<style scoped>
.home-overlay-wrapper {
  transition: opacity 0.5s ease-out, visibility 0.5s ease-out;
}
.home-overlay-wrapper.hide {
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
}
.home-overlay-wrapper.hide :deep(*) {
  pointer-events: none !important;
}
</style>
