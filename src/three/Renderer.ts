import { NoToneMapping, WebGLRenderer } from "three";
import type { Experience } from "./Experience";

export class Renderer {
  experience: Experience;
  canvas: HTMLCanvasElement;
  sizes: Experience["sizes"];
  scene: Experience["scene"];
  camera: Experience["camera"];
  instance!: WebGLRenderer;

  constructor(experience: Experience) {
    this.experience = experience;
    this.canvas = this.experience.canvas;
    this.sizes = this.experience.sizes;
    this.scene = this.experience.scene;
    this.camera = this.experience.camera;
    this.setInstance();
  }

  private setInstance() {
    this.instance = new WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
      stencil: false,
    });
    this.instance.toneMapping = NoToneMapping;
    this.instance.shadowMap.enabled = false;
    this.instance.setClearColor(0x0e0e0e, 0);
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);
  }

  resize() {
    this.instance.setSize(this.sizes.width, this.sizes.height);
    this.instance.setPixelRatio(this.sizes.pixelRatio);
  }

  update() {
    this.instance.render(this.scene, this.camera.instance);
  }
}
