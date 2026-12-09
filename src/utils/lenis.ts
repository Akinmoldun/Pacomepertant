import { shallowRef } from "vue";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const lenisRef = shallowRef<Lenis | null>(null);
let initialized = false;

export function initLenis() {
  if (initialized || typeof window === "undefined") return lenisRef;
  initialized = true;

  const lenis = new Lenis({
    wheelMultiplier: 0.8,
    infinite: false,
    gestureOrientation: "vertical",
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    autoRaf: false,
    autoResize: true,
  });
  (window as unknown as { lenis?: Lenis }).lenis = lenis;
  lenisRef.value = lenis;

  ScrollTrigger.scrollerProxy(document.body, {
    scrollTop(value?: number) {
      if (arguments.length && value !== undefined) {
        lenis.scrollTo(value);
      }
      return window.scrollY;
    },
    getBoundingClientRect() {
      return {
        top: 0,
        left: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      };
    },
  });

  let lastScroll = 0;
  lenis.on("scroll", ({ scroll }: { scroll: number }) => {
    const dir = scroll > lastScroll ? "down" : scroll < lastScroll ? "up" : "still";
    lastScroll = scroll;
    ScrollTrigger.update();
    document.body.setAttribute("data-scroll", scroll === 0 ? "top" : dir);
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  window.addEventListener("resize", () => {
    ScrollTrigger.refresh();
  });

  return lenisRef;
}

export function useLenis() {
  return lenisRef;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export { gsap, ScrollTrigger, SplitText };
