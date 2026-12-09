<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useContentStore, useMenuStore } from "@/stores";
import MenuSocialLinks from "./MenuSocialLinks.vue";

const { email } = storeToRefs(useContentStore());
const { isOpened } = storeToRefs(useMenuStore());
</script>

<template>
  <div class="menu-footer">
    <a :href="`mailto:${email}`" :class="isOpened ? 'opened' : 'closed'">
      {{ email }}
    </a>
    <MenuSocialLinks />
  </div>
</template>

<style scoped>
.menu-footer {
  align-items: center;
  bottom: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 20rem;
  justify-content: space-between;
  left: 0;
  padding: var(--gap-20);
  padding-left: 45rem;
  pointer-events: all;
  position: absolute;
  width: 100%;
}
.menu-footer a {
  color: var(--color-bg-dark);
  font-size: 16rem;
  font-weight: 500;
  text-decoration: none;
  will-change: opacity, transform;
}
.menu-footer a.closed {
  opacity: 0;
  transform: translateY(-10px) translate(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
  transition-delay: 0s;
}
.menu-footer a.opened {
  opacity: 1;
  transform: translateY(0) translate(0);
  transition: opacity 0.5s ease, transform 0.5s ease;
  transition-delay: 0.3s;
}
@media screen and (max-width: 900px) {
  .menu-footer {
    padding-left: var(--gap-20);
  }
}
</style>
