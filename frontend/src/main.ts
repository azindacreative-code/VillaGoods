import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import PrimeVue from "primevue/config"
import Aura from "@primeuix/themes/aura"
import AnimateOnScroll from "primevue/animateonscroll";
import { createHead } from "@unhead/vue/client";
import {router} from "./router/index.ts"
import { createPinia } from "pinia"



const app = createApp(App)
const head = createHead()
const pinia = createPinia()

app.use(head)
app.use(pinia)
app.use(PrimeVue, {
    theme : {
        preset: Aura,
        options: {
            darkModeSelector: false,
        },
    }
})

app.directive("animateonscroll", AnimateOnScroll)
app.use(router)
app.mount('#app')