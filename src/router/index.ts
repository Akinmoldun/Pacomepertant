import { createRouter, createWebHistory } from "vue-router";
import { storeToRefs } from "pinia";
import { PORTFOLIO_CONTENT } from "@/data/content";
import { useExperienceStore, useHomeViewStore } from "@/stores";
import AboutView from "@/views/AboutView.vue";
import HomeView from "@/views/HomeView.vue";
import NotFoundView from "@/views/NotFoundView.vue";
import ProjectDetailView from "@/views/ProjectDetailView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "index",
      component: HomeView,
      meta: { transitionName: "fade" },
    },
    {
      path: "/about",
      name: "about",
      component: AboutView,
      meta: { transitionName: "fade" },
    },
    {
      path: "/projects/:slug",
      name: "projects-slug",
      component: ProjectDetailView,
      meta: { transitionName: "project" },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: NotFoundView,
      meta: { transitionName: "fade" },
    },
  ],
});

router.beforeEach((to, from) => {
  const experienceStore = useExperienceStore();
  const { experience } = storeToRefs(experienceStore);
  const homeViewStore = useHomeViewStore();
  const { mode } = storeToRefs(homeViewStore);

  if (to.name === "projects-slug") {
    const slug = String(to.params.slug || "");
    const exists = PORTFOLIO_CONTENT.projects.some((p) => p.slug.current === slug);
    if (!exists) {
      return { name: "not-found" };
    }
  }

  if (to.path === "/about" && from.fullPath === "/") {
    experience.value?.world?.hideProjects();
  }

  if (
    to.path === "/" &&
    (from.fullPath.includes("/projects") || from.fullPath.includes("/about")) &&
    mode.value === "spiral"
  ) {
    setTimeout(() => {
      experience.value?.world?.revealProjects();
    }, 300);
  }
});

export default router;
