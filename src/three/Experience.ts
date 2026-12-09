import { Material, Mesh, Scene } from "three";
import { resolveSanityAssetPath, type ProjectItem } from "@/data/content";
import { Camera } from "./Camera";
import { Controls } from "./Controls";
import { Logics } from "./Logics";
import { PostProcessing } from "./PostProcessing";
import { Raycaster } from "./Raycaster";
import { Renderer } from "./Renderer";
import { Resources, type ResourceSource } from "./Resources";
import { Sizes } from "./Sizes";
import { Time } from "./Time";
import { World } from "./World";

export class Experience {
  static instance: Experience | null = null;
  isActive = true;
  canvas!: HTMLCanvasElement;
  logics!: Logics;
  sizes!: Sizes;
  controls!: Controls;
  time!: Time;
  scene!: Scene;
  sources: ResourceSource[] = [];
  resources!: Resources;
  camera!: Camera;
  raycaster!: Raycaster;
  renderer!: Renderer;
  postprocessing!: PostProcessing;
  world?: World;

  constructor(
    canvas: HTMLCanvasElement,
    projects: ProjectItem[],
    onNavigate: (path: string) => void
  ) {
    if (Experience.instance) {
      return Experience.instance;
    }
    Experience.instance = this;
    (window as Window & { experience?: Experience }).experience = this;

    this.canvas = canvas;
    this.logics = new Logics();
    this.sizes = new Sizes();
    this.controls = new Controls(this);
    this.time = new Time();
    this.scene = new Scene();
    this.initSources(projects);
    this.resources = new Resources(this.sources);
    this.camera = new Camera(this);
    this.raycaster = new Raycaster(this);
    this.renderer = new Renderer(this);
    this.postprocessing = new PostProcessing(this);

    this.resources.on("ready", () => {
      this.world = new World(this, projects, onNavigate);
    });
    this.sizes.on("resize", () => {
      this.resize();
    });
    this.time.on("tick", () => {
      this.update();
    });
  }

  static getInstance(): Experience {
    if (!Experience.instance) {
      throw new Error("Experience not initialized");
    }
    return Experience.instance;
  }

  private initSources(projects: ProjectItem[]) {
    this.sources = projects.map((project) => ({
      type: "texture",
      name: project.title.replace(/\s+/g, "").toLowerCase(),
      path: resolveSanityAssetPath(project.thumbnail),
    }));
  }

  resize() {
    this.camera.resize();
    this.renderer.resize();
    this.postprocessing.resize();
  }

  pause() {
    if (!this.isActive) return;
    this.isActive = false;
    this.time.pause();
    this.controls.pause();
    this.renderer.instance.setAnimationLoop(null);
  }

  resume() {
    if (this.isActive) return;
    this.isActive = true;
    this.time.resume();
    this.controls.resume();
  }

  update() {
    if (!this.isActive) return;
    this.raycaster.update();
    this.controls.update();
    this.postprocessing.update();
    if (this.world) {
      this.world.update();
    }
  }

  destroy() {
    this.sizes.off("resize");
    this.time.off("tick");
    this.world?.destroy();
    this.scene.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.geometry.dispose();
        const mat = obj.material as Material | Material[];
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          for (const key in mat) {
            const val = (mat as unknown as Record<string, unknown>)[key];
            if (val && typeof (val as { dispose?: () => void }).dispose === "function") {
              (val as { dispose: () => void }).dispose();
            }
          }
        }
      }
    });
    this.sizes.destroy();
    this.renderer.instance.forceContextLoss();
    this.renderer.instance.dispose();
    this.postprocessing.dispose();
    this.resources.dispose();
    this.controls.destroy();
    this.scene.clear();
    Experience.instance = null;
  }
}
