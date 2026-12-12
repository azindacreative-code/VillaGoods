<script setup lang="ts">
import { ArrowRight, Phone } from '@lucide/vue'
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="relative isolate overflow-hidden bg-[#982f27] px-5 py-20 text-center text-white sm:px-8 sm:py-24">
    <div class="absolute -left-24 -top-32 -z-10 h-80 w-80 rounded-full bg-[#c26555]/20 blur-3xl" />
    <div class="absolute -bottom-40 -right-20 -z-10 h-96 w-96 rounded-full bg-[#601e1a]/30 blur-3xl" />
    <div v-animateonscroll="{ enterClass: 'home-reveal' }" class="mx-auto max-w-2xl">
      <p class="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#f3c3a9]">Mulai sekarang</p>
      <h2 class="mt-4 font-serif text-3xl font-semibold sm:text-4xl md:text-5xl">Siap Untuk Liburan?</h2>
      <p class="mx-auto mt-4 max-w-lg text-sm leading-6 text-white/75 sm:text-base">Ciptakan momen indah dan dapatkan penawaran terbaik untuk villa impian Anda di Villa Goods.</p>
      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <a href="https://wa.me/6285717142593" target="_blank" rel="noreferrer" class="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400">
          WhatsApp <Phone :size="16" />
        </a>
        <RouterLink to="/villa#villas" class="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-[#982f27]">
          Lihat Villa <ArrowRight :size="16" />
        </RouterLink>
      </div>
    </div>
  </section>
</template>
