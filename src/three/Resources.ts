import { Texture, TextureLoader } from "three";
import { EventEmitter } from "./EventEmitter";

export interface ResourceSource {
  type: "texture";
  name: string;
  path: string;
}

export class Resources extends EventEmitter {
  sources: ResourceSource[];
  items: Record<string, Texture> = {};
  toLoad: number;
  loaded = 0;
  private textureLoader!: TextureLoader;

  constructor(sources: ResourceSource[]) {
    super();
    this.sources = sources;
    this.toLoad = this.sources.length;
    this.setLoaders();
    this.startLoading();
  }

  private setLoaders() {
    this.textureLoader = new TextureLoader();
  }

  private startLoading() {
    if (this.toLoad === 0) {
      queueMicrotask(() => this.trigger("ready"));
      return;
    }
    for (const source of this.sources) {
      if (source.type === "texture") {
        this.textureLoader.load(
          source.path,
          (texture) => {
            this.sourceLoaded(source, texture);
          },
          undefined,
          () => {
            // Fallback empty texture so loader never stalls
            const fallback = new Texture();
            this.sourceLoaded(source, fallback);
          }
        );
      }
    }
  }

  private sourceLoaded(source: ResourceSource, file: Texture) {
    this.items[source.name] = file;
    this.loaded++;
    this.trigger("fileLoaded", [this.loaded, this.toLoad]);
    if (this.loaded === this.toLoad) {
      this.trigger("ready");
    }
  }

  dispose() {
    for (const item of Object.values(this.items)) {
      if (item instanceof Texture) {
        item.dispose();
      }
    }
  }
}
