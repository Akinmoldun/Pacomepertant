<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import reelThumbnail from "@/assets/reel-thumbnail.png";
import VideoPlayer from "@/components/video/VideoPlayer.vue";
import { getMuxPoster } from "@/data/content";
import { useAudioStore, useContentStore } from "@/stores";
import { useAudio } from "@/utils/audio";

const { showreel } = storeToRefs(useContentStore());
const showModal = ref(false);
const audio = useAudio();
const { enabled } = storeToRefs(useAudioStore());

const marqueeChars =
  "showreel • 2025 • showreel • 2025 • showreel • 2025 • showreel • 2025 • showreel • 2025 ".split(
    ""
  );

const openShowreel = () => {
  showModal.value = true;
  if (enabled.value) audio.animateGlobalVolume(0, 500);
};

const closeShowreel = () => {
  showModal.value = false;
  if (enabled.value) {
    setTimeout(() => {
      audio.animateGlobalVolume(1, 500);
    }, 500);
  }
};
</script>

<template>
  <Transition name="fade">
    <VideoPlayer
      v-if="showreel && showModal"
      :video="showreel"
      :thumbnail="getMuxPoster(showreel.asset.playbackId)"
      @close="closeShowreel"
    />
  </Transition>
  <div class="showreel-thumbnail">
    <div class="thumbnail-wrapper">
      <img
        class="thumbnail"
        :src="reelThumbnail"
        alt="Showreel Thumbnail"
        @click="openShowreel"
      />
      <div class="marquee-container">
        <span
          v-for="(ch, idx) in marqueeChars"
          :key="idx"
          class="marquee-text"
          :style="{ animationDelay: `${idx * 0.12}s` }"
        >
          {{ ch }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes moveAlong {
  0% {
    offset-distance: -100%;
  }
  to {
    offset-distance: 0%;
  }
}
.showreel-thumbnail {
  bottom: var(--grid-margin);
  left: var(--grid-margin);
  position: fixed;
  z-index: 10;
}
.showreel-thumbnail .thumbnail-wrapper {
  aspect-ratio: 16/9;
  box-shadow: 0 4px 8px #0003;
  height: auto;
  left: -140rem;
  position: absolute;
  top: -40rem;
  transform: rotate(-15deg);
  transition: transform 0.3s var(--ease-spring);
  width: 280rem;
}
.showreel-thumbnail .thumbnail-wrapper:hover {
  transform: rotate(-13deg) scale(1.05);
}
.showreel-thumbnail .thumbnail-wrapper .marquee-container {
  height: 100%;
  left: -12rem;
  pointer-events: none;
  position: absolute;
  top: -12rem;
  width: calc(100% + 200rem);
}
.showreel-thumbnail .thumbnail-wrapper svg {
  display: none;
  height: 100%;
  left: 0;
  opacity: 0.2;
  position: absolute;
  top: 0;
  width: 100%;
}
.showreel-thumbnail .thumbnail-wrapper .marquee-text {
  animation: moveAlong 12s linear infinite;
  font-size: 18rem;
  font-weight: 500;
  left: 0;
  offset-anchor: bottom;
  offset-path: path(
    "M29.5684 182H274.432C290.14 182 304 169 304 152.286V29.7143C304 13 291.064 0 274.432 0H29.5684C12.9362 0 0 13 0 29.7143V152.286C0 169 13.8602 182 29.5684 182Z"
  );
  offset-rotate: auto 180deg;
  position: absolute;
  top: 0;
}
.showreel-thumbnail .thumbnail-wrapper .thumbnail {
  border-radius: 20rem;
  cursor: pointer;
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  -o-object-position: center;
  object-position: center;
  width: 100%;
}
</style>
