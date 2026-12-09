<script setup lang="ts">
import { computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import ExperienceCanvas from "@/components/ExperienceCanvas.vue";
import HomeOverlay from "@/components/HomeOverlay.vue";
import { useContentStore } from "@/stores";
import { ScrollTrigger, useLenis } from "@/utils/lenis";

const route = useRoute();
const { projects } = storeToRefs(useContentStore());
const lenis = useLenis();
const isNotFound = computed(() => route.name === "not-found");

onMounted(() => {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
});

const onBeforeLeave = () => {
  lenis.value?.stop();
};

const onBeforeEnter = () => {
  window.scrollTo(0, 0);
  lenis.value?.scrollTo(0, { immediate: true });
};

const onAfterEnter = () => {
  lenis.value?.start();
  lenis.value?.resize();
  ScrollTrigger.refresh();
};
</script>

<template>
  <ExperienceCanvas v-if="!isNotFound" :projects="projects" />
  <HomeOverlay v-if="!isNotFound" />
  <RouterView v-slot="{ Component, route: currentRoute }">
    <Transition
      :name="(currentRoute.meta.transitionName as string) || 'fade'"
      mode="out-in"
      @before-leave="onBeforeLeave"
      @before-enter="onBeforeEnter"
      @after-enter="onAfterEnter"
    >
      <component :is="Component" :key="currentRoute.fullPath" />
    </Transition>
  </RouterView>
</template>
