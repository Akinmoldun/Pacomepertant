<script setup lang="ts">
import { ref } from "vue";
import LottieAnimation from "@/components/LottieAnimation.vue";
import { useAudio, type SoundKey } from "@/utils/audio";
import HeaderLogoTag from "./HeaderLogoTag.vue";

const lottieRef = ref<InstanceType<typeof LottieAnimation> | null>(null);
const faces = ["face1", "face3", "face4", "face5"] as const;
const faceIndex = ref(0);
const audio = useAudio();

const handleClick = () => {
  faceIndex.value = (faceIndex.value + 1) % faces.length;
  if (lottieRef.value) {
    audio.play(`smiley${faceIndex.value + 1}` as SoundKey);
    lottieRef.value.play();
  }
};
</script>

<template>
  <div class="wrapper">
    <LottieAnimation
      ref="lottieRef"
      class="logo"
      :name="faces[faceIndex]"
      :autoplay="true"
      :loop="false"
      @click="handleClick"
    />
    <HeaderLogoTag />
  </div>
</template>

<style scoped>
.wrapper {
  cursor: pointer;
  height: 64rem;
  left: var(--grid-margin);
  position: fixed;
  top: var(--grid-margin);
  width: 64rem;
  z-index: 20;
}
.wrapper :deep(.logo-tag-wrapper) {
  opacity: 0;
  transform: scale(0.5) translate(-10%);
  transform-origin: left center;
  transition: opacity 0.2s ease-out, transform 0.5s var(--ease-spring);
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper:hover :deep(.logo-tag-wrapper) {
    opacity: 1;
    transform: scale(1) rotate(-5deg) translate(0) translateY(-12rem);
  }
}
.wrapper:active :deep(.logo-tag-wrapper) {
  transform: scale(0.95) rotate(-5deg) translate(0) translateY(-12rem);
}
.logo {
  height: 100%;
  transition: transform 0.2s ease-out;
  width: 100%;
}
.logo:active {
  transform: scale(0.9);
}
</style>
