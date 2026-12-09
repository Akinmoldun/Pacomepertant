<script setup lang="ts">
import { onMounted, watch } from "vue";
import { storeToRefs } from "pinia";
import AboutCarousel from "@/components/about/AboutCarousel.vue";
import AboutSocials from "@/components/about/AboutSocials.vue";
import AboutTextSection from "@/components/about/AboutTextSection.vue";
import { useExperienceStore } from "@/stores";
import { useLenis } from "@/utils/lenis";

const experienceStore = useExperienceStore();
const { isReady, hasEntered } = storeToRefs(experienceStore);
const lenis = useLenis();

watch(
  isReady,
  (ready) => {
    if (ready && hasEntered.value === false) {
      experienceStore.setHasEntered(true, false);
    }
  },
  { immediate: true }
);

onMounted(() => {
  document.title = "About ✲ Pacôme Pertant";
  lenis.value?.resize();
});
</script>

<template>
  <main>
    <AboutTextSection />
    <AboutCarousel />
    <AboutSocials />
  </main>
</template>

<style scoped>
main {
  width: 100%;
}
</style>
