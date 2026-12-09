<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useBreakpoint } from "@/composables/useBreakpoint";
import { resolveSanityAssetPath, type ProjectItem } from "@/data/content";
import { useAudio } from "@/utils/audio";
import { gsap, ScrollTrigger } from "@/utils/lenis";
import NextProjectProgressBar from "./NextProjectProgressBar.vue";

defineProps<{
  project: ProjectItem;
}>();

const imageElement = ref<HTMLImageElement | null>(null);
const imageHeight = ref(0);
const topTag = ref<HTMLElement | null>(null);
const bottomTag = ref<HTMLElement | null>(null);
const projectTitle = ref<HTMLElement | null>(null);

const router = useRouter();
const audio = useAudio();
const { tabletPortrait, touch } = useBreakpoint();
let ctx: gsap.Context | null = null;
let resizeObserver: ResizeObserver | null = null;

const animateBadge = (el: HTMLElement | null, trigger: HTMLElement, start: string) => {
  if (!el) return;
  gsap.set(el, { scale: 0.8, opacity: 0 });
  const enterAnim = gsap.to(el, {
    scale: 1,
    opacity: 1,
    duration: 0.7,
    ease: "elastic.out(1, 0.4)",
    paused: true,
  });
  const leaveAnim = gsap.to(el, {
    scale: 0.8,
    opacity: 0,
    duration: 0.25,
    ease: "power2.inOut",
    paused: true,
  });
  ScrollTrigger.create({
    trigger,
    start,
    onEnter: () => enterAnim.restart(),
    onLeaveBack: () => leaveAnim.restart(),
  });
};

const navigateToNext = (path: string) => {
  audio.play("longclick");
  router.push(path);
};

onMounted(() => {
  if (imageElement.value) {
    imageHeight.value = imageElement.value.offsetHeight;
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        imageHeight.value = Math.round(entry.contentRect.height);
      }
    });
    resizeObserver.observe(imageElement.value);
  }
  const triggerEl = document.getElementById("project-infos");
  if (!triggerEl) return;
  ctx = gsap.context(() => {
    if (imageElement.value) {
      gsap.fromTo(
        imageElement.value,
        { scale: 0.9, opacity: 0.5 },
        {
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "bottom 75%",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }
    animateBadge(bottomTag.value, triggerEl, "bottom 50%");
    animateBadge(topTag.value, triggerEl, "bottom 20%");
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  ctx?.revert();
});
</script>

<template>
  <div class="next-project">
    <RouterLink to="/" class="back-link">back to home</RouterLink>
    <div class="image-container">
      <img
        ref="imageElement"
        :src="resolveSanityAssetPath(project.thumbnail)"
        :alt="project.title"
        @click="navigateToNext(`/projects/${project.slug.current}`)"
      />
      <div ref="topTag" class="tag green top-right">keep scrolling !</div>
      <div ref="bottomTag" class="tag bottom-left">next up...</div>
      <h4 ref="projectTitle">{{ project.title }}</h4>
    </div>
    <NextProjectProgressBar
      v-if="!touch && !tabletPortrait"
      :height="imageHeight"
      :path="`/projects/${project.slug.current}`"
    />
  </div>
</template>

<style scoped>
.next-project {
  align-items: center;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: var(--gap-l);
  height: 100vh;
  justify-content: center;
  padding: var(--grid-margin);
  position: sticky;
  width: 100%;
}
.next-project .back-link {
  color: var(--color-white);
  cursor: pointer;
  font-size: 14rem;
  font-weight: 400;
  opacity: 0.7;
  position: absolute;
  top: var(--grid-margin);
}
.next-project .back-link:before {
  background-color: var(--color-white);
  bottom: -2rem;
  content: "";
  height: 0.5rem;
  position: absolute;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform 0.15s ease-in-out;
  width: 100%;
  z-index: -1;
}
.next-project .back-link:hover:before {
  transform: scaleX(1);
  transform-origin: left;
}
.next-project img {
  aspect-ratio: 16/9;
  border-radius: 12rem;
  cursor: pointer;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: calc(var(--grid-column) * 6 + var(--grid-gutter) * 5);
}
.next-project h4 {
  bottom: -60rem;
  color: var(--color-white);
  font-size: 24rem;
  font-weight: 500;
  left: 50%;
  position: absolute;
  text-align: center;
  transform: translate(-50%);
}
@media screen and (max-width: 900px) {
  .next-project h4 {
    bottom: -45rem;
    font-size: 18rem;
    width: 100%;
  }
}
.image-container {
  position: relative;
}
.image-container .tag {
  background-color: var(--color-white);
  border-radius: 50rem;
  color: var(--color-bg-dark);
  font-size: 24rem;
  font-weight: 500;
  padding: 8rem 16rem;
  position: absolute;
}
.image-container .tag.green {
  background-color: var(--color-pop-green);
}
.image-container .tag.top-right {
  right: -60rem;
  rotate: -8deg;
  top: -20rem;
}
@media screen and (max-width: 900px) {
  .image-container .tag.top-right {
    display: none;
  }
}
.image-container .tag.bottom-left {
  bottom: -20rem;
  left: -60rem;
  rotate: 9deg;
}
@media screen and (max-width: 900px) {
  .image-container .tag.bottom-left {
    background-color: var(--color-pop-green);
    bottom: unset;
    font-size: 18rem;
    left: -5rem;
    rotate: -8deg;
    top: -10rem;
  }
}
</style>
