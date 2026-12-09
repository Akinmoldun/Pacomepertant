<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useContentStore, useExperienceStore, useMenuStore } from "@/stores";
import { useAudio } from "@/utils/audio";
import { gsap } from "@/utils/lenis";

const props = defineProps<{
  isMenuOpen: boolean;
}>();

const { email } = useContentStore();
const menuStore = useMenuStore();
const experienceStore = useExperienceStore();
const audio = useAudio();
const route = useRoute();

const links = [
  {
    text: "works",
    href: "/",
    isMail: false,
    closeMenu: true,
    onClick: () => audio.play("menuhome"),
  },
  {
    text: "about",
    href: "/about",
    isMail: false,
    closeMenu: true,
    onClick: () => audio.play("menuabout"),
  },
  {
    text: "contact",
    href: `mailto:${email}`,
    isMail: true,
    closeMenu: false,
  },
];

const linkRefs = ref<HTMLElement[]>([]);

onMounted(() => {
  gsap.set(linkRefs.value, { y: -20, x: 20, opacity: 0 });
});

watch(
  () => props.isMenuOpen,
  (opened) => {
    if (opened) {
      gsap.killTweensOf(linkRefs.value);
      gsap.to(linkRefs.value, {
        y: 0,
        x: 0,
        opacity: 1,
        duration: 0.5,
        delay: 0.2,
        ease: "power2.out",
        stagger: 0.1,
      });
    } else {
      gsap.killTweensOf(linkRefs.value);
      gsap.to(linkRefs.value, {
        y: -20,
        x: 20,
        opacity: 0,
        duration: 0.2,
        ease: "power4.out",
        stagger: -0.05,
      });
    }
  }
);
</script>

<template>
  <div :class="['links', props.isMenuOpen ? 'opened' : 'closed']">
    <div v-for="item in links" :key="item.text" ref="linkRefs" class="link">
      <a v-if="item.isMail" :href="item.href">
        <span>{{ item.text }}</span>
      </a>
      <RouterLink
        v-else
        :to="item.href"
        @click="
          () => {
            if (item.closeMenu) {
              menuStore.closeMenu();
              experienceStore.toggleMenu(false);
            }
            if (item.onClick && item.href !== route.path) {
              item.onClick();
            }
          }
        "
      >
        <span>{{ item.text }}</span>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.links {
  display: flex;
  flex-direction: column;
  gap: var(--gap-s);
  pointer-events: none;
}
.links.opened {
  pointer-events: auto;
}
.links .link {
  cursor: pointer;
  font-size: 80rem;
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 100%;
  margin: 0;
  position: relative;
  transition: padding-left 0.5s var(--ease-spring);
  width: -moz-fit-content;
  width: fit-content;
}
.links .link:before {
  background-color: var(--color-bg-dark);
  border-radius: 24rem;
  content: "";
  height: 24rem;
  left: 0;
  opacity: 0;
  position: absolute;
  top: 50%;
  transform: translateY(-50%) scale(0);
  transition: transform 0.5s var(--ease-spring), opacity 0.5s var(--ease-spring);
  width: 24rem;
}
@media screen and (hover: hover) and (pointer: fine) {
  .links .link:hover {
    padding-left: 40rem;
  }
  .links .link:hover:before {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
}
</style>
