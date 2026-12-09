import type { ProjectItem } from "@/data/content";
import { EventEmitter } from "./EventEmitter";

export class Logics extends EventEmitter {
  hasEntered = false;
  menuOpened = false;

  constructor() {
    super();
    this.hasEntered = false;
  }

  setEntered(val: boolean) {
    this.hasEntered = val;
  }

  toggleMenu(force: boolean | null = null) {
    if (force === null) {
      this.menuOpened = !this.menuOpened;
    } else {
      this.menuOpened = force;
    }
  }

  hoverProject(project: ProjectItem | null) {
    this.trigger("hoverProject", [project]);
  }
}
