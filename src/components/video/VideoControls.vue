<script setup lang="ts">
import { computed } from "vue";
import PauseIcon from "@/components/icons/PauseIcon.vue";
import PlayIcon from "@/components/icons/PlayIcon.vue";
import SoundOffIcon from "@/components/icons/SoundOffIcon.vue";
import SoundOnIcon from "@/components/icons/SoundOnIcon.vue";
import { getMuxThumbnail } from "@/data/content";

const props = defineProps<{
  isPlaying: boolean;
  isMuted: boolean;
  duration: number | null;
  progress: number;
  playbackId: string;
  setVideoTime: (ratio: number) => void;
}>();

const emit = defineEmits<{
  "toggle-play": [];
  "toggle-mute": [];
}>();

const thumbs = computed(() =>
  props.duration
    ? [0.2, 0.4, 0.6, 0.8].map((pct) =>
        getMuxThumbnail(props.playbackId, pct * (props.duration || 0))
      )
    : []
);

const inverseProgress = computed(
  () => 1 - Math.min(Math.max(props.progress, 0), 1)
);

const handleSeek = (e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const ratio = (e.clientX - rect.left) / rect.width;
  props.setVideoTime(ratio);
};
</script>

<template>
  <div class="controls">
    <div class="inner">
      <button class="button" aria-label="Toggle playback" @click="emit('toggle-play')">
        <div class="background" />
        <Transition name="iconfade">
          <PauseIcon v-if="isPlaying" key="pause" class="absolute" />
          <PlayIcon v-else key="play" />
        </Transition>
      </button>
      <button class="button" aria-label="Toggle mute" @click="emit('toggle-mute')">
        <div class="background" />
        <Transition name="iconfade">
          <SoundOffIcon v-if="isMuted" key="muted" class="absolute" />
          <SoundOnIcon v-else key="unmuted" />
        </Transition>
      </button>
      <div class="progress-thumbs" @click="handleSeek">
        <div v-for="(src, idx) in thumbs" :key="idx" class="thumb">
          <img :src="src" alt="Thumbnail image" />
        </div>
        <div
          class="progress-overlay"
          :style="{ transform: `translateX(${100 - inverseProgress * 100}%)` }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.controls {
  bottom: 30rem;
  justify-content: center;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
  z-index: 50;
  align-items: center;
  display: flex;
}
.controls .inner {
  align-items: center;
  display: flex;
  background-color: var(--color-white);
  border-radius: var(--radius-xl);
  gap: 4rem;
  margin: 0 20rem;
  padding: var(--gap-xs);
  pointer-events: auto;
}
.controls .button {
  align-items: center;
  border: none;
  border-radius: var(--radius-full);
  color: var(--color-white);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  font-size: 14rem;
  height: 48rem;
  justify-content: center;
  padding: 8rem 16rem;
  position: relative;
  width: 48rem;
}
.controls .button :deep(svg) {
  position: relative;
}
.controls .button .absolute {
  left: 50%;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
}
.controls .button .background {
  background-color: var(--color-bg-dark);
  border-radius: var(--radius-full);
  height: 100%;
  position: absolute;
  transition: transform 0.15s ease-out;
  width: 100%;
}
.controls .button:hover .background {
  transform: scale(0.9);
}
.controls .progress-thumbs {
  border-radius: 10rem;
  cursor: pointer;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-left: var(--gap-s);
  overflow: hidden;
  pointer-events: all;
  position: relative;
}
.controls .progress-thumbs .progress-overlay {
  background: var(--color-bg-dark60);
  border-left: 3px solid var(--color-white);
  bottom: 0;
  left: 0;
  position: absolute;
  top: 0;
  transform-origin: center right;
  transition: transform 0.4s ease;
  width: 100%;
}
.controls .progress-thumbs .thumb {
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.controls .progress-thumbs .thumb img {
  display: block;
  height: 48rem;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: auto;
}
</style>
