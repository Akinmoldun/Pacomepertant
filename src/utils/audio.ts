import { Howl, Howler } from "howler";

const audioConfig = {
  ambient: {
    src: ["/sounds/ambient.ogg"],
    autoplay: false,
    volume: 0.3,
    loop: true,
    preload: true,
    html5: true,
  },
  hover: { src: ["/sounds/hover.ogg"], volume: 1, loop: false, html5: true },
  click: { src: ["/sounds/click.ogg"], volume: 0.5, loop: false, html5: true },
  spiral: { src: ["/sounds/spiral.ogg"], volume: 0.4, loop: false, html5: true },
  list: { src: ["/sounds/list.ogg"], volume: 0.4, loop: false, html5: true },
  tick: { src: ["/sounds/tick.ogg"], volume: 0.2, loop: false, html5: true },
  longclick: { src: ["/sounds/longclick.ogg"], volume: 0.5, loop: false, html5: true },
  switch: { src: ["/sounds/switch.ogg"], volume: 0.5, loop: false, html5: true },
  close: { src: ["/sounds/close.ogg"], volume: 0.7, loop: false, html5: true },
  menuhome: { src: ["/sounds/menu/homelink.ogg"], volume: 0.25, loop: false, html5: true },
  menuabout: { src: ["/sounds/menu/aboutlink.ogg"], volume: 0.25, loop: false, html5: true },
  smiley1: { src: ["/sounds/smiley/smiley1.ogg"], volume: 0.2, loop: false, html5: true },
  smiley2: { src: ["/sounds/smiley/smiley2.ogg"], volume: 0.2, loop: false, html5: true },
  smiley3: { src: ["/sounds/smiley/smiley3.ogg"], volume: 0.2, loop: false, html5: true },
  smiley4: { src: ["/sounds/smiley/smiley4.ogg"], volume: 0.2, loop: false, html5: true },
} as const;

export type SoundKey = keyof typeof audioConfig;

let sounds: Record<SoundKey, Howl> | null = null;
let initialized = false;
let userMuted = false;
let volumeRafId: number | null = null;

function ensureSounds() {
  if (sounds) return sounds;
  sounds = Object.fromEntries(
    Object.entries(audioConfig).map(([key, cfg]) => [key, new Howl({ ...cfg, src: [...cfg.src] })])
  ) as Record<SoundKey, Howl>;
  if (!initialized && typeof document !== "undefined") {
    initialized = true;
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        Howler.mute(true);
      } else {
        Howler.mute(userMuted);
      }
    });
  }
  return sounds;
}

export const audioManager = {
  play(name: SoundKey, preventOverlap = false) {
    const map = ensureSounds();
    if (preventOverlap && map[name]?.playing()) return;
    map[name]?.play();
  },
  stop(name: SoundKey) {
    const map = ensureSounds();
    map[name]?.stop();
  },
  setVolume(vol: number) {
    Howler.volume(vol);
  },
  mute(muted: boolean) {
    userMuted = muted;
    Howler.mute(muted);
  },
  animateGlobalVolume(targetVolume: number, durationMs: number) {
    if (volumeRafId !== null) {
      cancelAnimationFrame(volumeRafId);
      volumeRafId = null;
    }
    const startVolume = Howler.volume();
    if (Math.abs(startVolume - targetVolume) < 0.001) {
      Howler.volume(targetVolume);
      return;
    }
    const delta = targetVolume - startVolume;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      Howler.volume(startVolume + delta * progress);
      if (progress < 1) {
        volumeRafId = requestAnimationFrame(step);
      } else {
        volumeRafId = null;
      }
    };
    volumeRafId = requestAnimationFrame(step);
  },
  get sounds() {
    return ensureSounds();
  },
};

export function useAudio() {
  return audioManager;
}
