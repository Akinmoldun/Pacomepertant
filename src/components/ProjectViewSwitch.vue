<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useExperienceStore, useHomeViewStore } from "@/stores";
import { useAudio } from "@/utils/audio";

const experienceStore = useExperienceStore();
const { experience } = storeToRefs(experienceStore);
const homeViewStore = useHomeViewStore();
const { mode } = storeToRefs(homeViewStore);
const audio = useAudio();

const setMode = (nextMode: "spiral" | "list") => {
  if (mode.value === nextMode) return;
  homeViewStore.setMode(nextMode);
  if (experience.value?.world) {
    if (nextMode === "spiral") {
      audio.play("spiral");
      experience.value.world.revealProjects();
    } else {
      audio.play("list");
      experience.value.world.hideProjects();
    }
  }
};
</script>

<template>
  <div class="switch">
    <div :class="['button', { active: mode === 'spiral' }]">
      <button @click="setMode('spiral')">
        <span>spiral</span>
        <span>spiral</span>
      </button>
    </div>
    <span class="dot" />
    <div :class="['button', { active: mode === 'list' }]">
      <button @click="setMode('list')">
        <span>list</span>
        <span>list</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.switch {
  align-items: center;
  display: flex;
  gap: 20rem;
  left: 50%;
  position: fixed;
  top: calc(var(--grid-margin) + 15rem);
  transform: translate(-50%);
  z-index: 20;
}
.switch .button {
  border: none;
  color: var(--color-white);
  display: flex;
  font-size: 18rem;
  font-weight: 500;
  min-width: 60rem;
  opacity: 0.4;
  transition: opacity 0.3s ease-out;
}
.switch .button:first-child {
  justify-content: flex-end;
}
.switch .button button {
  cursor: pointer;
  overflow: hidden;
  position: relative;
}
.switch .button button span {
  display: block;
  transition: transform 0.3s var(--ease-spring), opacity 0.3s ease;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}
.switch .button button span:nth-child(2) {
  left: 0;
  opacity: 0;
  position: absolute;
  top: 0;
  transform: translateY(-100%);
}
.switch .button button:hover span:first-child {
  opacity: 0;
  transform: translateY(100%);
}
.switch .button button:hover span:nth-child(2) {
  opacity: 1;
  transform: translateY(0);
}
.switch .button.active {
  opacity: 1;
}
.switch .button.active button span:first-child {
  opacity: 0;
  transform: translateY(100%);
}
.switch .button.active button span:nth-child(2) {
  opacity: 1;
  transform: translateY(0);
}
.switch .dot {
  background-color: var(--color-white);
  border-radius: 50%;
  height: 8rem;
  width: 8rem;
}
</style>
