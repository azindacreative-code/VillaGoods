<script setup lang="ts">
import {useSeoMeta, useHead} from "@unhead/vue"

const env = import.meta.env

useSeoMeta({
  title: 'Villa | VillaGoods',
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


import { onMounted, onUnmounted, ref } from 'vue'
import { animate } from 'animejs'
import { ArrowDown, ArrowRight, BedDouble, Heart, MapPin, Star, WalletCards } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { getDashboardVillas, type Villa } from '../../service/AdminService/AdminDashboard'
import Footer from '../../components/Footer.vue'
import HolidayCta from '../../components/HolidayCta.vue'
import Navbar from '../../components/Navbar.vue'

const villas = ref<Villa[]>([])
const isLoadingVillas = ref(true)
const villaLoadError = ref('')

function formatCurrency(value: number) {
  return `Rp ${value.toLocaleString('id-ID')}`
}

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

const faqs = [
  {
    question: 'Apakah villa tersedia untuk disewa harian?',
    answer: 'Pilihan durasi menginap dapat disesuaikan dengan kebutuhan Anda. Silakan cek detail villa yang Anda pilih atau hubungi tim kami untuk mengetahui ketersediaan, ketentuan menginap, dan informasi pemesanan.',
  },
  {
    question: 'Berapa kapasitas tamu yang dapat ditampung?',
    answer: 'Kapasitas tamu berbeda untuk setiap villa. Informasi jumlah kamar dan kapasitas tersedia pada detail properti, sehingga Anda dapat memilih tempat yang pas untuk keluarga maupun rombongan.',
  },
  {
    question: 'Apakah ada biaya tambahan yang perlu diketahui?',
    answer: 'Harga yang tertera menjadi acuan biaya sewa. Biaya tambahan, seperti deposit atau layanan khusus, akan diinformasikan oleh tim kami sebelum pemesanan dikonfirmasi.',
  },
  {
    question: 'Apakah villa dilengkapi kolam renang pribadi?',
    answer: 'Fasilitas setiap properti berbeda-beda. Silakan periksa informasi fasilitas villa pilihan Anda atau tanyakan langsung kepada tim kami sebelum memesan.',
  },
  {
    question: 'Bagaimana cara melakukan pemesanan?',
    answer: 'Pilih villa yang Anda inginkan, lalu hubungi kami melalui WhatsApp. Tim kami akan membantu memeriksa tanggal, menjelaskan detail pemesanan, dan mengonfirmasi reservasi Anda.',
  },
  {
    question: 'Bisakah saya cek ketersediaan villa secara online?',
    answer: 'Untuk memastikan jadwal terbaru dan mendapatkan informasi yang akurat, hubungi tim Villa Goods. Kami akan membantu mengecek tanggal menginap yang Anda inginkan.',
  },
  {
    question: 'Apakah villa dikelola secara profesional?',
    answer: 'Setiap villa pilihan dikelola dengan perhatian pada kenyamanan dan kebersihan. Tim kami siap membantu apabila Anda memiliki pertanyaan sebelum maupun selama menginap.',
  },
]

const activeFaq = ref(0)
const faqAnswer = ref<HTMLElement | null>(null)
const faqAnimation = ref<ReturnType<typeof animate> | null>(null)
let revealObserver: IntersectionObserver | undefined

function setFaqAnswer(element: unknown) {
  if (element instanceof HTMLElement) faqAnswer.value = element
}

function selectFaq(index: number) {
  if (activeFaq.value === index) return

  activeFaq.value = index
  faqAnimation.value?.cancel()

  if (!faqAnswer.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  faqAnimation.value = animate(faqAnswer.value, {
    opacity: [0.35, 1],
    translateY: [8, 0],
    duration: 360,
    ease: 'out(3)',
  })
}

onMounted(() => {
  const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduceMotion || !('IntersectionObserver' in window)) return

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return

      const element = entry.target as HTMLElement
      observer.unobserve(element)
      const stagger = Number(element.dataset.revealDelay ?? 0)

      animate(element, {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 600,
        delay: stagger,
        ease: 'out(3)',
      })
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })

  revealItems.forEach((element) => revealObserver?.observe(element))
})

onUnmounted(() => {
  revealObserver?.disconnect()
  faqAnimation.value?.cancel()
})

const herroImage = {
  hero : "https://image.villagoods.online/heroVideo.webm",
}


</script>

<template>
  <main class="overflow-hidden bg-palette-perola text-[#292521]">
    <Navbar />

    <section class="relative isolate flex min-h-130 items-center justify-center overflow-hidden bg-palette-azul-golfinho text-center text-white sm:min-h-[610px] lg:min-h-[680px]">
      <video
        class="absolute inset-0 z-0 h-full w-full object-cover object-center"
        autoplay
        muted
        loop
        playsinline
        webkit-playsinline
        preload="auto"
        aria-label="Video latar suasana villa"
        @canplay="($event.currentTarget as HTMLVideoElement).play().catch(() => {})"
      >
        <source :src="herroImage.hero" type="video/webm" />
      </video>
      <div class="absolute inset-0 z-10 bg-black/35" />
      <div class="absolute inset-0 z-10 bg-gradient-to-b from-black/35 via-black/10 to-black/35" />

      <div class="relative z-20 mx-auto w-full max-w-5xl px-5 pb-8 pt-28 sm:px-8 sm:pt-32">
        <p data-reveal class="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/85">Villa terbaik untuk liburan Anda</p>
        <h1 data-reveal class="mx-auto mt-5 max-w-5xl font-serif text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
          <span class="block whitespace-nowrap">Temukan</span>
          <span class="mt-1 block whitespace-nowrap">Villa Anda.</span>
        </h1>
        <p data-reveal class="mx-auto mt-5 max-w-lg text-sm leading-6 text-white/90 sm:text-base">Pilih dari {{ villas.length }} villa pilihan untuk pengalaman liburan yang lebih berkesan.</p>
        <div data-reveal class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <RouterLink to="/contac" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-palette-perola px-7 text-sm font-semibold text-[#292521] transition hover:bg-palette-bege-rose">
            Hubungi Kami
          </RouterLink>
          <a href="#villas" class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#a02f27] px-7 text-sm font-semibold text-white transition hover:bg-[#81251f]">
            Pilih Sekarang <ArrowDown :size="16" />
          </a>
        </div>
      </div>
      <a href="#villas" aria-label="Lihat daftar villa" class="absolute bottom-5 left-1/2 z-20 grid h-10 w-10 -translate-x-1/2 place-items-center rounded-full border border-white/50 text-white transition hover:bg-palette-perola/15">
        <ArrowDown :size="18" />
      </a>
    </section>

    <section id="villas" class="scroll-mt-20 px-4 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
      <div class="mx-auto max-w-7xl">
        <div id="about" data-reveal class="mb-7 scroll-mt-24">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Temukan tempat untuk beristirahat</p>
          <h2 class="mt-2 font-serif text-3xl font-semibold text-[#a02f27] sm:text-4xl">Private Villa</h2>
        </div>

        <div v-if="isLoadingVillas" class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3" role="status" aria-label="Memuat daftar villa">
          <article v-for="item in 6" :key="`villa-list-skeleton-${item}`" class="overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-perola">
            <div class="villa-list-skeleton aspect-[1.62/1]" />
            <div class="space-y-3 p-4">
              <div class="villa-list-skeleton h-5 w-3/5 rounded" />
              <div class="villa-list-skeleton h-3 w-2/5 rounded" />
              <div class="villa-list-skeleton h-3 w-1/2 rounded" />
              <div class="mt-3 flex items-center justify-between border-t border-palette-bege-rose pt-3">
                <div class="villa-list-skeleton h-4 w-2/5 rounded" />
                <div class="villa-list-skeleton h-5 w-5 rounded" />
              </div>
            </div>
          </article>
          <span class="sr-only">Memuat daftar villa...</span>
        </div>
        <p v-else-if="villaLoadError" role="alert" class="rounded-xl bg-[#f8e9e6] px-5 py-8 text-center text-sm text-[#a02f27]">{{ villaLoadError }}</p>
        <p v-else-if="!villas.length" class="rounded-xl bg-palette-perola px-5 py-8 text-center text-sm text-[#788990]">Belum ada villa yang tersedia.</p>

        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <article
            v-for="(villa, index) in villas"
            :key="villa.id"
            data-reveal
            :data-reveal-delay="(index % 3) * 70"
          >
            <RouterLink
              :to="`/villa/${villa.id}`"
              class="listing-villa-card group block overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-perola shadow-[0_2px_8px_rgba(41,37,33,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#d8b7ae] hover:shadow-[0_16px_36px_-16px_rgba(41,37,33,0.26)] focus-visible:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a02f27]/50 motion-reduce:transform-none motion-reduce:transition-none"
            >
              <div class="relative aspect-[1.62/1] overflow-hidden bg-palette-bege-rose">
                <img
                  v-if="villa.images[0]"
                  :src="villa.images[0]"
                  :alt="`${villa.name}, Bogor, Puncak`"
                  :loading="index < 3 ? 'eager' : 'lazy'"
                  :fetchpriority="index === 0 ? 'high' : 'auto'"
                  class="listing-villa-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] motion-reduce:transition-none"
                />
                <span v-else class="grid h-full place-items-center text-sm text-[#788990]">Foto belum tersedia</span>
                <span class="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-palette-perola/95 px-2.5 py-1 text-xs font-semibold text-[#403a33]"><Star :size="13" fill="currentColor" class="text-amber-400" />{{ Number(villa.averageRating ?? 5).toFixed(1) }} <span class="font-normal text-[#788990]">({{ villa.totalReviews ?? 0 }})</span></span>
                <span
                  class="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/25 text-white backdrop-blur-sm"
                  aria-hidden="true"
                >
                  <Heart :size="18" />
                </span>
              </div>
              <div class="p-4">
                <h3 class="font-serif text-lg font-semibold leading-tight text-[#292521]">{{ villa.name }}</h3>
                <p class="mt-1 flex items-center gap-1 text-xs text-[#788990]"><MapPin :size="13" /> {{ villa.location != null ? villa.location : "bogor"}}</p>
                <div class="mt-2 flex items-center gap-1.5 text-xs text-[#788990]">
                  <BedDouble :size="14" />
                  <span>{{ villa.bedrooms }} bedrooms</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ villa.guests }} guests</span>
                </div>
                <div class="mt-3 flex items-center justify-between border-t border-palette-bege-rose pt-3">
                  <p class="font-serif text-sm font-bold text-[#292521]">{{ formatCurrency(villa.prices.find((price) => price.dayType === 'WEEKDAY')?.price ?? 0) }} <span class="font-sans text-[11px] font-normal text-[#788990]">/ malam</span></p>
                  <WalletCards :size="17" class="text-[#62594f]" aria-hidden="true" />
                </div>
              </div>
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <section id="steps" class="scroll-mt-20 px-4 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div class="mx-auto max-w-7xl">
        <div id="faq" data-reveal class="scroll-mt-24 text-center">
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Kami siap membantu</p>
          <h2 class="mt-2 font-serif text-3xl font-semibold text-[#292521] sm:text-4xl">Frequently Asked Questions</h2>
          <p class="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#788990]">Semua yang perlu Anda ketahui tentang pemesanan villa di Villa Goods.</p>
        </div>

        <div class="mt-8 grid gap-4 md:mt-10 md:grid-cols-[minmax(250px,0.75fr)_minmax(0,1.5fr)] md:gap-6">
          <div data-reveal class="overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-perola">
            <button
              v-for="(faq, index) in faqs"
              :key="faq.question"
              type="button"
              class="flex min-h-12 w-full items-center justify-between gap-3 border-b border-palette-bege-rose px-4 py-3 text-left text-xs leading-5 transition last:border-b-0 hover:bg-[#fff9f7] sm:px-5"
              :class="activeFaq === index ? 'bg-[#fff4f1] font-semibold text-[#a02f27]' : 'text-[#62594f]'"
              :aria-expanded="activeFaq === index"
              @click="selectFaq(index)"
            >
              <span>{{ faq.question }}</span>
              <ArrowRight :size="15" class="shrink-0 transition-transform" :class="activeFaq === index ? 'translate-x-0.5 text-[#a02f27]' : 'text-[#788990]'" />
            </button>
          </div>

          <article data-reveal class="min-h-64 rounded-xl border border-palette-bege-rose bg-palette-perola p-5 sm:min-h-72 sm:p-7 md:p-8">
            <div class="inline-flex rounded-full bg-[#fff1ed] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#a02f27]">Informasi</div>
            <div :ref="setFaqAnswer" class="mt-4">
              <h3 class="font-serif text-xl font-semibold leading-snug text-[#183b4e] sm:text-2xl">{{ faqs[activeFaq].question }}</h3>
              <p class="mt-3 text-sm leading-7 text-[#788990]">{{ faqs[activeFaq].answer }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <HolidayCta />
    <div class="overflow-hidden border-y border-[#f2ded9] bg-[#fff9f7] py-3 text-[#a02f27]" aria-hidden="true">
      <div class="flex min-w-max animate-villa-marquee items-center gap-8 font-serif text-sm italic">
        <template v-for="n in 8" :key="n"><span>Villa</span><span class="h-2 w-2 rounded-full bg-[#e8a397]" /><span>Private Villa</span><span class="h-2 w-2 rounded-full bg-[#e8a397]" /></template>
      </div>
    </div>
    <Footer />
  </main>
</template>

<style scoped>
.villa-list-skeleton {
  position: relative;
  overflow: hidden;
  background: #ece7e2;
}

.villa-list-skeleton::after {
  position: absolute;
  inset: 0;
  content: '';
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 65%), transparent);
  animation: villa-list-shimmer 1.5s ease-in-out infinite;
}

@keyframes villa-list-shimmer {
  to { transform: translateX(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .villa-list-skeleton::after { animation: none; }
}

.listing-villa-card {
  transform: translateY(0);
  will-change: transform, box-shadow;
  transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms cubic-bezier(0.22, 1, 0.36, 1), border-color 500ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

.listing-villa-card:focus-visible {
  transform: translateY(-4px);
}

.listing-villa-card .listing-villa-image {
  transform: scale(1);
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

@media (hover: hover) and (pointer: fine) {
  .listing-villa-card:hover {
    transform: translateY(-4px);
    border-color: #d8b7ae !important;
    box-shadow: 0 16px 36px -16px rgba(41, 37, 33, 0.26) !important;
  }

  .listing-villa-card:hover .listing-villa-image {
    transform: scale(1.045);
  }
}

@media (prefers-reduced-motion: reduce) {
  .listing-villa-card, .listing-villa-card .listing-villa-image {
    transition-duration: 0.01ms !important;
  }
}

@keyframes villa-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.animate-villa-marquee {
  animation: villa-marquee 36s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-villa-marquee {
    animation: none;
  }
}
</style>
