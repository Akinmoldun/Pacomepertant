import { PlaneGeometry, Scene } from "three";
import type { ProjectItem } from "@/data/content";
import { audioManager } from "@/utils/audio";
import type { Experience } from "./Experience";
import type { Logics } from "./Logics";
import { ProjectPlane } from "./ProjectPlane";

export class World {
  experience: Experience;
  logics: Logics;
  scene: Scene;
  projects: ProjectItem[];
  projectPlanes: ProjectPlane[] = [];
  hoveredProject: ProjectPlane | null = null;
  private onNavigate: (path: string) => void;

  constructor(
    experience: Experience,
    projects: ProjectItem[],
    onNavigate: (path: string) => void
  ) {
    this.experience = experience;
    this.logics = this.experience.logics;
    this.scene = this.experience.scene;
    this.projects = projects;
    this.onNavigate = onNavigate;

    this.initProjectPlanes();

    this.experience.controls.on("click", () => {
      if (
        this.hoveredProject &&
        this.hoveredProject.hiddenProgress < 0.01 &&
        this.experience.isActive
      ) {
        this.experience.canvas.style.cursor = "default";
        audioManager.play("longclick");
        this.onNavigate(`/projects/${this.hoveredProject.project.slug.current}`);
        this.hideProjects();
      }
    });

    this.experience.controls.on("tap", (event: TouchEvent) => {
      if (!this.experience.isActive || this.logics.menuOpened) return;
      this.handleTap(event);
    });
  }

  private getTappedPlane(event: TouchEvent): ProjectPlane | null {
    const touch = event.changedTouches[0];
    if (!touch) return null;

    const nx = (touch.clientX / this.experience.sizes.width) * 2 - 1;
    const ny = -(touch.clientY / this.experience.sizes.height) * 2 + 1;
    this.experience.controls.normalizedMouse.set(nx, ny);
    this.experience.raycaster.update();

    const hits = this.experience.raycaster.intersectObjects(this.projectPlanes);
    if (!hits.length) return null;
    const hit = hits[0];
    if (!hit || !hit.face) return null;

    const plane = hit.object as ProjectPlane;
    const isFront =
      hit.face.normal
        .clone()
        .transformDirection(plane.matrixWorld)
        .dot(this.experience.raycaster.ray.direction) < 0;

    if (plane.hiddenProgress >= 0.01 || !isFront) return null;
    return plane;
  }

  private handleTap(event: TouchEvent) {
    const tapped = this.getTappedPlane(event);
    if (tapped) {
      audioManager.play("longclick");
      this.onNavigate(`/projects/${tapped.project.slug.current}`);
      this.hideProjects();
    }
  }

  private initProjectPlanes() {
    const geometry = new PlaneGeometry(1, 1, 8, 8);
    const totalCount = this.projects.length * 2;
    [...this.projects, ...this.projects].forEach((project, idx) => {
      const plane = new ProjectPlane(
        this.experience,
        idx,
        project,
        totalCount,
        geometry
      );
      this.projectPlanes.push(plane);
    });
  }

  private checkHoveredProject() {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover || this.logics.menuOpened) {
      return;
    }

    if (this.experience.raycaster) {
      const hits = this.experience.raycaster.intersectObjects(
        this.projectPlanes
      );
      if (hits.length > 0) {
        const hit = hits[0];
        if (!hit || !hit.face) return;
        const plane = hit.object as ProjectPlane;
        if (this.hoveredProject === plane) return;

        this.hoveredProject?.setHovered(false);
        const normalWorld = hit.face.normal
          .clone()
          .transformDirection(plane.matrixWorld);
        const rayDir = this.experience.raycaster.ray.direction;

        if (
          normalWorld.dot(rayDir) < 0 &&
          plane &&
          !plane.isHovered &&
          plane.hiddenProgress < 0.01 &&
          this.experience.isActive
        ) {
          this.hoveredProject = plane;
          this.hoveredProject.setHovered(true);
          this.experience.canvas.style.cursor = "pointer";
          audioManager.play("hover");
          this.logics.hoverProject(this.hoveredProject.project);
        } else {
          this.experience.canvas.style.cursor = "default";
          this.hoveredProject?.setHovered(false);
          this.hoveredProject = null;
          this.logics.hoverProject(null);
        }
      } else {
        this.experience.canvas.style.cursor = "default";
        this.hoveredProject?.setHovered(false);
        this.hoveredProject = null;
        this.logics.hoverProject(null);
      }
    }
  }

  hideProjects() {
    for (const [idx, plane] of this.projectPlanes.entries()) {
      setTimeout(() => {
        plane.hide();
      }, (idx % 4) * 30);
    }
  }

  revealProjects() {
    this.experience.resume();
    for (const [idx, plane] of this.projectPlanes.entries()) {
      setTimeout(() => {
        plane.reveal();
      }, (idx % 4) * 50);
    }
  }

  update() {
    this.checkHoveredProject();
    for (const plane of this.projectPlanes) {
      plane.update();
    }
  }

  destroy() {
    this.experience.controls.off("click");
    this.experience.controls.off("tap");
  }
}
