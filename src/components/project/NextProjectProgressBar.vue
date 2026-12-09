<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useAudio } from "@/utils/audio";
import { lerp } from "@/utils/lenis";

const props = defineProps<{
  path: string;
  height: number;
}>();

const MAX_DELTA = 1000;
const router = useRouter();
const audio = useAudio();
const progress = ref(0);
let targetProgress = 0;
const isAtBottom = ref(false);
const isHolding = ref(false);
let accDelta = 0;
let lastWheelTime = Date.now();
let rafId: number | undefined;

const loop = () => {
  progress.value = lerp(
    progress.value,
    targetProgress,
    targetProgress === 0 ? 0.05 : 0.1
  );
  const now = Date.now();
  if (isHolding.value && now - lastWheelTime > 150) {
    targetProgress = 0;
    accDelta = 0;
  }
  rafId = requestAnimationFrame(loop);
};

const onScroll = () => {
  const atBottom =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 2;
  isAtBottom.value = atBottom;
  if (!atBottom && isHolding.value) {
    isHolding.value = false;
    targetProgress = 0;
    accDelta = 0;
    return;
  }
  if (atBottom && !isHolding.value) {
    isHolding.value = true;
  }
};

const onWheel = (e: WheelEvent) => {
  if (!isHolding.value) return;
  lastWheelTime = Date.now();
  if (e.deltaY <= 0) return;
  accDelta += e.deltaY;
  accDelta = Math.min(accDelta, MAX_DELTA);
  targetProgress = accDelta / MAX_DELTA;
  if (targetProgress >= 1) {
    isHolding.value = false;
    setTimeout(() => {
      router.push(props.path);
      audio.play("longclick");
    }, 300);
  }
};

onMounted(() => {
  rafId = requestAnimationFrame(loop);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false });
});

onUnmounted(() => {
  if (rafId !== undefined) cancelAnimationFrame(rafId);
  document.body.style.overflow = "";
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("wheel", onWheel);
});
</script>

<template>
  <div class="progress-bar-wrapper">
    <div class="progress-bar" :style="{ height: `${height}px` }">
      <div
        class="progress-fill"
        :style="{ transform: `scaleY(${progress})` }"
      />
    </div>
  </div>
</template>

<style scoped>
.progress-bar-wrapper {
  align-items: center;
  bottom: 0;
  display: flex;
  height: 100%;
  position: absolute;
  right: var(--grid-margin);
  top: 0;
  width: 6rem;
}
.progress-bar-wrapper .progress-bar {
  background-color: var(--color-white20);
  border-radius: 100rem;
  overflow: hidden;
  position: relative;
  width: 100%;
}
.progress-bar-wrapper .progress-bar .progress-fill {
  background-color: var(--color-white);
  border-radius: 100rem;
  height: 100%;
  transform: scaleY(0);
  transform-origin: center center;
  width: 6rem;
}
@media screen and (max-width: 900px) {
  .progress-bar-wrapper {
    display: none;
  }
}
</style>
