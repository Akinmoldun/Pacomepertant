<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useAudio } from "@/utils/audio";
import { gsap, lerp } from "@/utils/lenis";

const distance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(b.x - a.x, b.y - a.y);

class TrailImage {
  el: HTMLElement;
  inner: HTMLElement | null;
  rect!: DOMRect;
  timeline?: gsap.core.Timeline;

  constructor(el: HTMLElement) {
    this.el = el;
    this.inner = el.querySelector(".image-inner");
    this.updateRect();
    window.addEventListener("resize", this.updateRect);
  }

  updateRect = () => {
    this.rect = this.el.getBoundingClientRect();
    gsap.set(this.el, { opacity: 0, scale: 1 });
  };

  destroy() {
    window.removeEventListener("resize", this.updateRect);
  }
}

class ImageTrail {
  container: HTMLElement;
  images: TrailImage[] = [];
  currentIndex = 0;
  zIndex = 1;
  threshold = 80;
  mouse = { x: 0, y: 0 };
  lastMouse = { x: 0, y: 0 };
  smoothMouse = { x: 0, y: 0 };
  rafId: number;
  audio = useAudio();

  constructor(container: HTMLElement) {
    this.images = Array.from(
      container.querySelectorAll<HTMLElement>(".image-wrapper")
    ).map((el) => new TrailImage(el));
    this.container = container;
    this.container.addEventListener("mousemove", this.onMove);
    this.container.addEventListener("touchmove", this.onTouch, { passive: true });
    this.rafId = requestAnimationFrame(this.render);
  }

  destroy() {
    this.container.removeEventListener("mousemove", this.onMove);
    this.container.removeEventListener("touchmove", this.onTouch);
    cancelAnimationFrame(this.rafId);
    this.images.forEach((img) => img.destroy());
  }

  onMove = (e: MouseEvent) => {
    const rect = this.container.getBoundingClientRect();
    this.mouse = { x: e.clientX, y: e.clientY - rect.top };
  };

  onTouch = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = this.container.getBoundingClientRect();
    this.mouse = { x: touch.clientX, y: touch.clientY - rect.top };
  };

  render = () => {
    this.smoothMouse.x = lerp(this.smoothMouse.x, this.mouse.x, 0.1);
    this.smoothMouse.y = lerp(this.smoothMouse.y, this.mouse.y, 0.1);
    if (distance(this.mouse, this.lastMouse) > this.threshold) {
      this.showNext();
      this.lastMouse = { ...this.mouse };
    }
    this.rafId = requestAnimationFrame(this.render);
  };

  showNext() {
    const img = this.images[this.currentIndex];
    if (!img) return;
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.zIndex++;
    this.audio.play("tick");
    gsap.killTweensOf(img.el);
    img.timeline = gsap
      .timeline()
      .fromTo(
        img.el,
        {
          opacity: 1,
          scale: 0,
          x: this.smoothMouse.x - img.rect.width / 2,
          y: this.smoothMouse.y - img.rect.height / 2,
          zIndex: this.zIndex,
        },
        {
          duration: 0.4,
          scale: 1,
          x: this.mouse.x - img.rect.width / 2,
          y: this.mouse.y - img.rect.height / 2,
          ease: "power2.out",
        },
        0
      )
      .fromTo(img.inner, { scale: 2.5 }, { scale: 1, duration: 0.4 }, 0)
      .to(img.el, { opacity: 0, scale: 0.2, duration: 0.4 }, 0.45);
  }
}

const container = ref<HTMLElement | null>(null);
let trail: ImageTrail | null = null;

onMounted(() => {
  if (container.value) {
    trail = new ImageTrail(container.value);
  }
});

onBeforeUnmount(() => {
  trail?.destroy();
});
</script>

<template>
  <div ref="container" class="image-trail">
    <div v-for="i in 24" :key="i" class="image-wrapper">
      <img class="image-inner" :src="`/img/stickers-${((i - 1) % 12) + 1}.webp`" alt="" />
    </div>
  </div>
</template>

<style scoped>
.image-trail {
  height: 100%;
  left: 0;
  overflow: visible;
  pointer-events: all;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 0;
}
.image-wrapper {
  position: absolute;
  will-change: transform, opacity;
}
.image-inner {
  height: auto;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: 150px;
}
@media screen and (max-width: 900px) {
  .image-inner {
    width: 100px;
  }
}
</style>
