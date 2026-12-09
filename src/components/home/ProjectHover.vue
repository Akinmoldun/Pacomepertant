<script setup lang="ts">
import { onUnmounted, ref, watch } from "vue";
import { resolveSanityAssetPath, type ProjectItem } from "@/data/content";
import { useExperienceStore } from "@/stores";

const experienceStore = useExperienceStore();
const hoveredProject = ref<ProjectItem | null>(null);

const onHoverProject = (proj: ProjectItem | null) => {
  hoveredProject.value = proj;
};

watch(
  () => experienceStore.experience,
  (exp, prevExp) => {
    prevExp?.logics.off("hoverProject");
    exp?.logics.on("hoverProject", onHoverProject);
  },
  { immediate: true }
);

onUnmounted(() => {
  experienceStore.experience?.logics.off("hoverProject");
});
</script>

<template>
  <Transition name="project-fade">
    <div v-if="hoveredProject" class="wrapper">
      <div class="content">
        <div class="infos">
          <img
            :src="resolveSanityAssetPath(hoveredProject.thumbnail)"
            :alt="`${hoveredProject.title} thumbnail image`"
          />
          <h4>{{ hoveredProject.title }}</h4>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.wrapper {
  bottom: 60rem;
  justify-content: center;
  left: 0;
  pointer-events: none;
  position: fixed;
  right: 0;
  z-index: 10;
  align-items: center;
  display: flex;
}
.wrapper .content {
  align-items: center;
  display: flex;
  background: var(--color-white);
  border-radius: 14rem;
  color: var(--color-bg-dark);
  gap: 20rem;
  justify-content: space-between;
  max-width: calc(var(--grid-column) * 4 + var(--grid-gutter) * 3);
  padding: 6rem 16rem 6rem 6rem;
}
.wrapper .infos {
  align-items: center;
  display: flex;
  gap: 12rem;
  overflow: hidden;
}
.wrapper .infos img {
  background-color: var(--color-bg-dark);
  border-radius: 9rem;
  height: 48rem;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: 48rem;
}
.wrapper .infos h4 {
  font-size: 18rem;
  font-weight: 500;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
