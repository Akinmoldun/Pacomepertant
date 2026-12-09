import { ref } from "vue";
import { defineStore } from "pinia";
import {
  PORTFOLIO_CONTENT,
  type MuxVideoObject,
  type ProjectItem,
  type SocialLink,
} from "@/data/content";
import type { Experience } from "@/three/Experience";

export const useContentStore = defineStore("content", () => {
  const projects = ref<ProjectItem[]>(PORTFOLIO_CONTENT.projects);
  const socialLinks = ref<SocialLink[]>(PORTFOLIO_CONTENT.socialLinks);
  const email = ref<string>(PORTFOLIO_CONTENT.email);
  const showreel = ref<MuxVideoObject>(PORTFOLIO_CONTENT.showreel);

  function setContent(content: {
    projects: ProjectItem[];
    socialLinks: SocialLink[];
    email: string;
    showreel: MuxVideoObject;
  }) {
    projects.value = content.projects;
    socialLinks.value = content.socialLinks;
    email.value = content.email;
    showreel.value = content.showreel;
  }

  function getProjectBySlug(slug: string): ProjectItem | undefined {
    return projects.value.find((p) => p.slug.current === slug);
  }

  function getNextProject(slug: string): ProjectItem | null {
    const idx = projects.value.findIndex((p) => p.slug.current === slug);
    if (idx === -1) return null;
    return projects.value[(idx + 1) % projects.value.length] ?? null;
  }

  return {
    projects,
    socialLinks,
    email,
    showreel,
    setContent,
    getProjectBySlug,
    getNextProject,
  };
});

export const useAudioStore = defineStore("audio", () => {
  const enabled = ref(true);
  function setEnabled(val: boolean) {
    enabled.value = val;
  }
  return { enabled, setEnabled };
});

export const useMenuStore = defineStore("menu", {
  state: () => ({
    isOpened: false,
  }),
  actions: {
    toggleMenu() {
      this.isOpened = !this.isOpened;
    },
    openMenu() {
      this.isOpened = true;
    },
    closeMenu() {
      this.isOpened = false;
    },
  },
});

export const useHomeViewStore = defineStore("homeview", () => {
  const mode = ref<"spiral" | "list">("spiral");
  function setMode(nextMode: "spiral" | "list") {
    mode.value = nextMode;
  }
  return { mode, setMode };
});

export const useExperienceStore = defineStore("experience", {
  state: () => ({
    experience: null as Experience | null,
    progress: 0,
    targetProgress: 0,
    isReady: false,
    hasEntered: false,
    _rafId: 0,
  }),
  actions: {
    setExperience(exp: Experience) {
      this.experience = exp;
      const resources = exp.resources;
      if (!resources) return;

      const updateTarget = () => {
        this.targetProgress = (resources.loaded / resources.toLoad) * 100;
      };
      updateTarget();
      resources.on("fileLoaded", updateTarget);
      resources.on("ready", () => {
        this.targetProgress = 100;
        const waitForFill = () => {
          if (Math.abs(this.progress - 100) < 0.5) {
            this.isReady = true;
            resources.off("fileLoaded");
            resources.off("ready");
            if (this._rafId) cancelAnimationFrame(this._rafId);
          } else {
            this._rafId = requestAnimationFrame(waitForFill);
          }
        };
        waitForFill();
      });
      this.easeProgress();
    },
    setHasEntered(val = true, reveal = true) {
      this.hasEntered = val;
      if (reveal && typeof window !== "undefined" && window.location.pathname === "/") {
        setTimeout(() => {
          this.experience?.world?.revealProjects();
        }, 200);
      }
    },
    toggleMenu(forceState: boolean | null = null) {
      if (this.experience) {
        this.experience.logics.toggleMenu(forceState);
      }
    },
    easeProgress() {
      const tick = () => {
        this.progress += (this.targetProgress - this.progress) * 0.02;
        this._rafId = requestAnimationFrame(tick);
      };
      this._rafId = requestAnimationFrame(tick);
    },
    destroy() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      this.experience?.destroy();
      this.experience = null;
      this.progress = 0;
      this.targetProgress = 0;
      this.isReady = false;
    },
  },
});
