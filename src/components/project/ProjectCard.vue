<script setup lang="ts">
import { useRouter } from "vue-router";
import CrossIcon from "@/components/icons/CrossIcon.vue";
import { resolveSanityAssetPath, type ProjectItem } from "@/data/content";
import { useAudio } from "@/utils/audio";
import ProjectInfos from "./ProjectInfos.vue";
import ProjectStyleframes from "./ProjectStyleframes.vue";
import VideoPreview from "./VideoPreview.vue";

defineProps<{
  project: ProjectItem;
}>();

const audio = useAudio();
const router = useRouter();

const handleClose = (e: MouseEvent) => {
  e.stopPropagation();
  e.preventDefault();
  audio.play("close");
  router.push("/");
};
</script>

<template>
  <div id="project-infos" class="wrapper">
    <button class="close" aria-label="Close the panel" @click="handleClose">
      <CrossIcon />
    </button>
    <VideoPreview v-if="project.video" :video="project.video" />
    <img
      v-else
      :src="resolveSanityAssetPath(project.thumbnail)"
      :alt="project.title"
    />
    <ProjectInfos :project="project" />
    <ProjectStyleframes
      v-if="project.styleframes && project.styleframes.length"
      :styleframes="project.styleframes"
    />
  </div>
</template>

<style scoped>
.wrapper {
  align-items: start;
  background-color: var(--color-white);
  border-radius: 16rem;
  color: var(--color-bg-dark);
  display: flex;
  flex-direction: column;
  margin: var(--grid-margin);
  overflow: hidden;
  position: relative;
  width: calc(var(--grid-column) * 12 + var(--grid-gutter) * 11);
  z-index: 10;
}
.wrapper img {
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: 100%;
}
@media screen and (max-width: 900px) {
  .wrapper {
    width: calc(var(--grid-column) * 6 + var(--grid-gutter) * 5);
  }
}
.close {
  align-items: center;
  background: transparent;
  background-color: var(--color-bg-dark);
  border-radius: 50%;
  color: var(--color-white);
  cursor: pointer;
  display: flex;
  height: 48rem;
  justify-content: center;
  pointer-events: auto;
  position: absolute;
  right: 10rem;
  top: 10rem;
  width: 48rem;
  z-index: 50;
}
.close :deep(svg) {
  transition: transform 0.2s ease;
}
.close:hover :deep(svg) {
  transform: rotate(90deg);
}
</style>
