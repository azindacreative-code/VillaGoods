<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Moon, Sun } from '@lucide/vue'

const isDarkMode = ref(false)
const isChangingTheme = ref(false)
let themeTimer: ReturnType<typeof setTimeout> | undefined

function setTheme(dark: boolean) {
  isDarkMode.value = dark
  document.documentElement.classList.toggle('app-dark-mode', dark)
  try {
    localStorage.setItem('app-color-mode', dark ? 'dark' : 'light')
  } catch {
    // Theme stays active for this session when browser storage is unavailable.
  }
}

function toggleTheme() {
  if (isChangingTheme.value) return
  isChangingTheme.value = true
  themeTimer = setTimeout(() => {
    setTheme(!isDarkMode.value)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        isChangingTheme.value = false
      })
    })
  }, 260)
}

onMounted(() => {
  let savedMode = 'light'
  try {
    savedMode = localStorage.getItem('app-color-mode') ?? 'light'
  } catch {
    // Use light mode when browser storage is unavailable.
  }
  setTheme(savedMode === 'dark')
})

onUnmounted(() => {
  if (themeTimer) clearTimeout(themeTimer)
  document.documentElement.classList.remove('app-dark-mode')
})
</script>

<template>
  <router-view />
  <button
    type="button"
    class="app-theme-toggle"
    :class="{ 'is-dark': isDarkMode }"
    :aria-label="isDarkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'"
    :aria-pressed="isDarkMode"
    @click="toggleTheme"
  >
    <span class="app-theme-toggle__thumb"><Sun v-if="isDarkMode" :size="17" /><Moon v-else :size="17" /></span>
  </button>
  <Transition name="theme-shutter">
    <div v-if="isChangingTheme" class="theme-shutter" aria-hidden="true" />
  </Transition>
</template>

<style>
:root {
  --app-page: #fbf9f7;
  --app-surface: #fff;
  --app-surface-muted: #f4efeb;
  --app-text: #292521;
  --app-text-muted: #6f777d;
  --app-border: #e7ded8;
  --app-accent: #a02f27;
}

:root.app-dark-mode {
  color-scheme: dark;
  --app-page: #15191e;
  --app-surface: #20262d;
  --app-surface-muted: #292f37;
  --app-text: #f1f3f5;
  --app-text-muted: #bbc3cb;
  --app-border: #3a434d;
  --app-accent: #f09a8f;
}

html, body, #app {
  min-height: 100%;
  background: var(--app-page);
  color: var(--app-text);
}

.app-theme-toggle {
  position: fixed;
  z-index: 1000;
  right: max(1.25rem, env(safe-area-inset-right));
  bottom: max(1.25rem, env(safe-area-inset-bottom));
  width: 58px;
  height: 34px;
  padding: 3px;
  border: 1px solid var(--app-border);
  border-radius: 999px;
  background: var(--app-surface-muted);
  box-shadow: 0 6px 22px #10182030;
  cursor: pointer;
}

.app-theme-toggle__thumb {
  display: grid;
  width: 26px;
  height: 26px;
  place-items: center;
  border-radius: 50%;
  background: #a02f27;
  color: white;
  transform: translateX(0);
  transition: transform 280ms cubic-bezier(.2,.8,.2,1), background-color 240ms;
}

.app-theme-toggle.is-dark .app-theme-toggle__thumb {
  background: #354355;
  transform: translateX(23px) rotate(20deg);
}

.theme-shutter {
  position: fixed;
  z-index: 999;
  inset: 0;
  pointer-events: none;
  background: #15191e;
  transform-origin: center;
}

.theme-shutter-enter-active,
.theme-shutter-leave-active { transition: transform 260ms cubic-bezier(.7,0,.3,1); }
.theme-shutter-enter-from { transform: scaleY(0); }
.theme-shutter-enter-to { transform: scaleY(1); }
.theme-shutter-leave-from { transform: scaleY(1); }
.theme-shutter-leave-to { transform: scaleY(0); }

/* Harmonize repeated utility-class surfaces and text throughout every route. */
.app-dark-mode .dark-social-icon {
  filter: brightness(0) invert(1);
  opacity: 1 !important;
}

.app-dark-mode .contact-whatsapp-icon {
  background-color: rgb(255 255 255 / 50%) !important;
}

.app-dark-mode .contact-social-icon {
  filter: brightness(0) invert(1);
  opacity: 1 !important;
}

.app-dark-mode .contact-heading-section {
  background-color: #20262d !important;
}

.app-dark-mode .contact-hero-title {
  color: var(--app-text) !important;
}

.app-dark-mode body [class*="bg-white"],
.app-dark-mode body [class*="bg-palette-perola"],
.app-dark-mode body [class*="bg-[#fbf9f7]"],
.app-dark-mode body [class*="bg-[#fff9f7]"],
.app-dark-mode body [class*="bg-stone-50"] {
  background-color: var(--app-surface) !important;
}

.app-dark-mode body [class*="bg-palette-bege-rose"],
.app-dark-mode body [class*="bg-stone-100"] {
  background-color: var(--app-surface-muted) !important;
}

.app-dark-mode body [class*="text-[#292521]"],
.app-dark-mode body [class*="text-[#403a33]"],
.app-dark-mode body [class*="text-stone-900"],
.app-dark-mode body [class*="text-stone-800"] {
  color: var(--app-text) !important;
}

.app-dark-mode body [class*="text-[#788990]"],
.app-dark-mode body [class*="text-[#62594f]"],
.app-dark-mode body [class*="text-stone-500"],
.app-dark-mode body [class*="text-stone-400"] {
  color: var(--app-text-muted) !important;
}

.app-dark-mode body [class*="border-palette-bege-rose"],
.app-dark-mode body [class*="border-stone-200"],
.app-dark-mode body [class*="border-stone-100"],
.app-dark-mode body [class*="border-stone-300"] {
  border-color: var(--app-border) !important;
}

.app-dark-mode body input,
.app-dark-mode body select,
.app-dark-mode body textarea {
  color: var(--app-text);
  color-scheme: dark;
}

@media (prefers-reduced-motion: reduce) {
  body, body *, .app-theme-toggle__thumb,
  .theme-shutter-enter-active, .theme-shutter-leave-active {
    transition-duration: 0.01ms !important;
  }
}
</style>
