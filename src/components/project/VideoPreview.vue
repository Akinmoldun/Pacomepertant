<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import Hls from "hls.js";
import CursorTag from "@/components/ui/CursorTag.vue";
import VideoPlayer from "@/components/video/VideoPlayer.vue";
import { useBreakpoint } from "@/composables/useBreakpoint";
import {
  generateMuxHlsUrl,
  getMuxPoster,
  type MuxVideoObject,
} from "@/data/content";
import { useAudioStore } from "@/stores";
import { useAudio } from "@/utils/audio";

const props = defineProps<{
  video: MuxVideoObject;
}>();

const audio = useAudio();
const wrapperRef = ref<HTMLElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);
const hlsInstance = ref<Hls | null>(null);
const hlsUrl = generateMuxHlsUrl(props.video.asset.playbackId);
const isPlaying = ref(false);
const posterUrl = getMuxPoster(props.video.asset.playbackId);
const showModal = ref(false);
const audioStore = useAudioStore();
const { enabled } = storeToRefs(audioStore);
const { tabletPortrait, touch } = useBreakpoint();

const onPlay = () => {
  isPlaying.value = true;
};

const openModal = () => {
  showModal.value = true;
  if (enabled.value) audio.animateGlobalVolume(0, 500);
};

const closeModal = () => {
  showModal.value = false;
  if (enabled.value) {
    setTimeout(() => {
      audio.animateGlobalVolume(1, 500);
    }, 500);
  }
};

onMounted(() => {
  const vid = videoRef.value;
  if (!vid) return;
  vid.addEventListener("play", onPlay);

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
      if (videoRef.value) {
        videoRef.value.muted = true;
        videoRef.value.play().catch(console.error);
      }
    });
    hlsInstance.value = hls;
  } else if (vid.canPlayType("application/vnd.apple.mpegurl")) {
    vid.src = hlsUrl;
    vid.play().catch(console.error);
  }
});

onBeforeUnmount(() => {
  hlsInstance.value?.destroy();
  videoRef.value?.removeEventListener("play", onPlay);
});
</script>

<template>
  <div ref="wrapperRef" class="preview-wrapper">
    <video
      ref="videoRef"
      playsinline
      autoplay
      muted
      loop
      disable-picture-in-picture
      class="preview-video"
      :poster="posterUrl"
      @click="openModal"
    />
    <CursorTag v-if="!touch && !tabletPortrait" :wrapper="wrapperRef" label="play !" />
    <Transition name="video-fade">
      <VideoPlayer
        v-if="showModal"
        :video="video"
        :thumbnail="posterUrl"
        @close="closeModal"
      />
    </Transition>
  </div>
</template>

<style scoped>
.preview-wrapper {
  height: calc(100vh - var(--grid-margin));
  overflow: hidden;
  position: relative;
  width: 100%;
}
@media screen and (max-width: 900px) {
  .preview-wrapper {
    height: 60vh;
  }
}
.preview-video {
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
