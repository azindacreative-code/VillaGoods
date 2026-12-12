<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Menu, Search, X, ArrowUpRight } from '@lucide/vue'
import { getDashboardVillas, type Villa } from "../service/AdminService/AdminDashboard"

withDefaults(defineProps<{ solid?: boolean }>(), { solid: false })

const villas = ref<Villa[]>([])
const isScrolled = ref(false)
const isSearchOpen = ref(false)
const isMenuOpen = ref(false)
const searchQuery = ref('')
const isLoadingVillas = ref(true)
const villaLoadError = ref('')

onMounted(async () => {
  try {
    villas.value = await getDashboardVillas()
  } catch (error) {
    console.error('Gagal memuat daftar villa.', error)
    villaLoadError.value = 'Daftar villa belum dapat dimuat. Silakan coba beberapa saat lagi.'
  } finally {
    isLoadingVillas.value = false
  }
})


const filteredVillas = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  if (!query) return villas.value

  return villas.value.filter((villa) =>
    villa.name.toLowerCase().includes(query)
  )
})

function updateScrollState() {
  const nextSection = document.getElementById('about')
  isScrolled.value = nextSection ? window.scrollY + 76 >= nextSection.offsetTop : window.scrollY > 50
}

function closePanels() {
  isSearchOpen.value = false
  isMenuOpen.value = false
  searchQuery.value = ''
}

function openSearch() {
  isMenuOpen.value = false
  isSearchOpen.value = true
}

function toggleMenu() {
  isSearchOpen.value = false
  isMenuOpen.value = !isMenuOpen.value
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closePanels()
}

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', updateScrollState, { passive: true })
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateScrollState)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-40 transition-all duration-300"
    :class="solid || isScrolled || isMenuOpen ? 'border-b border-stone-200/80 bg-white/95 text-stone-900 shadow-sm backdrop-blur-md' : 'bg-gradient-to-b from-black/40 to-transparent text-white'"
  >
    <div class="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:h-[76px] sm:px-8 lg:px-10">
      <RouterLink to="/" aria-label="Villa Goods home" class="flex shrink-0 items-center gap-2.5" @click="closePanels">
        <img src="../assets/images/logo.png" alt="Villa Goods" class="h-10 w-10 object-contain">
      </RouterLink>

      <nav class="hidden items-center gap-8 text-sm md:flex">
        <RouterLink to="/" class="transition hover:text-[#a02f27]" @click="closePanels">Home</RouterLink>
        <RouterLink to="/villa" class="transition hover:text-[#a02f27]" @click="closePanels">Property Villa</RouterLink>
        <RouterLink to="/about" class="transition hover:text-[#a02f27]" @click="closePanels">About Us</RouterLink>
        <RouterLink to="/contac" class="transition hover:text-[#a02f27]" @click="closePanels">Contact</RouterLink>
      </nav>

      <div class="flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          class="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/10"
          aria-label="Cari villa"
          @click="openSearch"
        >
          <Search :size="18" :stroke-width="1.8" />
        </button>
        <button
          type="button"
          class="hidden rounded-full border border-current/50 px-5 py-2 text-xs font-medium transition hover:bg-[#a02f27] hover:text-white hover:border-[#a02f27] sm:block"
          @click="openSearch"
        >
          Search Villa
        </button>
        <button
          type="button"
          class="grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/10 md:hidden"
          :aria-label="isMenuOpen ? 'Tutup menu' : 'Buka menu'"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-navigation"
          @click="toggleMenu"
        >
          <X v-if="isMenuOpen" :size="21" />
          <Menu v-else :size="21" />
        </button>
      </div>
    </div>

    <Transition name="menu">
      <nav
        v-if="isMenuOpen"
        id="mobile-navigation"
        class="border-t border-stone-200/80 bg-white px-4 pb-5 pt-4 text-stone-800 md:hidden"
      >
        <div class="mx-auto max-w-7xl">
          <p class="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-400">Jelajahi Villa Goods</p>
          <div class="space-y-1">
            <RouterLink to="/" class="flex min-h-12 items-center justify-between rounded-xl px-3 text-sm font-medium transition hover:bg-stone-50 hover:text-[#a02f27]" @click="closePanels">
              <span>Home</span>
              <ArrowUpRight :size="16" class="text-stone-400" />
            </RouterLink>
            <RouterLink to="/villa" class="flex min-h-12 items-center justify-between rounded-xl px-3 text-sm font-medium transition hover:bg-stone-50 hover:text-[#a02f27]" @click="closePanels">
              <span>Property Villa</span>
              <ArrowUpRight :size="16" class="text-stone-400" />
            </RouterLink>
            <RouterLink to="/about" class="flex min-h-12 items-center justify-between rounded-xl px-3 text-sm font-medium transition hover:bg-stone-50 hover:text-[#a02f27]" @click="closePanels">
              <span>About Us</span>
              <ArrowUpRight :size="16" class="text-stone-400" />
            </RouterLink>
            <RouterLink to="/contac" class="flex min-h-12 items-center justify-between rounded-xl px-3 text-sm font-medium transition hover:bg-stone-50 hover:text-[#a02f27]" @click="closePanels">
              <span>Contact</span>
              <ArrowUpRight :size="16" class="text-stone-400" />
            </RouterLink>
          </div>
          <button
            type="button"
            class="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#a02f27] px-4 text-sm font-semibold text-white transition hover:bg-[#84251f]"
            @click="openSearch"
          >
            <Search :size="17" />
            Cari Villa
          </button>
        </div>
      </nav>
    </Transition>
  </header>

  <Transition name="fade">
    <button
      v-if="isSearchOpen"
      type="button"
      aria-label="Tutup pencarian"
      class="fixed inset-0 z-50 cursor-default bg-stone-950/45 backdrop-blur-[2px]"
      @click="closePanels"
    />
  </Transition>
  <Transition name="slide">
    <aside
      v-if="isSearchOpen"
      class="fixed inset-y-0 right-0 z-[60] flex w-full max-w-[460px] flex-col bg-white shadow-2xl"
      aria-label="Cari villa"
      aria-modal="true"
      role="dialog"
    >
      <div class="flex items-center justify-between border-b border-stone-200 px-6 py-5 sm:px-8">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-[#bd725e]">Temukan tempat istirahat</p>
          <h2 class="mt-1 font-serif text-2xl font-semibold text-stone-900">Cari Villa</h2>
        </div>
        <button type="button" class="grid h-10 w-10 place-items-center rounded-full bg-stone-100 text-stone-800 hover:bg-stone-200" aria-label="Tutup" @click="closePanels">
          <X :size="20" />
        </button>
      </div>
      <div class="px-6 pt-6 sm:px-8">
        <label for="villa-search" class="mb-2 block text-sm font-medium text-stone-700">Nama villa</label>
        <div class="flex items-center gap-3 rounded-xl border border-stone-300 px-4 focus-within:border-[#a02f27] focus-within:ring-2 focus-within:ring-[#a02f27]/10">
          <Search :size="18" class="shrink-0 text-stone-400" />
          <input id="villa-search" v-model="searchQuery" autofocus type="search" placeholder="Contoh: villa anya atau anya" class="h-12 w-full bg-transparent text-sm outline-none placeholder:text-stone-400" />
        </div>
      </div>
      <div class="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
        <div class="mb-4 flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">Pilihan villa</p>
        </div>
        <div v-if="filteredVillas" class="space-y-3">
          <RouterLink
            v-for="villa in filteredVillas"
            :to="`/villa/${villa.id}`"
            class="group flex gap-4 rounded-xl border border-stone-200 p-3 transition hover:border-[#a02f27]/40 hover:bg-stone-50"
            @click="closePanels"
          >
            <img :src="villa.images[0]" :alt="villa.name" loading="lazy" class="h-22 w-28 shrink-0 rounded-lg bg-stone-100 object-cover" />
            <span class="flex min-w-0 flex-1 flex-col justify-center">
              <span class="flex items-center justify-between gap-2">
                <span class="truncate font-serif text-base font-semibold text-stone-900">{{ villa.name }}</span>
                <ArrowUpRight :size="16" class="shrink-0 text-stone-400 transition group-hover:text-[#a02f27]" />
              </span>
              <span class="mt-1 text-xs text-stone-500">Bogor, West Java</span>
              <span class="mt-2 text-xs font-semibold text-[#a02f27]">Rp {{ villa.prices[0].price.toLocaleString("id-ID") }} <span class="font-normal text-stone-400">/ malam</span></span>
            </span>
          </RouterLink>
        </div>
        <div v-else class="rounded-xl bg-stone-50 px-5 py-8 text-center">
          <p class="font-medium text-stone-800">Villa belum ditemukan</p>
          <p class="mt-1 text-sm text-stone-500">Coba kata kunci atau lokasi yang lain.</p>
        </div>
      </div>
      <p class="border-t border-stone-200 px-6 py-4 text-center text-xs text-stone-500 sm:px-8">Temukan liburan yang terasa seperti di rumah.</p>
    </aside>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 220ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.slide-enter-active,
.slide-leave-active {
  transition: transform 260ms ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(100%);
}
.menu-enter-active,
.menu-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
