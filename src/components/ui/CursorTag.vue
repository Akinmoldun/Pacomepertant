<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { lerp } from "@/utils/lenis";

const props = defineProps<{
  wrapper: HTMLElement | null;
  label: string;
}>();

const cursorTag = ref<HTMLElement | null>(null);
const target = { x: -100, y: -100 };
const pos = ref({ x: -100, y: -100 });
const client = { x: -100, y: -100 };
const visible = ref(false);
let rafId: number | undefined;

const updateTarget = () => {
  if (!props.wrapper) return;
  const rect = props.wrapper.getBoundingClientRect();
  target.x = client.x - rect.left;
  target.y = client.y - rect.top;
};

const render = () => {
  pos.value.x = lerp(pos.value.x, target.x, 0.1);
  pos.value.y = lerp(pos.value.y, target.y, 0.1);
  rafId = requestAnimationFrame(render);
};

const onMouseMove = (e: MouseEvent) => {
  client.x = e.clientX;
  client.y = e.clientY;
  updateTarget();
};

const onScroll = () => updateTarget();
const onEnter = () => {
  setTimeout(() => {
    visible.value = true;
  }, 250);
};
const onLeave = () => {
  visible.value = false;
};

const bindEvents = () => {
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  props.wrapper?.addEventListener("mouseenter", onEnter);
  props.wrapper?.addEventListener("mouseleave", onLeave);
  render();
};

const unbindEvents = () => {
  window.removeEventListener("mousemove", onMouseMove);
  window.removeEventListener("scroll", onScroll);
  props.wrapper?.removeEventListener("mouseenter", onEnter);
  props.wrapper?.removeEventListener("mouseleave", onLeave);
  if (rafId !== undefined) cancelAnimationFrame(rafId);
};

watch(
  () => props.wrapper,
  (el) => {
    unbindEvents();
    if (el) bindEvents();
  }
);

onMounted(() => {
  if (props.wrapper) {
    visible.value = false;
    bindEvents();
  }
});

onBeforeUnmount(() => {
  unbindEvents();
});
</script>

<template>
  <div
    v-if="wrapper"
    class="cursor-wrapper"
    :style="{
      transform: `translate3d(${pos.x}px, ${pos.y + 30}px, 0) translate(-50%, -150%)`,
    }"
  >
    <div
      ref="cursorTag"
      class="cursor-tag"
      :style="{
        transform: `scale(${visible ? 1 : 0})`,
        opacity: visible ? 1 : 0,
      }"
    >
      {{ label }}
    </div>
  </div>
</template>

<style scoped>
.cursor-wrapper {
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  will-change: transform;
}
.cursor-tag {
  background-color: var(--color-pop-green);
  border-radius: 50rem;
  color: var(--color-bg-dark);
  font-size: 24rem;
  font-weight: 500;
  padding: 8rem 16rem;
  transform-origin: center;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
  white-space: nowrap;
  will-change: transform, opacity;
}
</style>
