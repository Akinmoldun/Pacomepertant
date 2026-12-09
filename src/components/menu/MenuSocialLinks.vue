<script setup lang="ts">
import { storeToRefs } from "pinia";
import BehanceIcon from "@/components/icons/BehanceIcon.vue";
import InstagramIcon from "@/components/icons/InstagramIcon.vue";
import LinkedinIcon from "@/components/icons/LinkedinIcon.vue";
import TwitterIcon from "@/components/icons/TwitterIcon.vue";
import { useContentStore, useMenuStore } from "@/stores";

const { socialLinks } = storeToRefs(useContentStore());
const { isOpened } = storeToRefs(useMenuStore());
</script>

<template>
  <div :class="['menu-social-links', isOpened ? 'opened' : 'closed']">
    <a
      v-for="(item, idx) in socialLinks"
      :key="idx"
      :href="item.url"
      target="_blank"
      rel="noopener noreferrer"
      class="social-link"
      :aria-label="item.label"
    >
      <span class="social-link-inner">
        <InstagramIcon v-if="item.url.includes('instagram.com')" />
        <TwitterIcon
          v-else-if="item.url.includes('twitter.com') || item.url.includes('x.com')"
        />
        <BehanceIcon v-else-if="item.url.includes('behance.net')" />
        <LinkedinIcon v-else-if="item.url.includes('linkedin.com')" />
      </span>
    </a>
  </div>
</template>

<style scoped>
.menu-social-links {
  display: flex;
  will-change: opacity, transform;
}
.menu-social-links.closed {
  opacity: 0;
  transform: translateY(-10px) translate(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
  transition-delay: 0s;
}
.menu-social-links.opened {
  opacity: 1;
  transform: translateY(0) translate(0);
  transition: opacity 0.5s ease, transform 0.5s ease;
  transition-delay: 0.4s;
}
.menu-social-links .social-link {
  display: block;
  padding: 0 4rem;
}
.menu-social-links .social-link:last-child {
  padding-right: 0;
}
.menu-social-links .social-link:first-child {
  padding-left: 0;
}
.menu-social-links .social-link-inner {
  align-items: center;
  background-color: var(--color-bg-dark);
  border-radius: 50%;
  color: var(--color-white);
  display: flex;
  height: 48rem;
  justify-content: center;
  transition: transform 0.3s ease, background-color 0.3s ease, color 0.3s ease;
  width: 48rem;
}
.menu-social-links:has(.social-link:hover)
  .social-link:not(:hover)
  .social-link-inner {
  background-color: var(--color-grey);
  color: var(--color-black);
  transform: scale(0.9);
}
</style>
