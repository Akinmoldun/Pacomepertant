<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import Hls from "hls.js";
import CrossIcon from "@/components/icons/CrossIcon.vue";
import CursorTag from "@/components/ui/CursorTag.vue";
import { generateMuxHlsUrl, type MuxVideoObject } from "@/data/content";
import VideoControls from "./VideoControls.vue";

const props = defineProps<{
  video: MuxVideoObject;
  thumbnail: string;
}>();

const emit = defineEmits<{
  close: [];
}>();

const playerWrapper = ref<HTMLElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);
const duration = ref<number | null>(null);
const hlsInstance = ref<Hls | null>(null);
const hlsUrl = generateMuxHlsUrl(props.video.asset.playbackId);
const isPlaying = ref(false);
const isMuted = ref(false);
const isReady = ref(false);
const progress = ref(0);

function togglePlay() {
  const vid = videoRef.value;
  if (!vid) return;
  if (vid.paused) {
    vid.play();
    isPlaying.value = true;
  } else {
    vid.pause();
    isPlaying.value = false;
  }
}

function toggleMute() {
  const vid = videoRef.value;
  if (!vid) return;
  vid.muted = !vid.muted;
  isMuted.value = vid.muted;
}

function setVideoTime(ratio: number) {
  if (!videoRef.value || !duration.value) return;
  videoRef.value.currentTime = ratio * duration.value;
  progress.value = ratio;
}

const onPlay = () => {
  isPlaying.value = true;
};
const onPause = () => {
  isPlaying.value = false;
};
const onLoadedMetadata = () => {
  isReady.value = true;
  if (videoRef.value) {
    duration.value = videoRef.value.duration;
  }
};
const onTimeUpdate = () => {
  if (!videoRef.value || !duration.value) return;
  progress.value = videoRef.value.currentTime / duration.value;
};
const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === "Escape") emit("close");
};

onMounted(() => {
  window.addEventListener("keydown", onKeyDown);
  const vid = videoRef.value;
  if (!vid) return;

  vid.volume = 0.6;
  vid.addEventListener("play", onPlay);
  vid.addEventListener("pause", onPause);
  vid.addEventListener("loadedmetadata", onLoadedMetadata);
  vid.addEventListener("timeupdate", onTimeUpdate);

  if (Hls.isSupported() && window.navigator.vendor.indexOf("Apple") === -1) {
    const hls = new Hls({
      startLevel: -1,
      abrEwmaDefaultEstimate: 5e6,
      maxBufferLength: 30,
      lowLatencyMode: false,
    });
    hls.loadSource(hlsUrl);
    hls.attachMedia(vid);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      vid.play().catch(console.error);
    });
    hlsInstance.value = hls;
  } else if (vid.canPlayType("application/vnd.apple.mpegurl")) {
    vid.src = hlsUrl;
    vid.play().catch(console.error);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  hlsInstance.value?.destroy();
  const vid = videoRef.value;
  if (vid) {
    vid.removeEventListener("play", onPlay);
    vid.removeEventListener("pause", onPause);
    vid.removeEventListener("loadedmetadata", onLoadedMetadata);
    vid.removeEventListener("timeupdate", onTimeUpdate);
  }
});
</script>

<template>
  <div
    class="player-wrapper"
    :style="`background-image: url(${thumbnail})`"
  >
    <div ref="playerWrapper" class="video-container">
      <video
        ref="videoRef"
        playsinline
        autoplay
        loop
        disable-picture-in-picture
        class="video-element"
        :poster="thumbnail"
        @click="emit('close')"
      />
      <CursorTag :wrapper="playerWrapper" label="close" />
    </div>
    <Transition name="project-fade">
      <VideoControls
        v-if="isReady"
        :is-playing="isPlaying"
        :is-muted="isMuted"
        :duration="duration"
        :progress="progress"
        :playback-id="video.asset.playbackId"
        :set-video-time="setVideoTime"
        @toggle-play="togglePlay"
        @toggle-mute="toggleMute"
      />
    </Transition>
    <button class="mobileclose" aria-label="Close video" @click="emit('close')">
      <CrossIcon />
    </button>
  </div>
</template>

<style scoped>
.player-wrapper {
  background-color: var(--color-bg-dark);
  background-position: 50%;
  background-size: cover;
  inset: 0;
  overflow: hidden;
  position: fixed;
  z-index: 50;
}
.player-wrapper:after {
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  content: "";
  height: 100%;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
}
.player-wrapper .video-container {
  height: 100%;
  position: relative;
  width: 100%;
  z-index: 50;
}
.player-wrapper .mobileclose {
  align-items: center;
  background-color: var(--color-pop-green);
  border-radius: 50%;
  color: var(--color-bg-dark);
  display: none;
  height: 48rem;
  justify-content: center;
  position: absolute;
  right: var(--grid-margin);
  top: var(--grid-margin);
  width: 48rem;
  z-index: 60;
}
@media screen and (max-width: 420px) {
  .player-wrapper .mobileclose {
    display: flex;
  }
}
.video-element {
  height: 100%;
  -o-object-fit: contain;
  object-fit: contain;
  -o-object-position: center;
  object-position: center;
  width: 100%;
}
</style>
