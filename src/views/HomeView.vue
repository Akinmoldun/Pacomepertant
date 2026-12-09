<script setup lang="ts">
import { onMounted } from "vue";
import LoaderTest from "@/components/home/LoaderTest.vue";
import ProjectHover from "@/components/home/ProjectHover.vue";
import ProjectList from "@/components/home/ProjectList.vue";
import { useBreakpoint } from "@/composables/useBreakpoint";
import { SITE_DESCRIPTION } from "@/data/content";

const { hover } = useBreakpoint();

onMounted(() => {
  document.title = "Pacôme Pertant ✲ Portfolio";
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    desc.setAttribute("content", SITE_DESCRIPTION);
  }
});
</script>

<template>
  <main>
    <LoaderTest />
    <ProjectList />
    <ProjectHover v-if="hover" />
  </main>
</template>

<style scoped>
main {
  display: flex;
  flex-direction: column;
  gap: var(--grid-margin);
  width: 100%;
}
</style>
