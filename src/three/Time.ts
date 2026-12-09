import { EventEmitter } from "./EventEmitter";

export class Time extends EventEmitter {
  start: number;
  current: number;
  elapsed: number;
  delta: number;
  rafId: number | null = null;
  isRunning = false;
  lastTime = 0;

  constructor() {
    super();
    this.start = performance.now();
    this.current = this.start;
    this.lastTime = this.start;
    this.elapsed = 0;
    this.delta = 16;
    this.startLoop();
  }

  startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop();
  }

  loop = () => {
    if (!this.isRunning) return;
    const now = performance.now();
    this.delta = now - this.lastTime;
    this.lastTime = now;
    this.delta = Math.min(this.delta, 50);
    this.elapsed += this.delta;
    this.current = now;
    this.trigger("tick");
    this.rafId = requestAnimationFrame(this.loop);
  };

  pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resume() {
    if (!this.isRunning) {
      this.startLoop();
    }
  }

  destroy() {
    this.pause();
    this.off("*");
  }
}
