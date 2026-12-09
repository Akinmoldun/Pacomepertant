<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useExperienceStore, useMenuStore } from "@/stores";
import MenuButton from "./MenuButton.vue";
import MenuContent from "./MenuContent.vue";
import MenuOverlay from "./MenuOverlay.vue";

const menuStore = useMenuStore();
const experienceStore = useExperienceStore();
const { isOpened } = storeToRefs(menuStore);

const handleToggle = () => {
  menuStore.toggleMenu();
  experienceStore.toggleMenu();
};
</script>

<template>
  <nav class="wrapper">
    <MenuButton :is-menu-open="isOpened" @click="handleToggle" />
    <MenuContent :is-menu-open="isOpened" />
    <Transition name="fade">
      <MenuOverlay v-if="isOpened" @click="handleToggle" />
    </Transition>
  </nav>
</template>

<style scoped>
.wrapper {
  position: fixed;
  right: var(--grid-margin);
  top: var(--grid-margin);
  z-index: 20;
}
</style>
