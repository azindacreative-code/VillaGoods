 <script setup lang="ts">
import {useSeoMeta, useHead} from "@unhead/vue"

const env = import.meta.env

useSeoMeta({
  title: 'VillaGoods - Manage Your holiday now',
  description: 'Your Villa, Managed Properly..',
  ogTitle: 'VILLAGOODS — Stay Good Feel Home',
  ogDescription: 'VILLAGOODS mempertemukan tamu dengan vila di Puncak dan Bogor, sekaligus menjadi ruang kolaborasi bagi pemilik properti.',
  ogImage: '/images/logo.png',
  ogUrl: `${env.VITE_STATUS === 'DEV' ? env.VITE_URL_DEV : env.VITE_URL_PROD}`,
  twitterCard: 'summary_large_image',
})

useHead({
  link: [
    { rel: 'canonical', href: `${env.VITE_STATUS === 'DEV' ? env.VITE_URL_DEV : env.VITE_URL_PROD}` }
  ],
  meta: [
    { name: 'robots', content: 'index, follow' }
  ]
})

import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { animate } from 'animejs'
import { ArrowRight, Bell, CalendarDays, Check, ChevronDown, CircleCheck, House, MapPin, Star, Users, X } from '@lucide/vue'
import Footer from '../../components/Footer.vue'
import HolidayCta from '../../components/HolidayCta.vue'
import Navbar from '../../components/Navbar.vue'
import { getDashboardVillas, type Villa } from "../../service/AdminService/AdminDashboard.ts"
import { getActiveMaintenanceNotifications, type MaintenanceNotification } from "../../service/maintenance.ts"
import { renderMarkdown } from "../../service/markdown.ts"

const maintenanceNotifications = ref<MaintenanceNotification[]>([])
const dismissedNotificationIds = ref<string[]>([])

const DISMISSED_STORAGE_KEY = 'villagoods:dismissed-maintenance-notifications'

const loadDismissedNotifications = () => {
  try {
    const raw = localStorage.getItem(DISMISSED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    dismissedNotificationIds.value = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    dismissedNotificationIds.value = []
  }
}

const persistDismissedNotifications = () => {
  try {
    localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(dismissedNotificationIds.value))
  } catch {
    // localStorage bisa tidak tersedia (private mode); abaikan.
  }
}

const dismissNotification = (id: string) => {
  if (!dismissedNotificationIds.value.includes(id)) {
    dismissedNotificationIds.value = [...dismissedNotificationIds.value, id]
    persistDismissedNotifications()
  }
}

const isNotificationCurrentlyActive = (notification: MaintenanceNotification) => {
  if (!notification.isActive) return false

  const now = Date.now()
  const start = new Date(notification.startDate).getTime()
  const end = new Date(notification.endDate).getTime()

  if (Number.isNaN(start) || Number.isNaN(end)) return false

  return start <= now && now <= end
}

// Hanya notifikasi yang aktif (isActive true) dan sedang dalam rentang tanggal yang ditampilkan.
const visibleNotifications = computed(() =>
  maintenanceNotifications.value.filter(
    (notification) =>
      isNotificationCurrentlyActive(notification)
      && !dismissedNotificationIds.value.includes(notification.id),
  ),
)

let maintenanceRefreshTimer: number | undefined

const loadMaintenanceNotifications = async () => {
  try {
    const notifications = await getActiveMaintenanceNotifications()
    maintenanceNotifications.value = notifications
  } catch (error) {
    console.error('Gagal memuat notifikasi maintenance.', error)
  }
}

onMounted(() => {
  loadDismissedNotifications()
  void loadMaintenanceNotifications()
  // Cek ulang berkala agar notifikasi yang mulai/berakhir otomatis diperbarui.
  maintenanceRefreshTimer = window.setInterval(() => void loadMaintenanceNotifications(), 60_000)
})

onUnmounted(() => {
  if (maintenanceRefreshTimer !== undefined) {
    window.clearInterval(maintenanceRefreshTimer)
  }
})

const villas = ref<Villa[]>([])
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

const heroVideo = 'https://image.villagoods.online/heroVideo.webm'
const villaImages = {
  villa1: new URL('../../assets/images/villa1.jpg', import.meta.url).href,
  villa2: new URL('../../assets/images/villa2.jpg', import.meta.url).href,
  villa3: new URL('../../assets/images/villa3.jpg', import.meta.url).href,
  villa4: new URL('../../assets/images/villa4.jpg', import.meta.url).href,
  rate: new URL('https://res.cloudinary.com/ca5nmjgf/image/upload/v1794645822/image5_sherly.png', import.meta.url).href,
}
const guestCount = ref(2)
const checkIn = ref('')
const checkOut = ref('')
const activeFaq = ref<number | null>(null)
const statsSection = ref<HTMLElement | null>(null)
const animatedStats = ref(false)

const trustedClient = [
  new URL('../../assets/images/user1.jpg', import.meta.url).href,
  new URL('../../assets/images/user2.jpg', import.meta.url).href,
  new URL('../../assets/images/user3.jpg', import.meta.url).href,
]

const overallVillaRating = computed(() => {
  if (!villas.value.length) return 5

  const ratingTotal = villas.value.reduce(
    (sum, villa) => sum + (villa.averageRating ?? 5),
    0,
  )
  return Number((ratingTotal / villas.value.length).toFixed(1))
})

const stats = computed(() => [
  { value: 11, suffix: '+', label: 'Properti' },
  { value: 5000, suffix: '+', label: 'Tamu' },
  { value: overallVillaRating.value, suffix: '', label: 'Rating', decimal: true },
])



const faqs = [
  { question: 'Apa itu Reservasi Di Villa?', answer: 'Reservasi villa adalah proses pemesanan properti untuk tanggal menginap pilihan Anda. Pilih villa, isi detail tamu, lalu konfirmasi pemesanan.' },
  { question: 'Bagaimana cara memesan villa?', answer: 'Pilih villa yang sesuai, tentukan tanggal dan jumlah tamu, kemudian hubungi tim kami untuk menyelesaikan konfirmasi dan pembayaran.' },
  { question: 'Apakah harga sudah termasuk fasilitas?', answer: 'Fasilitas yang termasuk tercantum di halaman setiap properti. Tim kami siap membantu menjelaskan detail sebelum Anda memesan.' },
  { question: 'Bisakah tanggal reservasi diubah?', answer: 'Perubahan jadwal dapat diajukan kepada tim kami. Persetujuan mengikuti ketersediaan villa dan kebijakan properti.' },
  { question: 'Kapan waktu check-in dan check-out?', answer: 'Waktu check-in dan check-out berbeda pada setiap villa. Detail lengkap akan dikirim bersama konfirmasi reservasi.' },
  { question: 'Bagaimana jika saya butuh bantuan?', answer: 'Hubungi kami melalui WhatsApp atau kontak yang tertera. Tim Villa Goods akan membantu kebutuhan perjalanan Anda.' },
]

const searchLink = computed(() => {
  const params = new URLSearchParams()
  if (checkIn.value) params.set('checkIn', checkIn.value)
  if (checkOut.value) params.set('checkOut', checkOut.value)
  params.set('guests', String(guestCount.value))
  return `/villa?${params.toString()}`
})

function startCountAnimation() {
  if (animatedStats.value) return
  animatedStats.value = true
  statsSection.value?.querySelectorAll<HTMLElement>('[data-count]').forEach((element) => {
    const statLabel = element.dataset.statLabel
    const target = statLabel === 'Rating'
      ? overallVillaRating.value
      : Number(element.dataset.count)
    const decimals = element.dataset.decimals === 'true' ? 1 : 0
    const current = { value: 0 }
    animate(current, {
      value: target,
      duration: 1400,
      ease: 'out(3)',
      onUpdate: () => {
        element.textContent = current.value.toFixed(decimals)
      },
    })
  })
}

let statsObserver: IntersectionObserver | undefined
onMounted(() => {
  if (!statsSection.value) return
  statsObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      startCountAnimation()
      statsObserver?.disconnect()
    }
  }, { threshold: 0.35 })
  statsObserver.observe(statsSection.value)
})
onUnmounted(() => statsObserver?.disconnect())
</script>

<template>
  <main class="homepage overflow-hidden bg-palette-perola text-[#292521]">
    <Navbar />
    <div
      v-if="visibleNotifications.length"
      class="fixed inset-x-0 top-[72px] z-30 sm:top-[76px]"
      role="status"
      aria-live="polite"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
        <div class="overflow-hidden rounded-b-2xl border border-t-0 border-[#81251f]/40 bg-[#a02f27]/95 text-white shadow-lg backdrop-blur-md">
          <div
            v-for="notification in visibleNotifications"
            :key="notification.id"
            class="flex items-start gap-3 px-4 py-2.5 sm:px-5"
          >
            <Bell :size="17" class="mt-0.5 shrink-0 text-[#f5b69a]" />
            <div class="min-w-0 flex-1">
              <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f5b69a]">{{ notification.title }}</p>
              <div
                class="maintenance-markdown mt-0.5 text-xs leading-5 text-white/95 sm:text-sm"
                v-html="renderMarkdown(notification.message)"
              />
            </div>
            <button
              type="button"
              class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Tutup notifikasi maintenance"
              @click="dismissNotification(notification.id)"
            >
              <X :size="15" />
            </button>
          </div>
        </div>
      </div>
    </div>
    <section class="relative flex min-h-[720px] items-center overflow-hidden bg-palette-azul-golfinho sm:min-h-[760px] lg:min-h-[800px]">
      <video
        class="absolute inset-0 h-full w-full object-cover"
        autoplay
        muted
        loop
        playsinline
        webkit-playsinline
        preload="auto"
        :poster="villaImages.rate"
        aria-label="Suasana villa tropis"
        @canplay="($event.currentTarget as HTMLVideoElement).play().catch(() => {})"
      >
        <source :src="heroVideo" type="video/webm" />
      </video>
      <div class="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-black/10" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20" />

      <div class="relative mx-auto w-full max-w-7xl px-5 pb-12 pt-28 text-white sm:px-8 lg:px-10">
        <div class="max-w-3xl" v-animateonscroll="{ enterClass: 'home-reveal' }">
          <p class="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#f5b69a]">Welcome to Villa Goods</p>
          <h1 class="font-serif text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl lg:text-[88px]">
            Stay Good.<br />Feel Home
          </h1>
          <p class="mt-5 max-w-lg text-sm leading-6 text-white/80 sm:text-base">Nikmati liburan yang terasa seperti di rumah, dengan villa pilihan dan pengalaman menginap yang tak terlupakan.</p>
        </div>

        <form class="mt-10 grid max-w-4xl gap-2 rounded-2xl bg-palette-perola/20 p-2 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_auto]" @submit.prevent="$router.push(searchLink)">
          <label class="flex min-h-14 items-center gap-3 rounded-xl bg-palette-perola px-4 text-[#403a33]">
            <CalendarDays :size="18" class="shrink-0 text-[#a02f27]" />
            <span class="min-w-0 flex-1">
              <span class="block text-[10px] font-semibold uppercase tracking-wide text-[#788990]">Check-in</span>
              <input v-model="checkIn" type="date" aria-label="Tanggal check-in" class="mt-0.5 w-full bg-transparent text-sm outline-none" />
            </span>
          </label>
          <label class="flex min-h-14 items-center gap-3 rounded-xl bg-palette-perola px-4 text-[#403a33]">
            <CalendarDays :size="18" class="shrink-0 text-[#a02f27]" />
            <span class="min-w-0 flex-1">
              <span class="block text-[10px] font-semibold uppercase tracking-wide text-[#788990]">Check-out</span>
              <input v-model="checkOut" type="date" aria-label="Tanggal check-out" class="mt-0.5 w-full bg-transparent text-sm outline-none" />
            </span>
          </label>
          <label class="flex min-h-14 items-center gap-3 rounded-xl bg-palette-perola px-4 text-[#403a33]">
            <Users :size="18" class="shrink-0 text-[#a02f27]" />
            <span class="min-w-0 flex-1">
              <span class="block text-[10px] font-semibold uppercase tracking-wide text-[#788990]">Tamu</span>
              <select v-model.number="guestCount" class="mt-0.5 w-full bg-transparent text-sm outline-none">
                <option v-for="count in 40" :key="count" :value="count">{{ count }} Tamu</option>
              </select>
            </span>
          </label>
          <RouterLink to="/villa" class="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-[#a02f27] px-7 text-sm font-semibold text-white transition hover:bg-[#81251f]">
            <MapPin :size="17" /> Find Room
          </RouterLink>
        </form>

        <div class="mt-8 flex max-w-xl items-center justify-between gap-4 px-2 sm:justify-start sm:gap-16">
          <div v-for="stat in stats" :key="stat.label" class="text-center sm:text-left">
            <p class="font-serif text-2xl font-semibold sm:text-3xl">{{ stat.value }}{{ stat.suffix }}</p>
            <p class="mt-1 text-[11px] text-white/70">{{ stat.label }}</p>
          </div>
          <div class="hidden items-center gap-10 border-l border-white/30 pl-7 sm:flex">
          <!-- CLIENT -->
            <div class="flex -space-x-2">
              <div v-for="(item , index) in trustedClient" :key="index" class="shrink-0">
                <img class="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover aspect-square" :src="item" alt="">
              </div>
            </div>
            <span class="ml-30 absolute text-xs leading-5 text-white/80">Join Our <br> Happy Guests</span>
          </div>
        </div>
      </div>
    </section>

    <section id="about" ref="statsSection" class="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-14 lg:px-10 lg:py-28">
      <div v-animateonscroll="{ enterClass: 'home-reveal' }">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Liburan dimulai dari sini</p>
        <h2 class="mt-3 max-w-md font-serif text-4xl font-semibold leading-tight text-[#a02f27] sm:text-5xl">Reserve Your<br class="hidden sm:block" /> Ideal Holiday</h2>
        <h3 class="mt-5 text-base font-semibold text-[#b44f41]">Mari Kita mengenal lebih lanjut!</h3>
        <p class="mt-3 max-w-md text-sm leading-6 text-[#788990]">Kami mengkhususkan diri dalam menyediakan penyewaan villa yang luar biasa, memberikan tingkat kenyamanan, kemewahan, dan kemudahan yang tak tertandingi untuk liburan impian Anda.</p>
        <div class="mt-7 grid max-w-sm grid-cols-3 gap-3">
          <div v-for="stat in stats" :key="`about-${stat.label}`">
            <p class="font-serif text-3xl font-semibold text-[#a02f27]"><span :data-count="stat.value" :data-stat-label="stat.label" :data-decimals="stat.decimal ? 'true' : 'false'">{{ stat.decimal ? '0.0' : '0' }}</span>{{ stat.suffix }}</p>
            <p class="mt-1 text-xs text-[#bd725e]">{{ stat.label }}</p>
          </div>
        </div>
        <RouterLink to="/villa" class="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#a02f27] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#81251f] sm:max-w-xs">
          Explore More <ArrowRight :size="16" />
        </RouterLink>
      </div>
      <div class="relative min-h-[330px] overflow-hidden rounded-2xl bg-palette-bege-rose sm:min-h-[430px]" v-animateonscroll="{ enterClass: 'home-reveal' }">
        <img src="https://image.villagoods.online/VILLA_BUBU/IMG_6204.webp" alt="Kolam renang di villa tropis" loading="lazy" class="absolute inset-0 h-full w-full object-cover" />
        <a href="https://wa.me/6285717142593" target="_blank" rel="noreferrer" class="absolute right-4 top-4 rounded-full bg-palette-perola px-5 py-2.5 text-xs font-semibold text-[#403a33] shadow-md transition hover:bg-[#a02f27] hover:text-white">Contact Us</a>
        <div class="absolute bottom-5 left-5 max-w-57.5 rounded-xl bg-palette-perola/95 p-4 shadow-lg backdrop-blur">
          <div class="flex gap-0.5 text-amber-400"><Star v-for="n in 5" :key="n" :size="13" fill="currentColor" /></div>
          <p class="mt-2 text-xs leading-5 text-[#62594f]">“Villanya sangat terawat, dan pelayanannya membuat pengalaman menginap kami jadi semakin nyaman!”</p>
          <p class="mt-2 text-[10px] font-semibold text-[#403a33]">— Tamu Villa Goods</p>
        </div>
      </div>
    </section>

    <section id="villas" class="mx-auto max-w-7xl scroll-mt-24 px-5 pb-20 sm:px-8 lg:px-10 lg:pb-28">
      <div class="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Villa Terbaik Pilihan Tamu</p>
          <h2 class="mt-2 font-serif text-4xl font-semibold text-[#a02f27] sm:text-5xl">Villa Goods</h2>
        </div>
        <RouterLink to="/villa" class="inline-flex items-center gap-2 text-sm font-semibold text-[#a02f27] hover:text-[#81251f]">Lihat semua villa <ArrowRight :size="16" /></RouterLink>
      </div>
      <div v-if="isLoadingVillas" class="grid gap-5 sm:grid-cols-2" role="status" aria-label="Memuat villa">
        <div v-for="item in 4" :key="`villa-skeleton-${item}`" class="overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-perola">
          <div class="skeleton-shimmer h-56 sm:h-64" />
          <div class="space-y-3 p-4 sm:p-5">
            <div class="skeleton-shimmer h-5 w-3/5 rounded" />
            <div class="skeleton-shimmer h-3 w-2/5 rounded" />
            <div class="mt-4 border-t border-palette-bege-rose pt-3">
              <div class="skeleton-shimmer h-3 w-1/3 rounded" />
              <div class="skeleton-shimmer mt-2 h-4 w-2/5 rounded" />
            </div>
          </div>
        </div>
        <span class="sr-only">Memuat daftar villa...</span>
      </div>
      <p v-else-if="villaLoadError" role="alert" class="rounded-xl border border-palette-bege-rose px-5 py-8 text-center text-sm text-[#788990]">{{ villaLoadError }}</p>
      <div v-else class="grid gap-5 sm:grid-cols-2">
        <RouterLink
          v-for="(villa, index) in villas.slice(6, 10)"
          :key="index"
          :to="`/villa/${villa.id}`"
          class="villa-card group relative block overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-perola shadow-[0_2px_8px_rgba(41,37,33,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#d8b7ae] hover:shadow-[0_16px_36px_-16px_rgba(41,37,33,0.26)] focus-visible:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a02f27]/50 motion-reduce:transform-none motion-reduce:transition-none"
          v-animateonscroll="{ enterClass: 'home-reveal' }"
        >
          <div class="relative h-56 overflow-hidden bg-palette-bege-rose sm:h-64">
            <img :src="villa.images[0]" :alt="villa.name" loading="lazy" class="villa-card-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transition-none" />
            <span class="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-palette-perola/95 px-2.5 py-1 text-xs font-semibold text-[#403a33]"><Star :size="13" fill="currentColor" class="text-amber-400" />{{ Number(villa.averageRating ?? 5).toFixed(1) }}</span>
          </div>
          <div class="p-4 sm:p-5">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="font-serif text-xl font-semibold text-[#292521]">{{ villa.name }}</h3>
                <p class="mt-1 flex items-center gap-1 text-xs text-[#788990]"><MapPin :size="13" />{{ villa.location !== null ? villa.location : "Bogor, West Java" }}</p>
              </div>
              <ArrowRight :size="18" class="villa-card-arrow mt-1 shrink-0 text-[#a02f27] transition-transform duration-300 ease-out" />
            </div>
            <div class="mt-4 border-t border-palette-bege-rose pt-3">
              <p class="text-xs text-[#788990]">{{ villa.bedrooms }} Bedrooms · {{ villa.guests }} Guest</p>
              <p class="mt-1 font-semibold text-[#292521]">Rp {{ villa.prices[0].price.toLocaleString("id-ID") }} <span class="text-xs font-normal text-[#788990]">/ malam</span></p>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>

    <section id="steps" class="scroll-mt-24 bg-[#fbf9f7] px-5 py-20 sm:px-8 lg:py-24">
      <div class="mx-auto max-w-6xl">
        <div class="text-center" v-animateonscroll="{ enterClass: 'home-reveal' }">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Mudah dan nyaman</p>
          <h2 class="mt-2 font-serif text-3xl font-semibold text-[#292521] sm:text-4xl">Pesan Villa dalam 3 Langkah</h2>
        </div>
        <div class="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-5">
          <div class="absolute left-[17%] right-[17%] top-8 hidden h-px bg-palette-verde-claro/30 md:block" />
          <article v-for="(step, index) in [
            { title: 'Pilih Villa', description: 'Cari villa impian dan pilih yang sesuai kebutuhan Anda.', icon: House },
            { title: 'Konfirmasi & Bayar', description: 'Kami akan membantu proses pemesanan dan metode pembayaran.', icon: Check },
            { title: 'Check In', description: 'Datang dan nikmati liburan di tempat pilihan Anda.', icon: CircleCheck },
          ]" :key="step.title" class="relative z-10 text-center" v-animateonscroll="{ enterClass: 'home-reveal' }">
            <span class="mx-auto grid h-16 w-16 place-items-center rounded-full border-4 border-[#fbf9f7] bg-emerald-500 text-white shadow-sm">
              <component :is="step.icon" :size="23" />
            </span>
            <p class="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">0{{ index + 1 }}</p>
            <h3 class="mt-1 font-serif text-xl font-semibold text-[#292521]">{{ step.title }}</h3>
            <p class="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#788990]">{{ step.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="testimonials" class="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
      <div class="text-center" v-animateonscroll="{ enterClass: 'home-reveal' }">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Cerita dari para tamu</p>
        <h2 class="mt-2 font-serif text-3xl font-semibold text-[#292521] sm:text-4xl">Apa Kata Tamu Kami</h2>
      </div>
      <div class="mt-10 grid gap-4 md:grid-cols-2">
        <article class="flex min-h-[270px] flex-col justify-between rounded-2xl bg-[#982f27] p-7 text-white sm:p-9" v-animateonscroll="{ enterClass: 'home-reveal' }">
          <div>
            <div class="flex gap-1 text-amber-300"><Star v-for="n in 5" :key="n" :size="15" fill="currentColor" /></div>
            <blockquote class="mt-5 font-serif text-2xl font-semibold leading-relaxed sm:text-3xl">“Tempatnya enak banget banyak space buat seru-seruan. Staff ramah dan responsif. Pasti balik lagi!”</blockquote>
          </div>
          <div class="mt-6 flex items-center gap-3">
            <span aria-hidden="true" class="grid h-10 w-10 place-items-center rounded-full bg-palette-perola/20 text-xs font-semibold">BS</span>
            <div><p class="text-sm font-semibold">Budi Santoso</p><p class="text-xs text-white/65">Tamu Villa Goods</p></div>
          </div>
        </article>
        <div class="grid gap-4">
          <article v-for="review in [
            { name: 'Sari Melati', avatar: 'SM', location: 'Jakarta, Indonesia', quote: 'Villa-nya bersih, pemandangannya luar biasa. Anak-anak senang banget main di kolam renang. Recommended banget untuk keluarga!' },
            { name: 'Aldi Pratama', avatar: 'AP', location: 'Bandung, Indonesia', quote: 'Perfect buat gathering kantor. Tempatnya luas, fasilitasnya lengkap, harga sangat terjangkau.' },
          ]" :key="review.name" class="flex flex-col justify-between rounded-2xl border border-palette-bege-rose p-6 sm:p-7" v-animateonscroll="{ enterClass: 'home-reveal' }">
            <div>
              <div class="flex gap-1 text-amber-400"><Star v-for="n in 5" :key="n" :size="13" fill="currentColor" /></div>
              <p class="mt-3 text-sm leading-6 text-[#62594f]">“{{ review.quote }}”</p>
            </div>
            <div class="mt-5 flex items-center gap-3">
              <span aria-hidden="true" class="grid h-9 w-9 place-items-center rounded-full bg-palette-bege-rose text-xs font-semibold text-[#62594f]">{{ review.avatar }}</span>
              <div><p class="text-sm font-semibold text-[#403a33]">{{ review.name }}</p><p class="text-xs text-[#788990]">{{ review.location }}</p></div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="faq" class="scroll-mt-24 bg-[#fbf9f7] px-5 py-20 sm:px-8 lg:py-24">
      <div class="mx-auto max-w-7xl">
        <div class="text-center" v-animateonscroll="{ enterClass: 'home-reveal' }">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Kami siap membantu</p>
          <h2 class="mt-2 font-serif text-3xl font-semibold text-[#292521] sm:text-4xl">Frequently Asked Questions</h2>
          <p class="mt-3 text-sm text-[#788990]">Semua yang perlu Anda ketahui tentang pemesanan villa di Villa Goods</p>
        </div>
        <div class="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="(faq, index) in faqs" :key="faq.question + index" class="rounded-xl border border-palette-bege-rose bg-palette-perola p-5" v-animateonscroll="{ enterClass: 'home-reveal' }">
            <button type="button" class="flex w-full items-center justify-between gap-3 text-left" :aria-expanded="activeFaq === index" @click="activeFaq = activeFaq === index ? null : index">
              <span class="text-sm font-semibold text-[#292521]">{{ faq.question }}</span>
              <ChevronDown :size="17" class="shrink-0 text-[#788990] transition-transform duration-300 ease-out" :class="activeFaq === index ? 'rotate-180' : ''" />
            </button>
            <p
              class="overflow-hidden text-xs leading-5 text-[#788990] transition-[max-height,margin,padding,border-color] duration-300 ease-out"
              :class="activeFaq === index
                ? 'mt-3 max-h-40 border-t border-palette-bege-rose pt-3'
                : 'mt-2 max-h-10 border-t border-transparent pt-0 line-clamp-2'"
            >
              {{ faq.answer }}
            </p>
            <button type="button" class="mt-2 text-xs font-semibold text-[#a02f27]" @click="activeFaq = activeFaq === index ? null : index">{{ activeFaq === index ? 'Tutup' : 'Read more' }}</button>
          </article>
        </div>
        <div class="mt-8 text-center">
          <a href="https://wa.me/6285717142593" class="inline-flex items-center gap-2 rounded-full bg-[#a02f27] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#81251f]">Ask FAQs <ArrowRight :size="15" /></a>
        </div>
      </div>
    </section>

    <HolidayCta />
    <div class="overflow-hidden border-y border-[#f2ded9] bg-[#fff9f7] py-3 text-[#a02f27]">
      <div class="flex min-w-max animate-marquee items-center gap-8 font-serif text-sm italic">
        <template v-for="n in 8" :key="n"><span>Villa</span><span class="h-2 w-2 rounded-full bg-[#e8a397]" /><span>Private Villa</span><span class="h-2 w-2 rounded-full bg-[#e8a397]" /></template>
      </div>
    </div>
    <Footer />
  </main>
</template>

<style>
.skeleton-shimmer {
  position: relative;
  overflow: hidden;
  background: #ece7e2;
}

.skeleton-shimmer::after {
  position: absolute;
  inset: 0;
  content: '';
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 65%), transparent);
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
}

@keyframes skeleton-shimmer {
  to { transform: translateX(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-shimmer::after { animation: none; }
}

.villa-card {
  transition: box-shadow 500ms cubic-bezier(0.22, 1, 0.36, 1), border-color 500ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

.villa-card .villa-card-image {
  transform: scale(1);
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

.villa-card .villa-card-arrow {
  transform: translateX(0);
  transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

.villa-card:hover .villa-card-arrow,
.villa-card:focus-visible .villa-card-arrow {
  transform: translateX(5px);
}

@media (hover: hover) and (pointer: fine) {
  .villa-card:hover {
    border-color: #d8b7ae !important;
    box-shadow: 0 16px 36px -16px rgba(41, 37, 33, 0.26) !important;
  }

  .villa-card:hover .villa-card-image {
    transform: scale(1.045);
  }
}

@media (prefers-reduced-motion: reduce) {
  .villa-card, .villa-card .villa-card-image, .villa-card .villa-card-arrow {
    transition-duration: 0.01ms !important;
  }
}

.home-reveal {
  animation: home-fade-up 700ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.maintenance-markdown > :first-child { margin-top: 0; }
.maintenance-markdown > :last-child { margin-bottom: 0; }
.maintenance-markdown p { margin: 0.25rem 0; }
.maintenance-markdown strong { font-weight: 700; color: #fff; }
.maintenance-markdown em { font-style: italic; }
.maintenance-markdown a {
  color: #f5b69a;
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 600;
}
.maintenance-markdown a:hover { color: #fff; }
.maintenance-markdown ul,
.maintenance-markdown ol {
  margin: 0.25rem 0 0.25rem 1.1rem;
  padding: 0;
}
.maintenance-markdown ul { list-style: disc; }
.maintenance-markdown ol { list-style: decimal; }
.maintenance-markdown li { margin: 0.1rem 0; }
.maintenance-markdown code {
  padding: 0.1rem 0.35rem;
  border-radius: 0.25rem;
  background: rgb(255 255 255 / 18%);
  font-size: 0.85em;
}
.maintenance-markdown pre {
  margin: 0.4rem 0;
  padding: 0.5rem 0.65rem;
  overflow-x: auto;
  border-radius: 0.4rem;
  background: rgb(0 0 0 / 25%);
}
.maintenance-markdown pre code { padding: 0; background: transparent; }
.maintenance-markdown blockquote {
  margin: 0.35rem 0;
  padding-left: 0.65rem;
  border-left: 3px solid rgb(255 255 255 / 45%);
  color: rgb(255 255 255 / 85%);
}
.maintenance-markdown hr {
  margin: 0.5rem 0;
  border-color: rgb(255 255 255 / 25%);
}

@keyframes home-fade-up {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.animate-marquee {
  animation: marquee 36s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .home-reveal,
  .animate-marquee {
    animation: none;
  }
}
</style>
