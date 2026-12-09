import { PerspectiveCamera } from "three";
import type { Experience } from "./Experience";

export class Camera {
  experience: Experience;
  sizes: Experience["sizes"];
  scene: Experience["scene"];
  canvas: HTMLCanvasElement;
  instance!: PerspectiveCamera;

  constructor(experience: Experience) {
    this.experience = experience;
    this.sizes = this.experience.sizes;
    this.scene = this.experience.scene;
    this.canvas = this.experience.canvas;
    this.setInstance();
  }

  private setInstance() {
    this.instance = new PerspectiveCamera(
      this.sizes.width < 900 ? 45 : 35,
      this.sizes.width / this.sizes.height,
      0.1,
      100
    );
    this.instance.position.set(0, 0, 8);
    this.scene.add(this.instance);
  }

  resize() {
    this.instance.aspect = this.sizes.width / this.sizes.height;
    this.instance.fov = this.sizes.width < 900 ? 45 : 35;
    this.instance.updateProjectionMatrix();
  }
}
