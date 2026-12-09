import { reactive, ref, toRefs, onMounted } from "vue";

const breakpoints = {
  small: 1200,
  medium: 1400,
  tablet: 1024,
  tabletPortrait: 900,
  phone: 740,
  phonePortrait: 420,
} as const;

export function useBreakpoint() {
  const matches = reactive({
    small: false,
    medium: false,
    tablet: false,
    tabletPortrait: false,
    phone: false,
    phonePortrait: false,
  });
  const hover = ref(false);
  const touch = ref(false);

  const watchQuery = (query: string, cb: (mql: MediaQueryList | MediaQueryListEvent) => void) => {
    const mql = window.matchMedia(query);
    cb(mql);
    const handler = (ev: MediaQueryListEvent) => cb(ev);
    mql.addEventListener("change", handler);
  };

  onMounted(() => {
    (Object.entries(breakpoints) as [keyof typeof breakpoints, number][]).forEach(
      ([key, px]) => {
        watchQuery(`(max-width: ${px}px)`, (mql) => {
          matches[key] = mql.matches;
        });
      }
    );
    watchQuery("(hover: hover) and (pointer: fine)", (mql) => {
      hover.value = mql.matches;
    });
    watchQuery("(hover: none)", (mql) => {
      touch.value = mql.matches;
    });
  });

  return {
    ...toRefs(matches),
    hover,
    touch,
  };
}
