type Callback = (...args: any[]) => void;

interface ResolvedName {
  original: string;
  value: string;
  namespace: string;
}

export class EventEmitter {
  callbacks: Record<string, Record<string, Callback[]>> = {};

  constructor() {
    this.callbacks = {};
    this.callbacks.base = {};
  }

  on(names: string, callback: Callback): this | false {
    if (typeof names === "undefined" || names === "") {
      console.warn("wrong names");
      return false;
    }
    if (typeof callback === "undefined") {
      console.warn("wrong callback");
      return false;
    }

    this.resolveNames(names).forEach((name) => {
      const resolved = this.resolveName(name);
      if (!(this.callbacks[resolved.namespace] instanceof Object)) {
        this.callbacks[resolved.namespace] = {};
      }
      if (!(this.callbacks[resolved.namespace][resolved.value] instanceof Array)) {
        this.callbacks[resolved.namespace][resolved.value] = [];
      }
      this.callbacks[resolved.namespace][resolved.value].push(callback);
    });

    return this;
  }

  off(names: string): this | false {
    if (typeof names === "undefined" || names === "") {
      console.warn("wrong name");
      return false;
    }

    this.resolveNames(names).forEach((name) => {
      const resolved = this.resolveName(name);
      if (resolved.namespace !== "base" && resolved.value === "") {
        delete this.callbacks[resolved.namespace];
      } else if (resolved.namespace === "base") {
        for (const ns in this.callbacks) {
          if (
            this.callbacks[ns] instanceof Object &&
            this.callbacks[ns][resolved.value] instanceof Array
          ) {
            delete this.callbacks[ns][resolved.value];
            if (Object.keys(this.callbacks[ns]).length === 0) {
              delete this.callbacks[ns];
            }
          }
        }
      } else if (
        this.callbacks[resolved.namespace] instanceof Object &&
        this.callbacks[resolved.namespace][resolved.value] instanceof Array
      ) {
        delete this.callbacks[resolved.namespace][resolved.value];
        if (Object.keys(this.callbacks[resolved.namespace]).length === 0) {
          delete this.callbacks[resolved.namespace];
        }
      }
    });

    return this;
  }

  trigger(name: string, args?: any[]): any {
    if (typeof name === "undefined" || name === "") {
      console.warn("wrong name");
      return false;
    }

    let finalResult: any = null;
    const resolvedArgs = args instanceof Array ? args : [];
    const names = this.resolveNames(name);
    const resolved = this.resolveName(names[0]);

    if (resolved.namespace === "base") {
      for (const ns in this.callbacks) {
        if (
          this.callbacks[ns] instanceof Object &&
          this.callbacks[ns][resolved.value] instanceof Array
        ) {
          this.callbacks[ns][resolved.value].forEach((cb) => {
            cb.apply(this, resolvedArgs);
          });
        }
      }
    } else if (this.callbacks[resolved.namespace] instanceof Object) {
      if (resolved.value === "") {
        console.warn("wrong name");
        return this;
      }
      this.callbacks[resolved.namespace][resolved.value]?.forEach((cb) => {
        cb.apply(this, resolvedArgs);
      });
    }

    return finalResult;
  }

  private resolveNames(names: string): string[] {
    let cleaned = names;
    cleaned = cleaned.replace(/[^a-zA-Z0-9 ,/.]/g, "");
    cleaned = cleaned.replace(/[,/]+/g, " ");
    return cleaned.split(" ");
  }

  private resolveName(name: string): ResolvedName {
    const parts = name.split(".");
    return {
      original: name,
      value: parts[0],
      namespace: parts.length > 1 && parts[1] !== "" ? parts[1] : "base",
    };
  }
}
