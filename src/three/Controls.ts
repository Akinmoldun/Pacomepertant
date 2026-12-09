import { Vector2 } from "three";
import { clamp } from "@/utils/lenis";
import { EventEmitter } from "./EventEmitter";
import type { Experience } from "./Experience";

export class Controls extends EventEmitter {
  experience: Experience;
  canvas: HTMLCanvasElement;
  easing: number;
  minWheelSpeed: number;
  wheelDirection: number;
  wheelDeltaY: number;
  targetWheelDeltaY: number;
  scrollOffset: number;
  normalizedMouse: Vector2;
  isTouchDevice: boolean;
  isPaused = false;
  touchStartX = 0;
  touchStartY = 0;
  lastTouchX = 0;
  touchVelocityX = 0;
  isDragging = false;
  DRAG_THRESHOLD = 8;

  constructor(experience: Experience) {
    super();
    this.experience = experience;
    this.canvas = this.experience.canvas;
    this.easing = 0.1;
    this.wheelDeltaY = 0;
    this.targetWheelDeltaY = 0;
    this.minWheelSpeed = 0.002;
    this.wheelDirection = 1;
    this.scrollOffset = 0;
    this.normalizedMouse = new Vector2(0, 0);
    this.isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    this.onWheel = this.onWheel.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onClick = this.onClick.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);

    this.addEventListeners();
  }

  private addEventListeners() {
    this.canvas.addEventListener("wheel", this.onWheel, { passive: true });
    this.canvas.addEventListener("click", this.onClick);
    window.addEventListener("mousemove", this.onMouseMove, { passive: true });
    if (this.isTouchDevice) {
      this.canvas.addEventListener("touchstart", this.onTouchStart, {
        passive: true,
      });
      this.canvas.addEventListener("touchmove", this.onTouchMove, {
        passive: false,
      });
      this.canvas.addEventListener("touchend", this.onTouchEnd);
    }
  }

  private removeEventListeners() {
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("click", this.onClick);
    window.removeEventListener("mousemove", this.onMouseMove);
    this.canvas.removeEventListener("touchstart", this.onTouchStart);
    this.canvas.removeEventListener("touchmove", this.onTouchMove);
    this.canvas.removeEventListener("touchend", this.onTouchEnd);
  }

  onWheel(e: WheelEvent) {
    if (this.isPaused) return;
    this.targetWheelDeltaY += e.deltaY * 15e-5;
    this.targetWheelDeltaY = clamp(this.targetWheelDeltaY, -2, 2);
    this.wheelDirection = e.deltaY > 0 ? 1 : -1;
  }

  onMouseMove(e: MouseEvent) {
    if (this.isPaused) return;
    this.normalizedMouse.x = (e.clientX / this.experience.sizes.width) * 2 - 1;
    this.normalizedMouse.y =
      -(e.clientY / this.experience.sizes.height) * 2 + 1;
  }

  onClick(e: MouseEvent) {
    if (this.isPaused) return;
    this.trigger("click", [e]);
  }

  onTouchStart(e: TouchEvent) {
    if (this.isPaused) return;
    const touch = e.touches[0];
    if (!touch) return;
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.lastTouchX = touch.clientX;
    this.touchVelocityX = 0;
    this.isDragging = false;
  }

  onTouchMove(e: TouchEvent) {
    if (this.isPaused) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - this.touchStartX;
    if (!this.isDragging && Math.abs(dx) > this.DRAG_THRESHOLD) {
      this.isDragging = true;
    }
    if (this.isDragging) {
      e.preventDefault();
      const delta = -(touch.clientX - this.lastTouchX) * 0.5;
      this.targetWheelDeltaY -= delta * 0.003;
      this.targetWheelDeltaY = clamp(this.targetWheelDeltaY, -2, 2);
      this.wheelDirection = delta < 0 ? 1 : -1;
      this.touchVelocityX = delta;
    }
    this.lastTouchX = touch.clientX;
  }

  onTouchEnd(e: TouchEvent) {
    if (this.isPaused) return;
    if (this.isDragging) {
      this.targetWheelDeltaY -= this.touchVelocityX * 0.002;
      this.targetWheelDeltaY = clamp(this.targetWheelDeltaY, -2, 2);
    } else {
      this.trigger("tap", [e]);
    }
    this.isDragging = false;
    this.touchVelocityX = 0;
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  update() {
    this.wheelDeltaY += (this.targetWheelDeltaY - this.wheelDeltaY) * this.easing;
    this.scrollOffset += this.wheelDeltaY;
    if (Math.abs(this.targetWheelDeltaY) < this.minWheelSpeed) {
      this.targetWheelDeltaY = this.wheelDirection * this.minWheelSpeed;
    }
    this.targetWheelDeltaY *= 0.9;
  }

  destroy() {
    this.removeEventListeners();
  }
}
