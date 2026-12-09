import { Raycaster as ThreeRaycaster, Vector2 } from "three";
import type { Experience } from "./Experience";

export class Raycaster extends ThreeRaycaster {
  declare camera: Experience["camera"]["instance"];
  mouse: Vector2;

  constructor(experience: Experience) {
    super();
    this.camera = experience.camera.instance;
    this.mouse = experience.controls.normalizedMouse;
  }

  update() {
    this.setFromCamera(this.mouse, this.camera);
  }
}
