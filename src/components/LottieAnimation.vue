<script setup lang="ts">
import { computed, onUnmounted, ref, watch, watchEffect } from "vue";
import lottie, { type AnimationItem } from "lottie-web";

const animations = import.meta.glob<{ default: Record<string, unknown> }>(
  "../assets/lottie/*.json",
  { eager: true }
);

const props = withDefaults(
  defineProps<{
    name?: string;
    data?: Record<string, unknown>;
    link?: string;
    loop?: boolean | number;
    autoplay?: boolean;
    width?: number | string;
    height?: number | string;
    speed?: number;
    delay?: number;
    direction?: "forward" | "reverse" | "normal" | "alternate";
    pauseOnHover?: boolean;
    playOnHover?: boolean;
    backgroundColor?: string;
    pauseAnimation?: boolean;
    noMargin?: boolean;
    scale?: number;
    renderer?: "svg" | "canvas" | "html";
    rendererSettings?: Record<string, unknown>;
    assetsPath?: string;
  }>(),
  {
    name: "",
    data: () => ({}),
    link: "",
    loop: true,
    autoplay: true,
    width: "100%",
    height: "100%",
    speed: 1,
    delay: 0,
    direction: "forward",
    pauseOnHover: false,
    playOnHover: false,
    backgroundColor: "transparent",
    pauseAnimation: false,
    noMargin: false,
    scale: 1,
    renderer: "svg",
    rendererSettings: () => ({}),
    assetsPath: "",
  }
);

const emit = defineEmits<{
  onComplete: [];
  onLoopComplete: [];
  onEnterFrame: [];
  onSegmentStart: [];
  onAnimationLoaded: [];
}>();

const lottieAnimationContainer = ref<HTMLElement | null>(null);
let animData: Record<string, unknown> | undefined;
let animInstance: AnimationItem | null = null;
let dir: 1 | -1 = 1;

const isEmptyObject = (a: unknown) => JSON.stringify(a) === JSON.stringify({});

const initLottie = () => {
  if (!lottieAnimationContainer.value || !animData) return;
  animInstance?.destroy();
  animInstance = null;

  let autoplay = props.autoplay;
  let loop: boolean | number = props.loop;
  if (props.playOnHover) autoplay = false;
  if (typeof loop === "number" && loop > 0) loop = loop - 1;
  if (props.delay > 0) autoplay = false;

  const config: Record<string, unknown> = {
    container: lottieAnimationContainer.value,
    renderer: props.renderer,
    loop,
    autoplay,
    animationData: JSON.parse(JSON.stringify(animData)),
    assetsPath: props.assetsPath,
  };

  if (!isEmptyObject(props.rendererSettings)) {
    config.rendererSettings = props.rendererSettings;
  }
  if (props.scale !== 1) {
    config.rendererSettings = {
      ...(config.rendererSettings as Record<string, unknown> | undefined),
      viewBoxOnly: true,
    };
  }

  animInstance = lottie.loadAnimation(config as any);

  setTimeout(() => {
    if (props.pauseAnimation || props.playOnHover) {
      animInstance?.pause();
    } else if (props.autoplay) {
      animInstance?.play();
    } else {
      animInstance?.pause();
    }
    emit("onAnimationLoaded");
  }, props.delay);

  animInstance.setSpeed(props.speed);
  if (props.direction === "reverse") animInstance.setDirection(-1);
  if (props.direction === "normal") animInstance.setDirection(1);
  if (props.pauseAnimation || props.playOnHover) animInstance.pause();

  animInstance.addEventListener("loopComplete", () => {
    if (props.direction === "alternate") {
      animInstance?.stop();
      dir = dir === -1 ? 1 : -1;
      animInstance?.setDirection(dir);
      animInstance?.play();
    }
    emit("onLoopComplete");
  });
  animInstance.addEventListener("complete", () => emit("onComplete"));
  animInstance.addEventListener("enterFrame", () => emit("onEnterFrame"));
  animInstance.addEventListener("segmentStart", () => emit("onSegmentStart"));
};

watchEffect(() => {
  if (!lottieAnimationContainer.value) return;
  if (props.name) {
    const mod = animations[`../assets/lottie/${props.name}.json`]?.default;
    if (mod) {
      animData = mod;
      initLottie();
    }
  } else if (!isEmptyObject(props.data)) {
    animData = props.data;
    initLottie();
  }
});

const getCurrentStyle = computed(() => {
  const width = typeof props.width === "number" ? `${props.width}px` : props.width;
  const height =
    typeof props.height === "number" ? `${props.height}px` : props.height;
  return {
    "--lottie-animation-container-width": width,
    "--lottie-animation-container-height": height,
    "--lottie-animation-container-background-color": props.backgroundColor,
    "--lottie-animation-margin": props.noMargin ? "0" : "0 auto",
    "--lottie-animation-scale": props.scale !== 1 ? String(props.scale) : "",
  };
});

const hoverStarted = () => {
  if (animInstance && props.pauseOnHover) animInstance.pause();
  if (animInstance && props.playOnHover) animInstance.play();
};

const hoverEnded = () => {
  if (animInstance && props.pauseOnHover) animInstance.play();
  if (animInstance && props.playOnHover) animInstance.pause();
};

watch(
  () => props.pauseAnimation,
  () => {
    if ((props.pauseOnHover || props.playOnHover) && props.pauseAnimation) return;
    if (animInstance) {
      props.pauseAnimation ? animInstance.pause() : animInstance.play();
    }
  }
);

onUnmounted(() => {
  animInstance?.destroy();
  animInstance = null;
});

defineExpose({
  lottieAnimationContainer,
  hoverEnded,
  hoverStarted,
  getCurrentStyle,
  play: () => animInstance?.play(),
  pause: () => animInstance?.pause(),
  stop: () => animInstance?.stop(),
  destroy: () => animInstance?.destroy(),
});
</script>

<template>
  <div
    ref="lottieAnimationContainer"
    class="lottie-animation-container"
    :style="getCurrentStyle"
    @mouseenter="hoverStarted"
    @mouseleave="hoverEnded"
  />
</template>

<style>
.lottie-animation-container {
  background-color: var(--lottie-animation-container-background-color);
  height: var(--lottie-animation-container-height);
  margin: var(--lottie-animation-margin);
  overflow: hidden;
  width: var(--lottie-animation-container-width);
}
.lottie-animation-container svg {
  transform: scale(var(--lottie-animation-scale));
}
</style>
