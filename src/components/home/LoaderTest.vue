<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import LottieAnimation from "@/components/LottieAnimation.vue";
import SolidButton from "@/components/ui/SolidButton.vue";
import { useAudioStore, useExperienceStore } from "@/stores";
import { useAudio } from "@/utils/audio";
import { gsap, SplitText } from "@/utils/lenis";

const experienceStore = useExperienceStore();
const audioStore = useAudioStore();
const { isReady, hasEntered } = storeToRefs(experienceStore);
const audio = useAudio();

const lottieCompleted = ref(false);
const lottieLoaded = ref(false);
const text = ref<HTMLElement | null>(null);
const split = ref<SplitText | null>(null);

onMounted(() => {
  if (text.value) {
    split.value = new SplitText(text.value, {
      type: "lines",
      tag: "span",
      linesClass: "line",
    });
    gsap.set(split.value.lines, { yPercent: -100, opacity: 0 });
  }
});

watch(lottieCompleted, (done) => {
  if (!done || !split.value) return;
  gsap.to(split.value.lines, {
    yPercent: 0,
    opacity: 1,
    stagger: { each: 0.1 },
    ease: "power1.out",
    duration: 0.6,
  });
});

onBeforeUnmount(() => {
  split.value?.revert();
});

const enterWithSound = () => {
  audio.play("ambient", true);
  experienceStore.setHasEntered();
};

const enterWithoutSound = () => {
  audio.mute(true);
  audio.play("ambient", true);
  audioStore.setEnabled(false);
  experienceStore.setHasEntered();
};
</script>

<template>
  <Transition name="loader">
    <div v-if="!hasEntered" class="loader">
      <LottieAnimation
        class="lottie"
        name="loader"
        :autoplay="true"
        :loop="false"
        @on-complete="lottieCompleted = true"
        @on-animation-loaded="lottieLoaded = true"
      />
      <p ref="text" class="text" :style="{ opacity: lottieLoaded ? 1 : 0 }">
        motion &amp; sound designer based in paris
      </p>
      <SolidButton
        :class="['enter', isReady && lottieCompleted && 'show']"
        label="enter with sound"
        @click="enterWithSound"
      />
      <button
        :class="['no-sound', isReady && lottieCompleted && 'show']"
        @click="enterWithoutSound"
      >
        enter without sound
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.loader {
  align-items: center;
  background: var(--color-bg-dark);
  color: var(--color-white);
  display: flex;
  flex-direction: column;
  font-size: 24rem;
  font-weight: 500;
  inset: 0;
  justify-content: center;
  position: fixed;
  transform-origin: top center;
  transition: transform 0.5s var(--ease-quad-in-out);
  z-index: 1000;
}
.loader .lottie {
  height: auto;
  margin-bottom: 24rem;
  margin-top: -100rem;
  max-width: calc(100% - var(--grid-margin) * 2);
  width: 300px;
}
.loader .text {
  margin-top: -100rem;
  max-width: calc(100% - var(--grid-margin) * 2);
  width: 300px;
  font-size: 24rem;
  margin-bottom: 32rem;
  overflow: hidden;
  text-align: center;
}
.loader .text :deep(.line) {
  display: block;
  overflow: hidden;
}
.loader .enter {
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease-out;
  transition-delay: 0.2s;
}
.loader .enter.show {
  opacity: 1;
  pointer-events: auto;
}
.loader .no-sound {
  background: none;
  bottom: var(--grid-margin);
  color: var(--color-white);
  cursor: pointer;
  font-size: 14rem;
  font-weight: 400;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  transform: translateY(20rem);
  transition: opacity 0.3s ease-out, transform 0.3s ease-out;
  transition-delay: 0.3s;
}
.loader .no-sound.show {
  opacity: 0.7;
  pointer-events: all;
  transform: translateY(0);
}
.loader .no-sound:before {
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
.loader .no-sound:hover:before {
  transform: scaleX(1);
  transform-origin: left;
}
.loader .percentage {
  bottom: var(--grid-margin);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  left: var(--grid-margin);
  margin: 0;
  position: absolute;
  right: var(--grid-margin);
}
.loader span {
  display: inline-block;
  width: calc(100% - 35rem);
}
.loader-leave-active {
  transform: translateY(0);
}
.loader-leave-active p {
  transition: opacity 0.3s ease-out;
}
.loader-leave-to {
  transform: translateY(100%);
}
.loader-leave-to p {
  opacity: 0;
}
</style>
