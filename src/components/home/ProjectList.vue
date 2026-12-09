<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useBreakpoint } from "@/composables/useBreakpoint";
import type { ProjectItem } from "@/data/content";
import { useContentStore, useHomeViewStore } from "@/stores";
import { useAudio } from "@/utils/audio";
import { gsap, useLenis } from "@/utils/lenis";
import CursorImage from "./CursorImage.vue";

const { projects } = storeToRefs(useContentStore());
const audio = useAudio();
const lenis = useLenis();
const wrapperRef = ref<HTMLElement | null>(null);
const { mode } = storeToRefs(useHomeViewStore());
const hoveredProject = ref<ProjectItem | null>(null);
const { hover } = useBreakpoint();

const onMouseEnter = (proj: ProjectItem) => {
  audio.play("hover");
  hoveredProject.value = proj;
};

const onMouseLeave = () => {
  hoveredProject.value = null;
};

const animateEnter = (el: Element, done: () => void, delay?: number) => {
  const items = el.querySelectorAll(".project");
  gsap.fromTo(
    items,
    { y: -30, opacity: 0, scaleY: 0.5 },
    {
      y: 0,
      opacity: 1,
      duration: 0.5,
      scaleY: 1,
      ease: "power3.out",
      stagger: 0.05,
      delay: delay ?? 0.2,
      onComplete: () => {
        lenis.value?.resize();
        done();
      },
    }
  );
};

const animateLeave = (el: Element, done: () => void) => {
  const items = el.querySelectorAll(".project");
  gsap.fromTo(
    items,
    { y: 0, opacity: 1 },
    {
      y: 50,
      opacity: 0,
      scaleY: 0.5,
      duration: 0.3,
      ease: "power3.out",
      stagger: 0.05,
      onComplete: () => {
        done();
      },
    }
  );
};

onMounted(() => {
  lenis.value?.resize();
  if (wrapperRef.value) {
    animateEnter(wrapperRef.value, () => {}, 0);
  }
});
</script>

<template>
  <Transition
    :css="false"
    @enter="(el, done) => animateEnter(el, done)"
    @leave="animateLeave"
  >
    <div v-if="mode === 'list'" ref="wrapperRef" class="wrapper">
      <CursorImage v-if="hover" :project="hoveredProject" />
      <div
        v-for="proj in projects"
        :key="proj.slug.current"
        class="project"
        @mouseenter="onMouseEnter(proj)"
        @mouseleave="onMouseLeave"
      >
        <p>
          <RouterLink
            :to="`/projects/${proj.slug.current}`"
            @click="audio.play('longclick')"
          >
            {{ proj.title }}
          </RouterLink>
        </p>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.wrapper {
  align-items: center;
  display: flex;
  flex-direction: column;
  margin: calc(var(--grid-column) * 0 + var(--grid-gutter) * 0 + var(--grid-margin) * 1);
  min-height: 100vh;
  overflow-x: hidden;
  padding-block: calc(20vh - 60rem);
  position: relative;
  text-align: center;
  width: calc(var(--grid-column) * 12 + var(--grid-gutter) * 11);
}
.wrapper .project p {
  cursor: pointer;
  font-size: 60rem;
  font-weight: 500;
  margin: 0;
  padding: calc(var(--grid-gutter) / 2) 0;
  pointer-events: auto;
  position: relative;
  transform-origin: top center;
  transition: opacity 0.3s ease;
  z-index: 10;
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper .project p:hover {
    opacity: 1;
    transition: none;
  }
}
@media screen and (max-width: 900px) {
  .wrapper .project p {
    font-size: 40rem;
  }
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper:has(.project p:hover) .project p:not(:hover) {
    opacity: 0.4;
  }
}
@media screen and (max-width: 900px) {
  .wrapper {
    height: 100%;
    min-height: unset;
    padding-top: 20vh;
    width: calc(var(--grid-column) * 6 + var(--grid-gutter) * 5);
  }
}
</style>
