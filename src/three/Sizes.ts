import { EventEmitter } from "./EventEmitter";

export class Sizes extends EventEmitter {
  width: number;
  height: number;
  pixelRatio: number;
  private onResizeBound: () => void;

  constructor() {
    super();
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);

    this.onResizeBound = () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.pixelRatio = Math.min(window.devicePixelRatio, 2);
      this.trigger("resize");
    };
    window.addEventListener("resize", this.onResizeBound);
  }

  destroy() {
    window.removeEventListener("resize", this.onResizeBound);
  }
}
