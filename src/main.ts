import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { initLenis } from "./utils/lenis";
import "./styles/global.css";

const app = createApp(App);
app.use(createPinia());
app.use(router);

initLenis();

app.mount("#app");
