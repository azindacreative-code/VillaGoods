<script setup lang="ts">
import {useSeoMeta, useHead} from "@unhead/vue"

const env = import.meta.env

useSeoMeta({
  title: 'About Us | VillaGoods',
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

import { onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { animate } from 'animejs'
import { ArrowDown, ArrowRight, BedDouble, Heart, House, MapPin, MessageCircle } from '@lucide/vue'
import Footer from '../../components/Footer.vue'
import HolidayCta from '../../components/HolidayCta.vue'
import Navbar from '../../components/Navbar.vue'

const values = [
  {
    title: 'Hangat dalam menyambut',
    description: 'Keramahan bagi kami dimulai dari kesediaan mendengar. Setiap tamu dan pemilik membawa kebutuhan yang patut dipahami.',
    icon: Heart,
  },
  {
    title: 'Terbuka dalam berbicara',
    description: 'Kami menghargai informasi yang jelas dan percakapan yang jujur, agar keputusan terasa lebih nyaman bagi kedua pihak.',
    icon: MessageCircle,
  },
  {
    title: 'Peduli pada setiap ruang',
    description: 'Kami menjaga kenyamanan tamu dan perhatian pada properti sebagai dua hal yang saling melengkapi.',
    icon: House,
  },
]

let revealObserver: IntersectionObserver | undefined

onMounted(() => {
  const revealItems = document.querySelectorAll<HTMLElement>('[data-about-reveal]')
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return

      observer.unobserve(entry.target)
      animate(entry.target, {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 560,
        ease: 'out(3)',
      })
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })

  revealItems.forEach((element) => revealObserver?.observe(element))
})

onUnmounted(() => revealObserver?.disconnect())

const herroImage = "https://res.cloudinary.com/ca5nmjgf/image/upload/v1796441272/IMG_6212.jpg"

</script>

<template>
  <main class="overflow-hidden bg-palette-perola text-[#292521]">
    <Navbar solid />

    <section class="px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:px-10 lg:pb-20">
      <div class="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[0.88fr_1.12fr] md:gap-12 lg:gap-16">
        <div data-about-reveal class="max-w-xl">
          <p class="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#a02f27]">
            <span class="h-px w-5 bg-[#a02f27]" />
            Tentang VillaGoods
          </p>
          <h1 class="mt-5 max-w-lg font-serif text-[2.7rem] font-medium leading-[1.02] tracking-tight text-[#a02f27] sm:text-6xl lg:text-[4.5rem]">
            Ruang singgah,<br class="hidden sm:block" /> rasa seperti pulang.
          </h1>
          <p class="mt-5 max-w-md text-sm leading-6 text-[#62594f] sm:text-base sm:leading-7">
            Kami percaya, perjalanan yang berkesan dimulai dari tempat yang membuat kita merasa diterima.
          </p>
          <p class="mt-4 max-w-md text-xs leading-6 text-[#788990] sm:text-sm">
            VILLAGOODS mempertemukan tamu dengan vila di Puncak dan Bogor, sekaligus menjadi ruang kolaborasi bagi pemilik properti.
          </p>
          <a href="#story" class="mt-6 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#a02f27] transition hover:gap-3">
            Kenali kami lebih dekat <ArrowDown :size="15" />
          </a>
        </div>

        <figure data-about-reveal class="min-w-0">
          <div class="about-hero-image relative aspect-[1.12] overflow-hidden bg-palette-bege-rose sm:aspect-[1.2] md:aspect-[1.08]">
            <img
              :src="herroImage"
              alt="Villa tropis dengan taman hijau dan kolam renang"
              width="736"
              height="491"
              fetchpriority="high"
              decoding="async"
              class="h-full w-full object-cover object-center"
            />
          </div>
          <figcaption class="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] text-[#788990]">
            <span class="inline-flex items-center gap-1.5"><MapPin :size="12" class="text-[#a02f27]" /> Puncak &amp; Bogor, Jawa Barat</span>
            <span class="font-serif italic text-[#a02f27]">Sejenak menjauh, kembali dekat.</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <nav aria-label="Navigasi tentang VillaGoods" class="border-y border-palette-bege-rose/80">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-3 text-[10px] sm:px-8 lg:px-10">
        <span class="font-medium uppercase tracking-[0.16em] text-[#788990]">Mengenal VillaGoods</span>
        <div class="flex flex-wrap gap-x-6 gap-y-2 text-[#a02f27]">
          <a href="#story" class="transition hover:text-[#81251f]">Cerita kami</a>
          <a href="#values" class="transition hover:text-[#81251f]">Nilai yang kami bawa</a>
          <a href="#invitation" class="transition hover:text-[#81251f]">Untuk tamu &amp; pemilik</a>
        </div>
      </div>
    </nav>

    <section id="story" class="scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div class="mx-auto grid max-w-7xl items-center gap-9 md:grid-cols-[0.82fr_1.18fr] md:gap-14 lg:gap-20">
        <figure data-about-reveal class="min-w-0">
          <div class="aspect-[1.2] overflow-hidden bg-palette-bege-rose">
            <img
              src="https://res.cloudinary.com/ca5nmjgf/image/upload/v1796562752/IMG_6422.jpg"
              alt="Suasana villa tropis yang nyaman untuk berkumpul"
              width="736"
              height="1308"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover object-center"
            />
          </div>
          <figcaption class="mt-2 text-[10px] leading-5 text-[#788990]">Ruang untuk duduk lebih lama, berbagi cerita lebih banyak.</figcaption>
        </figure>

        <div data-about-reveal>
          <p class="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a02f27]">
            <span class="h-px w-5 bg-[#a02f27]" />
            Cerita kami
          </p>
          <h2 class="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight text-[#292521] sm:text-4xl">
            Bukan sekadar tempat.<br class="hidden sm:block" /> Tentang waktu bersama.
          </h2>
          <p class="mt-4 max-w-2xl text-xs leading-6 text-[#62594f] sm:text-sm">
            Ada hal sederhana yang membuat liburan terasa berarti: obrolan tanpa terburu-buru, sarapan bersama, dan kesempatan untuk benar-benar hadir.
          </p>
          <p class="mt-4 max-w-2xl text-xs leading-6 text-[#62594f] sm:text-sm">
            Gagasan itulah yang menjadi titik berangkat VILLAGOODS. Kami memandang vila bukan hanya sebagai bangunan untuk disewa, tetapi sebagai ruang tempat momen-momen kecil bisa tumbuh.
          </p>
          <blockquote class="mt-5 border-l border-[#a02f27] pl-4 font-serif text-lg italic leading-snug text-[#a02f27] sm:text-xl">
            Mendekatkan orang pada tempat yang tepat, dan pada satu sama lain.
          </blockquote>
        </div>
      </div>
    </section>

    <section id="values" class="scroll-mt-20 bg-[#982f27] px-5 py-14 text-white sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div class="mx-auto max-w-7xl">
        <div data-about-reveal class="grid gap-5 border-b border-white/25 pb-7 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-10 sm:pb-8">
          <div>
            <p class="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
              <span class="h-px w-5 bg-palette-perola/80" />
              Nilai yang kami bawa
            </p>
            <h2 class="mt-4 max-w-xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
              Keramahan punya banyak bentuk.
            </h2>
          </div>
          <p class="max-w-xs text-xs leading-6 text-white/75 sm:pb-1">
            Inilah cara pandang yang ingin kami hadirkan dalam setiap hubungan.
          </p>
        </div>

        <div class="grid gap-8 pt-8 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-10">
          <article v-for="value in values" :key="value.title" data-about-reveal>
            <component :is="value.icon" :size="19" :stroke-width="1.5" class="text-white/90" />
            <h3 class="mt-4 font-serif text-xl">{{ value.title }}</h3>
            <p class="mt-3 max-w-sm text-xs leading-5 text-white/75">{{ value.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="invitation" class="scroll-mt-20 px-5 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div class="mx-auto max-w-7xl">
        <div data-about-reveal class="grid gap-4 sm:grid-cols-[1fr_0.8fr] sm:items-end sm:gap-10">
          <div>
            <p class="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a02f27]">
              <span class="h-px w-5 bg-[#a02f27]" />
              Dua kebutuhan, satu semangat
            </p>
            <h2 class="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight text-[#292521] sm:text-4xl">
              Untuk yang ingin singgah.<br class="hidden sm:block" /> Untuk yang membuka pintu.
            </h2>
          </div>
          <p class="max-w-md text-xs leading-6 text-[#62594f] sm:pb-1 sm:text-sm">
            Pemesanan vila dan pengelolaan properti bertemu dalam satu tujuan: pengalaman menginap yang lebih bermakna.
          </p>
        </div>

        <div class="mt-8 grid gap-4 md:grid-cols-2 md:gap-6">
          <article data-about-reveal class="flex h-full flex-col bg-[#fbf9f7] p-5 sm:p-7">
            <div class="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a02f27]">
              Bagi tamu <BedDouble :size="16" />
            </div>
            <h3 class="mt-5 font-serif text-2xl text-[#292521]">Temukan tempat untuk jeda.</h3>
            <p class="mt-2 text-xs leading-5 text-[#62594f]">Mulai dari suasana yang Anda cari, lalu kenali vila yang sesuai untuk waktu bersama orang terdekat.</p>
            <div class="mt-5 space-y-3 border-t border-palette-bege-rose pt-4 text-[11px] leading-5 text-[#62594f]">
              <p><span class="mr-3 font-medium text-[#292521]">Pilihan vila</span> Kenali ruang, fasilitas, dan suasana vila di Puncak dan Bogor.</p>
              <p><span class="mr-3 font-medium text-[#292521]">Rencana menginap</span> Sesuaikan pilihan dengan teman perjalanan dan kebutuhan Anda.</p>
            </div>
            <RouterLink to="/villa#villas" class="mt-6 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#a02f27] transition hover:gap-3">
              Jelajahi pilihan vila <ArrowRight :size="15" />
            </RouterLink>
          </article>

          <article data-about-reveal class="flex h-full flex-col bg-[#b75a48] p-5 text-white sm:p-7">
            <div class="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-white/90">
              Bagi pemilik properti <House :size="16" />
            </div>
            <h3 class="mt-5 font-serif text-2xl text-white">Buka cerita baru untuk vila Anda.</h3>
            <p class="mt-2 text-xs leading-5 text-white/85">Mari membicarakan potensi properti Anda dan bentuk kerja sama pengelolaan yang sesuai.</p>
            <div class="mt-5 space-y-3 border-t border-white/30 pt-4 text-[11px] leading-5 text-white/85">
              <p><span class="mr-3 font-medium text-white">Kenali properti</span> Ceritakan karakter vila, kondisi, dan harapan Anda sebagai pemilik.</p>
              <p><span class="mr-3 font-medium text-white">Ruang kolaborasi</span> Bahas langkah pengelolaan dan pengalaman menginap yang ingin dihadirkan.</p>
            </div>
            <RouterLink to="/contac" class="mt-6 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-white underline decoration-white/50 underline-offset-4 transition hover:gap-3">
              Hubungi kami <ArrowRight :size="15" />
            </RouterLink>
          </article>
        </div>
      </div>
    </section>

    <HolidayCta />
    <Footer />
  </main>
</template>

<style scoped>
.about-hero-image {
  border-radius: 50% 50% 0 0 / 35% 35% 0 0;
}
</style>