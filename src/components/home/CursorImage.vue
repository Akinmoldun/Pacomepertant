<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { resolveSanityAssetPath, type ProjectItem } from "@/data/content";
import { lerp } from "@/utils/lenis";

interface TrailItem extends ProjectItem {
  _cursorId: string;
}

const props = defineProps<{
  project: ProjectItem | null;
}>();

const items = ref<TrailItem[]>([]);
const pos = ref({ x: 0, y: 0 });
const scale = ref(0);
const target = { x: 0, y: 0 };
const client = { x: 0, y: 0 };
let rafId: number;

const render = () => {
  pos.value.x = lerp(pos.value.x, target.x, 0.1);
  pos.value.y = lerp(pos.value.y, target.y, 0.1);
  scale.value =
    props.project !== null
      ? lerp(scale.value, 1, 0.07)
      : lerp(scale.value, 0.5, 0.07);
  if (scale.value <= 0.01 && props.project === null && items.value.length > 0) {
    items.value = [];
  }
  rafId = requestAnimationFrame(render);
};

const updateTarget = () => {
  const rect = document.body.getBoundingClientRect();
  target.x = client.x - rect.left;
  target.y = client.y - rect.top;
};

const onMouseMove = (e: MouseEvent) => {
  client.x = e.clientX;
  client.y = e.clientY;
  updateTarget();
};

const onScroll = () => updateTarget();

watch(
  () => props.project,
  (proj) => {
    if (proj) {
      const next: TrailItem = {
        ...proj,
        _cursorId: crypto.randomUUID(),
      };
      if (items.value.length >= 5) items.value.shift();
      if (items.value[items.value.length - 1]?.slug.current !== next.slug.current) {
        items.value.push(next);
      }
    }
  }
);

onMounted(() => {
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  render();
});

onBeforeUnmount(() => {
  window.removeEventListener("mousemove", onMouseMove);
  window.removeEventListener("scroll", onScroll);
  cancelAnimationFrame(rafId);
});
</script>

<template>
  <div
    :class="['cursor-wrapper', { hide: project === null }]"
    :style="{
      transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-25%, -75%) scale(${scale})`,
    }"
  >
    <img
      v-for="item in items"
      :key="item._cursorId"
      class="cursor-image"
      :src="resolveSanityAssetPath(item.thumbnail)"
      :alt="`Thumbnail image of ${item.title}`"
    />
  </div>
</template>

<style scoped>
.cursor-wrapper {
  aspect-ratio: 16/9;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  transform-origin: center;
  transition: opacity 0.3s var(--ease-expo-out);
  width: 330rem;
  will-change: transform;
  z-index: 0;
}
.cursor-wrapper.hide {
  opacity: 0;
}
@keyframes fadeInScale {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
.cursor-image {
  animation: fadeInScale 0.5s var(--ease-expo-out) forwards;
  aspect-ratio: 16/9;
  background-color: var(--color-bg-dark);
  border-radius: 12rem;
  left: 0;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  position: absolute;
  top: 0;
  transform-origin: center;
  width: 330rem;
  will-change: transform, opacity;
}
.cursor-image.show {
  opacity: 1;
  transform: scale(1);
}
</style>
