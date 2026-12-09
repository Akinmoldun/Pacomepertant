<script setup lang="ts">
import { computed, watch, watchEffect } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import NextProject from "@/components/project/NextProject.vue";
import ProjectCard from "@/components/project/ProjectCard.vue";
import { SITE_DESCRIPTION } from "@/data/content";
import { useContentStore, useExperienceStore } from "@/stores";
import NotFoundView from "./NotFoundView.vue";

const route = useRoute();
const contentStore = useContentStore();
const experienceStore = useExperienceStore();
const { isReady, hasEntered } = storeToRefs(experienceStore);

const slug = computed(() => String(route.params.slug || ""));
const project = computed(() => contentStore.getProjectBySlug(slug.value));
const nextProject = computed(() => contentStore.getNextProject(slug.value));

watch(
  isReady,
  (ready) => {
    if (ready && hasEntered.value === false) {
      experienceStore.setHasEntered(true, false);
    }
  },
  { immediate: true }
);

watchEffect(() => {
  if (project.value) {
    document.title = `${project.value.title} ✲ Pacôme Pertant`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute("content", project.value.shortDescription || SITE_DESCRIPTION);
    }
  } else {
    document.title = "Pacôme Pertant ✲ Portfolio";
  }
});
</script>

<template>
  <main v-if="project">
    <ProjectCard :project="project" />
    <NextProject v-if="nextProject" :project="nextProject" />
  </main>
  <NotFoundView v-else />
</template>
