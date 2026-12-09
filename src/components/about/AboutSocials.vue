<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useBreakpoint } from "@/composables/useBreakpoint";
import { useContentStore } from "@/stores";
import { useAudio } from "@/utils/audio";
import AboutImageTrail from "./AboutImageTrail.vue";

const { socialLinks } = storeToRefs(useContentStore());
const audio = useAudio();
const { hover } = useBreakpoint();
</script>

<template>
  <div class="wrapper">
    <AboutImageTrail v-if="hover" />
    <div class="socials">
      <a
        v-for="(item, idx) in socialLinks"
        :key="idx"
        :href="item.url"
        target="_blank"
        rel="noopener noreferrer"
        class="social-link"
        :aria-label="item.label"
        @mouseenter="audio.play('hover')"
      >
        {{ item.label }}
      </a>
    </div>
    <p class="credits">
      design
      <a href="https://x.com/louis_bcqt" target="_blank" rel="noopener noreferrer">
        @louis_bcqt
      </a>
      | development
      <a href="https://x.com/colindmg" target="_blank" rel="noopener noreferrer">
        @colindmg
      </a>
    </p>
  </div>
</template>

<style scoped>
.wrapper {
  min-height: 100vh;
  padding: var(--grid-margin);
  pointer-events: none;
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
}
.wrapper .socials {
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
  flex-direction: column;
  text-align: center;
}
.wrapper .socials .social-link {
  color: var(--color-text-light);
  font-size: 64rem;
  font-weight: 500;
  padding-block: 6rem;
  pointer-events: all;
  text-decoration: none;
  text-transform: lowercase;
  transition: color 0.3s ease;
  transition: opacity 0.3s ease;
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper .socials .social-link:hover {
    opacity: 1;
    transition: none;
  }
}
.wrapper .socials .social-link:first-child {
  padding-top: 0;
}
.wrapper .socials .social-link:last-child {
  padding-bottom: 0;
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper .socials .social-link:hover {
    color: var(--color-accent);
  }
}
@media screen and (hover: hover) and (pointer: fine) {
  .wrapper .socials:has(.social-link:hover) .social-link:not(:hover) {
    opacity: 0.4;
  }
}
.wrapper .credits {
  bottom: 16rem;
  font-size: 14rem;
  opacity: 0.6;
  position: absolute;
  text-align: center;
  width: 100%;
}
.wrapper .credits a {
  color: var(--color-accent);
  pointer-events: all;
  position: relative;
  text-decoration: none;
  text-underline-offset: 4rem;
}
.wrapper .credits a:before {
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
.wrapper .credits a:hover:before {
  transform: scaleX(1);
  transform-origin: left;
}
@media screen and (max-width: 900px) {
  .wrapper .credits {
    display: none;
  }
}
</style>
