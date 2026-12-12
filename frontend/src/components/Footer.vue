<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { MapPin, Phone, Mail } from '@lucide/vue'
import { z } from 'zod'

const year = new Date().getFullYear()
const router = useRouter()
const footerEmail = ref('')
const emailError = ref('')
const emailSchema = z.string().trim().email('Masukkan alamat email yang valid.')

function openContactWithEmail() {
  const result = emailSchema.safeParse(footerEmail.value)
  if (!result.success) {
    emailError.value = result.error.issues[0]?.message ?? 'Masukkan alamat email yang valid.'
    return
  }

  emailError.value = ''
  router.push({ path: '/contac', query: { email: result.data } })
}
</script>

<template>
  <footer id="footer" class="bg-white">
    <div class="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:px-10 lg:py-16">
      <div>
        <RouterLink to="/" class="inline-flex items-center gap-3">
          <img src="../assets/images/logo.png" alt="">
        </RouterLink>
        <p class="mt-5 max-w-xs text-sm leading-6 text-stone-500">Temukan villa terbaik untuk momen liburan yang lebih hangat, nyaman, dan berkesan.</p>
        <div class="mt-5 flex items-center gap-2">
          <a href="https://www.instagram.com/villagoods" target="_blank" rel="noreferrer" aria-label="Instagram" class="grid h-9 w-9 place-items-center rounded-full border border-stone-200 transition hover:border-[#a02f27] hover:bg-[#a02f27]/5">
            <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/instagram.svg" alt="" width="15" height="15" loading="lazy" class="opacity-70 dark-social-icon" />
          </a>
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" class="grid h-9 w-9 place-items-center rounded-full border border-stone-200 transition hover:border-[#a02f27] hover:bg-[#a02f27]/5">
            <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/facebook.svg" alt="" width="15" height="15" loading="lazy" class="opacity-70 dark-social-icon" />
          </a>
          <a href="" target="_blank" rel="noreferrer" aria-label="Tiktok" class="grid h-9 w-9 place-items-center rounded-full border border-stone-200 transition hover:border-[#a02f27] hover:bg-[#a02f27]/5">
            <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/tiktok.svg" alt="" width="15" height="15" loading="lazy" class="opacity-70 dark-social-icon" />
          </a>
        </div>
      </div>

      <div>
        <h2 class="text-sm font-semibold text-stone-900">Jelajahi</h2>
        <ul class="mt-4 space-y-3 text-sm text-stone-500">
          <li><RouterLink to="/villa" class="hover:text-[#a02f27]">Pilihan Villa</RouterLink></li>
          <li><RouterLink to="/about" class="hover:text-[#a02f27]">Tentang Kami</RouterLink></li>
          <li><RouterLink to="/contac" class="hover:text-[#a02f27]">Kontak Kami</RouterLink></li>
        </ul>
      </div>

      <div>
        <h2 class="text-sm font-semibold text-stone-900">Hubungi Kami</h2>
        <ul class="mt-4 space-y-3 text-sm text-stone-500">
          <li class="flex items-center gap-2"><Phone :size="15" /> +62 857 171 42593</li>
          <li class="flex items-center gap-2"><Mail :size="15" /> villagoods06@gmail.com</li>
          <li class="flex items-start gap-2"><MapPin :size="15" class="mt-0.5 shrink-0" /> Bogor, Jawa Barat, Indonesia</li>
        </ul>
      </div>

      <div>
        <h2 class="text-sm font-semibold text-stone-900">Ada pertanyaan lain ?</h2>
        <p class="mt-3 text-sm leading-6 text-stone-500">Pertanyaan anda akan di kirim ke email admin dan akan segera di balas.</p>
        <form class="mt-4" novalidate @submit.prevent="openContactWithEmail">
          <label for="footer-email" class="sr-only">Alamat email</label>
          <div class="flex rounded-lg border border-stone-300 p-1 focus-within:border-[#a02f27]">
            <input
              id="footer-email"
              v-model="footerEmail"
              type="email"
              autocomplete="email"
              placeholder="Email kamu"
              :aria-invalid="Boolean(emailError)"
              :aria-describedby="emailError ? 'footer-email-error' : undefined"
              class="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              @input="emailError = ''"
            />
            <button type="submit" class="rounded-md bg-[#a02f27] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#81251f]">Ask</button>
          </div>
          <p v-if="emailError" id="footer-email-error" role="alert" class="mt-2 text-xs text-red-700">{{ emailError }}</p>
        </form>
      </div>
    </div>
    <div class="border-t border-stone-100">
      <div class="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <p>© {{ year }} Villa Goods. All rights reserved.</p>
        <p>Dibuat untuk liburan yang lebih berkesan.</p>
      </div>
    </div>
  </footer>
</template>
