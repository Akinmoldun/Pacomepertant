<script setup lang="ts">
import { storeToRefs } from "pinia";
import SoundOnIcon from "@/components/icons/SoundOnIcon.vue";
import SoundOffIcon from "@/components/icons/SoundOffIcon.vue";
import { useAudioStore } from "@/stores";
import { useAudio } from "@/utils/audio";

const audioStore = useAudioStore();
const { enabled } = storeToRefs(audioStore);
const audio = useAudio();

const toggleSound = () => {
  if (enabled.value) {
    audio.play("click");
    audio.mute(true);
  } else {
    audio.mute(false);
    audio.play("click");
  }
  audioStore.setEnabled(!enabled.value);
};
</script>

<template>
  <button class="sound-button" aria-label="Toggle sound" @click="toggleSound">
    <Transition name="iconfade">
      <SoundOnIcon v-if="enabled" key="on" />
      <SoundOffIcon v-else key="off" class="absolute" />
    </Transition>
    <div class="background" />
  </button>
</template>

<style scoped>
.sound-button {
  align-items: center;
  border-radius: 50%;
  bottom: var(--grid-margin);
  color: var(--color-bg-dark);
  display: flex;
  height: 48rem;
  justify-content: center;
  pointer-events: all;
  position: fixed;
  right: var(--grid-margin);
  width: 48rem;
  z-index: 10;
}
.sound-button .absolute {
  position: absolute;
}
.sound-button .background {
  background-color: var(--color-white);
  border-radius: 50%;
  height: 100%;
  position: absolute;
  transition: transform 0.15s ease-out;
  width: 100%;
  z-index: -1;
}
.sound-button svg {
  height: 16rem;
  width: 16rem;
}
@media screen and (hover: hover) and (pointer: fine) {
  .sound-button:hover .background {
    transform: scale(0.9);
  }
}
</style>
