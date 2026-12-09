<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { resolveSanityAssetPath, type SanityImageObject } from "@/data/content";
import { gsap } from "@/utils/lenis";

defineProps<{
  styleframes: SanityImageObject[];
}>();

const frameRefs = ref<HTMLElement[]>([]);
let ctx: gsap.Context | null = null;

onMounted(() => {
  ctx = gsap.context(() => {
    frameRefs.value.forEach((frame) => {
      const img = frame.querySelector("img");
      if (!img) return;
      gsap
        .timeline({
          scrollTrigger: {
            trigger: frame,
            start: "top 85%",
            once: true,
          },
        })
        .to(frame, { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" }, 0)
        .to(img, { scale: 1, duration: 1.1, ease: "power3.out" }, 0);
    });
  });
});

onBeforeUnmount(() => {
  ctx?.revert();
});
</script>

<template>
  <div class="styleframes">
    <div
      v-for="(frame, idx) in styleframes"
      :key="`styleframe-${idx}`"
      ref="frameRefs"
      class="styleframe"
    >
      <img :src="resolveSanityAssetPath(frame)" alt="" />
    </div>
  </div>
</template>

<style scoped>
.styleframes {
  display: flex;
  flex-direction: column;
  gap: 32rem;
  justify-content: flex-start;
  padding: 60rem calc(var(--grid-column) * 1 + var(--grid-gutter) * 1)
    calc(var(--grid-column) * 1 + var(--grid-gutter) * 1);
  width: 100%;
}
@media screen and (max-width: 900px) {
  .styleframes {
    gap: 24rem;
    padding: 24rem var(--grid-margin);
  }
}
.styleframes .styleframe {
  border-radius: 14rem;
  display: flex;
  opacity: 0;
  overflow: hidden;
  position: relative;
  transform: scale(0.5);
  transform-origin: center center;
  width: calc(var(--grid-column) * 5 + var(--grid-gutter) * 4);
  will-change: transform, opacity;
}
.styleframes .styleframe img {
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  transform: scale(1.5);
  width: 100%;
  will-change: transform;
}
@media screen and (max-width: 900px) {
  .styleframes .styleframe {
    width: 100%;
  }
}
.styleframes .styleframe:nth-child(2n) {
  align-self: flex-end;
}
</style>
