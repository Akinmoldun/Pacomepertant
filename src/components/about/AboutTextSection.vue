<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import about1 from "@/assets/about-1.png";
import about2 from "@/assets/about-2.png";
import about3 from "@/assets/about-3.png";
import about4 from "@/assets/about-4.png";
import about5 from "@/assets/about-5.png";
import about6 from "@/assets/about-6.png";
import { gsap, ScrollTrigger, SplitText } from "@/utils/lenis";

interface Token {
  type: "word" | "image";
  el: HTMLElement;
  afterWordIndex?: number;
}

class AboutScrollText {
  wrapper: HTMLElement;
  inner: HTMLElement | null;
  textElement: HTMLElement | null;
  split?: SplitText;
  scrollTrigger?: ScrollTrigger;
  textImages: NodeListOf<HTMLElement>;
  tokens: Token[] = [];
  timeline?: gsap.core.Timeline;

  constructor(wrapper: HTMLElement) {
    this.wrapper = wrapper;
    this.inner = this.wrapper.querySelector(".inner");
    this.textElement = this.inner?.querySelector("p") || null;
    this.textImages = this.wrapper.querySelectorAll(".about-text-image");
    if (this.textElement) {
      this.init();
    }
  }

  init() {
    this.splitText();
    this.createScrollAnimation();
  }

  splitText() {
    if (!this.textElement) return;
    this.split = new SplitText(this.textElement, {
      type: "words",
      wordsClass: "word",
      tag: "span",
    });
    const words = this.split.words as HTMLElement[];
    let wordIdx = -1;
    Array.from(this.textElement.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        if (el.classList.contains("word")) {
          wordIdx++;
          this.tokens.push({ type: "word", el });
        }
        if (el.classList.contains("about-text-image")) {
          this.tokens.push({ type: "image", el, afterWordIndex: wordIdx });
        }
      }
    });
    gsap.set(words, { opacity: 0.5 });
    gsap.set(this.textImages, {
      scale: 0,
      opacity: 0,
      transformOrigin: "center center",
    });
  }

  createScrollAnimation() {
    if (!this.split) return;
    const words = this.split.words as HTMLElement[];
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: this.wrapper,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
    words.forEach((wordEl, idx) => {
      tl.to(wordEl, { opacity: 1, duration: 1 }, idx);
      this.tokens
        .filter((tok) => tok.type === "image" && tok.afterWordIndex === idx)
        .forEach((tok) => {
          tl.to(
            tok.el,
            { scale: 1.5, opacity: 1, duration: 1.5, ease: "back.out(1.7)" },
            idx + 0.2
          );
        });
    });
    this.timeline = tl;
    this.scrollTrigger = tl.scrollTrigger;
  }

  destroy() {
    this.scrollTrigger?.kill();
    this.timeline?.kill();
    this.split?.revert();
  }
}

const instance = ref<AboutScrollText | null>(null);
const wrapper = ref<HTMLElement | null>(null);

onMounted(() => {
  if (wrapper.value) {
    instance.value = new AboutScrollText(wrapper.value);
  }
});

onBeforeUnmount(() => {
  setTimeout(() => {
    instance.value?.destroy();
  }, 1000);
});
</script>

<template>
  <div ref="wrapper" class="wrapper">
    <div class="inner">
      <p class="text">
        I’m Pacome Pertant,
        <img class="about-text-image" :src="about1" alt="" />
        motion and sound designer based in Paris.
        <img class="about-text-image" :src="about2" alt="" />
        I move shapes and sound
        <img class="about-text-image" :src="about3" alt="" />
        to create emotional content.
        <img class="about-text-image" :src="about4" alt="" />
        Always playing with rhythm, sound and visual
        <img class="about-text-image" :src="about5" alt="" />
        narrative on a 2D and/or 3D canvas. Clean at times,
        <img class="about-text-image" :src="about6" alt="" />
        experimental at others.
      </p>
    </div>
  </div>
</template>

<style scoped>
.wrapper {
  height: 500vh;
  width: 100%;
}
.wrapper .inner {
  align-items: center;
  display: flex;
  height: 100vh;
  justify-content: center;
  padding: var(--grid-margin);
  position: sticky;
  top: 0;
  width: 100%;
}
.wrapper .inner .text {
  font-size: 32rem;
  font-weight: 500;
  line-height: 0.7;
  margin: 0;
  max-width: 800px;
  text-align: center;
  text-wrap: balance;
}
.wrapper .inner .text .about-text-image {
  aspect-ratio: 1/1;
  display: inline-block;
  height: auto;
  transform: translateY(4rem) scale(1.5);
  width: 32rem;
}
@media screen and (max-width: 900px) {
  .wrapper .inner .text {
    font-size: 28rem;
    line-height: 1;
  }
  .wrapper .inner .text .about-text-image {
    display: none;
  }
}
.wrapper .inner :deep(.word) {
  display: inline-block;
  will-change: opacity;
}
</style>
