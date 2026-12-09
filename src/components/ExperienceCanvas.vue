<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { ProjectItem } from "@/data/content";
import { useExperienceStore } from "@/stores";
import { Experience } from "@/three/Experience";
import BackgroundGrid from "./BackgroundGrid.vue";

const props = withDefaults(
  defineProps<{
    projects?: ProjectItem[];
  }>(),
  {
    projects: () => [],
  }
);

const canvas = ref<HTMLCanvasElement | null>(null);
const experienceStore = useExperienceStore();
const route = useRoute();
const router = useRouter();
const isHome = computed(() => route.path === "/");

onMounted(() => {
  if (!canvas.value || !props.projects) return;
  const exp = new Experience(canvas.value, props.projects, (path) => {
    router.push(path);
  });
  experienceStore.setExperience(exp);
});

watch(
  () => route.path,
  (path) => {
    const exp = experienceStore.experience;
    if (!exp) return;
    if (path === "/") {
      exp.resume();
    } else {
      setTimeout(() => {
        exp.pause();
      }, 500);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  experienceStore.destroy();
});
</script>

<template>
  <BackgroundGrid :class="{ hide: !isHome }" />
  <canvas ref="canvas" :class="['webgl', { hide: !isHome }]" />
</template>

<style scoped>
.webgl {
  display: block;
  height: 100%;
  left: 0;
  position: fixed;
  top: 0;
  transition: opacity 0.5s ease-out;
  width: 100%;
  z-index: 0;
}
.webgl.hide {
  opacity: 0;
  pointer-events: none;
}
:deep(svg) {
  transition: opacity 0.5s ease-out;
}
:deep(svg.hide) {
  opacity: 0;
  pointer-events: none;
}
</style>
