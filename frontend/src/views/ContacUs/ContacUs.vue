<script setup lang="ts">
import {useSeoMeta, useHead} from "@unhead/vue"

const env = import.meta.env

useSeoMeta({
  title: 'ContacUs | VillaGoods',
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


import { onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Check, ChevronDown, Mail, MessageCircle } from '@lucide/vue'
import Footer from '../../components/Footer.vue'
import HolidayCta from '../../components/HolidayCta.vue'
import Navbar from '../../components/Navbar.vue'

type Country = {
  name: string
  code: string
  flag: string
}

const countries: Country[] = [
  { name: 'Indonesia', code: '+62', flag: 'id' },
  { name: 'Singapore', code: '+65', flag: 'sg' },
  { name: 'Malaysia', code: '+60', flag: 'my' },
  { name: 'Australia', code: '+61', flag: 'au' },
  { name: 'Japan', code: '+81', flag: 'jp' },
  { name: 'United Kingdom', code: '+44', flag: 'gb' },
  { name: 'France', code: '+33', flag: 'fr' },
  { name: 'Germany', code: '+49', flag: 'de' },
  { name: 'Italy', code: '+39', flag: 'it' },
  { name: 'Netherlands', code: '+31', flag: 'nl' },
  { name: 'United States', code: '+1', flag: 'us' },
]

const EmailFormSubmit = 'example@email.com'
const route = useRoute()
const selectedCountry = ref(countries[0])
const isCountryMenuOpen = ref(false)
const countryMenu = ref<HTMLElement | null>(null)
const fullName = ref('')
const email = ref('')
const phoneNumber = ref('')
const message = ref('')
const isSubmitting = ref(false)
const formError = ref('')
const formSuccess = ref('')

watch(
  () => route.query.email,
  (routeEmail) => {
    if (typeof routeEmail === 'string') email.value = routeEmail
  },
  { immediate: true },
)

const countriesByCodeLength = [...countries].sort((a, b) => b.code.length - a.code.length)

function sanitizePhoneNumber(rawValue: string): string {
  const trimmed = rawValue.trim()
  const hasIntlPrefix = trimmed.startsWith('+') || trimmed.startsWith('00')
  let digits = trimmed.replace(/\D/g, '')

  if (hasIntlPrefix) {
    if (trimmed.startsWith('00')) {
      digits = digits.replace(/^00+/, '')
    }
    const matchedCountry = countriesByCodeLength.find((country) =>
      digits.startsWith(country.code.slice(1)),
    )
    if (matchedCountry) {
      selectedCountry.value = matchedCountry
      digits = digits.slice(matchedCountry.code.length - 1)
    }
  } else {
    const selectedCodeDigits = selectedCountry.value.code.slice(1)
    const shouldStripSelectedCode =
      digits.startsWith(selectedCodeDigits) &&
      (selectedCodeDigits === '62' || digits.length > 9)

    if (shouldStripSelectedCode) {
      digits = digits.slice(selectedCodeDigits.length)
    }
  }

  return digits.replace(/^0+/, '').slice(0, 15)
}

function handlePhoneInput(event: Event) {
  const target = event.target as HTMLInputElement
  const sanitized = sanitizePhoneNumber(target.value)
  phoneNumber.value = sanitized
  if (target.value !== sanitized) {
    target.value = sanitized
  }
}

function selectCountry(country: Country) {
  selectedCountry.value = country
  isCountryMenuOpen.value = false
  if (phoneNumber.value) {
    phoneNumber.value = sanitizePhoneNumber(phoneNumber.value)
  }
}

function closeCountryMenu(event: MouseEvent) {
  if (!countryMenu.value?.contains(event.target as Node)) {
    isCountryMenuOpen.value = false
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') isCountryMenuOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', closeCountryMenu)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeCountryMenu)
  window.removeEventListener('keydown', handleKeydown)
})

async function submitMessage() {
  formError.value = ''
  formSuccess.value = ''
  phoneNumber.value = sanitizePhoneNumber(phoneNumber.value)

  if (!/^\d{6,15}$/.test(phoneNumber.value)) {
    formError.value = 'Nomor telepon harus berupa 6–15 digit angka tanpa awalan 0 atau kode negara.'
    return
  }

  isSubmitting.value = true

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${EmailFormSubmit}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: fullName.value,
        email: email.value,
        phone: `${selectedCountry.value.code} ${phoneNumber.value}`,
        message: message.value,
        _subject: `Pesan baru dari ${fullName.value} - Villa Goods`,
      }),
    })
    const result = await response.json() as { success?: boolean | string; message?: string }

    if (!response.ok || result.success === false || result.success === 'false') {
      throw new Error(result.message || 'Pesan belum berhasil dikirim. Silakan coba lagi.')
    }

    formSuccess.value = 'Terima kasih! Pesan Anda berhasil dikirim.'
    fullName.value = ''
    email.value = ''
    phoneNumber.value = ''
    message.value = ''
  } catch (error) {
    formError.value = error instanceof Error
      ? error.message
      : 'Terjadi kesalahan saat mengirim pesan. Silakan coba lagi.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="bg-palette-perola text-[#292521]">
    <Navbar solid />

    <section class="contact-heading-section bg-[#f1f1f1] px-5 pb-16 pt-32 sm:px-8 sm:pb-20 sm:pt-36">
      <div class="mx-auto max-w-7xl">
        <p class="text-[11px] font-semibold text-[#a02f27]">Your Villa, Managed Properly.</p>
        <h1 class="contact-hero-title mt-2 font-serif text-4xl font-semibold leading-tight text-black sm:text-5xl">Hubungi Tim Kami</h1>
        <p class="mt-3 max-w-lg text-sm leading-6 text-[#788990] sm:text-base">
          Kami bantu Anda memilih villa yang pas, mengatur transportasi, hingga menyiapkan kedatangan Anda.
        </p>
        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href="https://wa.me/6285717142593"
            target="_blank"
            rel="noreferrer"
            class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#a02f27] px-6 text-sm font-semibold text-white transition hover:bg-[#81251f]"
          >
            <MessageCircle :size="17" /> WhatsApp Our Team
          </a>
          <a
            href="#contact-form"
            class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-stone-300 px-6 text-sm font-semibold text-[#292521] transition hover:border-[#a02f27] hover:text-[#a02f27]"
          >
            <Mail :size="17" /> Send a Message
          </a>
        </div>
      </div>
    </section>

    <section class="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10">
      <aside class="pt-1">
        <h2 class="font-serif text-2xl font-semibold text-[#a02f27]">Fastest ways to reach us</h2>
        <a
          href="https://wa.me/6285717142593"
          target="_blank"
          rel="noreferrer"
          class="mt-5 flex max-w-md items-center gap-3 rounded-lg bg-[#20c65a] px-4 py-3 text-white transition hover:bg-[#16ad4c]"
        >
          <span class="contact-whatsapp-icon grid h-10 w-10 place-items-center rounded-xl bg-palette-perola/25"><MessageCircle :size="23" /></span>
          <span>
            <span class="block text-xs font-medium">WhatsApp</span>
            <span class="block text-sm font-semibold">+62 857 171 425 93</span>
          </span>
        </a>

        <div class="mt-6">
          <h3 class="text-sm font-semibold text-[#a02f27]">How Can We Assist You?</h3>
          <ul class="mt-3 space-y-2.5 text-sm text-[#62594f]">
            <li v-for="topic in ['General Inquiries', 'Booking Assistance', 'Special Requests', 'Accommodation Information', 'Guest Support', 'Other Inquiries']" :key="topic" class="flex items-center gap-2">
              <span class="grid h-4 w-4 place-items-center rounded-full bg-[#a02f27]/20 text-[#a02f27]"><Check :size="11" :stroke-width="3" /></span>
              {{ topic }}
            </li>
          </ul>
        </div>

        <div class="mt-6">
          <h3 class="text-sm font-semibold text-[#a02f27]">Have common Question ?</h3>
          <a href="/#faq" class="mt-4 flex min-h-11 max-w-md items-center justify-center rounded-lg bg-[#a02f27] px-5 text-sm font-semibold text-white transition hover:bg-[#81251f]">
            FAQ's
          </a>
        </div>

        <div class="mt-6">
          <h3 class="text-sm font-semibold text-[#a02f27]">We Have Social Media</h3>
          <div class="mt-4 flex items-center gap-3">
            <a href="https://www.facebook.com/share/1JT9cFXugt" target="_blank" rel="noreferrer" aria-label="Facebook" class="grid h-9 w-9 place-items-center rounded-lg border border-palette-bege-rose transition hover:border-[#a02f27]">
              <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/facebook.svg" alt="" width="15" height="15" loading="lazy" class="opacity-75 contact-social-icon" />
            </a>
            <a href="https://www.tiktok.com/@villapuncak_bogor" target="_blank" rel="noreferrer" aria-label="Tiktok" class="grid h-9 w-9 place-items-center rounded-lg border border-palette-bege-rose transition hover:border-[#a02f27]">
              <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/tiktok.svg" alt="" width="15" height="15" loading="lazy" class="opacity-75 contact-social-icon" />
            </a>
            <a href="https://www.instagram.com/villagoods" target="_blank" rel="noreferrer" aria-label="Instagram" class="grid h-9 w-9 place-items-center rounded-lg border border-palette-bege-rose transition hover:border-[#a02f27]">
              <img src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/instagram.svg" alt="" width="15" height="15" loading="lazy" class="opacity-75 contact-social-icon" />
            </a>
          </div>
        </div>
      </aside>

      <form
        id="contact-form"
        class="rounded-2xl border border-palette-bege-rose bg-palette-perola px-6 py-7 sm:px-8 sm:py-8"
        @submit.prevent="submitMessage"
      >
        <h2 class="text-xl font-semibold text-[#292521]">How Can We Help?</h2>
        <p class="mt-2 max-w-lg text-sm leading-5 text-[#788990]">
          Have a question or need assistance with your booking? Send us a message, and our team will get back to you shortly.
        </p>

        <div class="mt-5 space-y-3">
          <label for="contact-name" class="block text-sm font-medium text-[#403a33]">Full Name</label>
          <input
            id="contact-name"
            v-model="fullName"
            type="text"
            name="name"
            autocomplete="name"
            required
            placeholder="John Doe"
            class="h-11 w-full rounded-lg border border-stone-300 px-4 text-sm outline-none transition placeholder:text-[#788990] focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/10"
          />

          <label for="contact-email" class="block text-sm font-medium text-[#403a33]">Email</label>
          <input
            id="contact-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            placeholder="jhondoe@example.com"
            class="h-11 w-full rounded-lg border border-stone-300 px-4 text-sm outline-none transition placeholder:text-[#788990] focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/10"
          />

          <label for="contact-phone" class="block text-sm font-medium text-[#403a33]">Phone Number</label>
          <div class="grid grid-cols-[116px_1fr] gap-2">
            <div ref="countryMenu" class="relative">
              <button
                type="button"
                aria-label="Pilih kode negara"
                aria-haspopup="listbox"
                :aria-expanded="isCountryMenuOpen"
                class="flex h-11 w-full items-center justify-between gap-1 rounded-lg border border-stone-300 px-3 text-sm transition hover:border-[#a02f27] focus:border-[#a02f27] focus:outline-none"
                @click.stop="isCountryMenuOpen = !isCountryMenuOpen"
              >
                <span class="flex min-w-0 items-center gap-1.5">
                  <img :src="`https://flagcdn.com/w40/${selectedCountry.flag}.png`" :alt="`${selectedCountry.name} flag`" width="18" height="14" class="shrink-0 rounded-sm object-cover" />
                  <span>{{ selectedCountry.code }}</span>
                </span>
                <ChevronDown :size="15" class="shrink-0 text-[#788990]" />
              </button>
              <ul
                v-if="isCountryMenuOpen"
                role="listbox"
                aria-label="Pilih negara"
                class="absolute left-0 top-[calc(100%+6px)] z-20 max-h-60 w-64 overflow-y-auto rounded-xl border border-palette-bege-rose bg-palette-perola p-1.5 shadow-xl"
              >
                <li v-for="country in countries" :key="country.flag" role="option" :aria-selected="selectedCountry.code === country.code">
                  <button
                    type="button"
                    class="flex min-h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm transition hover:bg-palette-perola"
                    @click="selectCountry(country)"
                  >
                    <img :src="`https://flagcdn.com/w40/${country.flag}.png`" :alt="`${country.name} flag`" width="20" height="15" class="rounded-sm object-cover" />
                    <span class="flex-1">{{ country.name }}</span>
                    <span class="text-[#788990]">{{ country.code }}</span>
                  </button>
                </li>
              </ul>
            </div>
            <input
              id="contact-phone"
              :value="phoneNumber"
              type="tel"
              inputmode="numeric"
              pattern="[0-9]{6,15}"
              maxlength="20"
              name="phone"
              autocomplete="tel-national"
              required
              placeholder="81234567890"
              class="h-11 min-w-0 rounded-lg border border-stone-300 px-4 text-sm outline-none transition placeholder:text-[#788990] focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/10"
              @input="handlePhoneInput"
            />
          </div>

          <label for="contact-message" class="block text-sm font-medium text-[#403a33]">Message</label>
          <textarea
            id="contact-message"
            v-model="message"
            name="message"
            required
            rows="5"
            placeholder="Tell us how we can help ..."
            class="w-full resize-y rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition placeholder:text-[#788990] focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/10"
          />
        </div>

        <p class="mt-1 text-[11px] text-[#788990]">This message will be sent to our email.</p>
        <p v-if="formError" role="alert" class="mt-3 text-sm text-[#a02f27]">{{ formError }}</p>
        <p v-if="formSuccess" role="status" class="mt-3 text-sm text-palette-verde-claro">{{ formSuccess }}</p>

        <div class="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="reset"
            class="min-h-11 rounded-lg border border-palette-bege-rose px-6 text-sm font-medium transition hover:bg-palette-perola"
            @click="fullName = ''; email = ''; phoneNumber = ''; message = ''; formError = ''; formSuccess = ''"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#a02f27] px-7 text-sm font-semibold text-white transition hover:bg-[#81251f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span v-if="isSubmitting" class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            <Mail v-else :size="16" />
            {{ isSubmitting ? 'Sending...' : 'Send Message' }}
          </button>
        </div>
      </form>
    </section>

    <HolidayCta />
    <Footer />
  </main>
</template>