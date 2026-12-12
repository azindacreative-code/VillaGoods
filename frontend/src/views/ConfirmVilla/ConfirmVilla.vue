<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { CalendarDays, UsersRound } from '@lucide/vue'
import Navbar from '../../components/Navbar.vue'
import Footer from '../../components/Footer.vue'
import {
  createDashboardReservation,
  getDashboardApiErrorMessage,
  getDashboardSpecialPrices,
  getDashboardVilla,
  type PaymentMethod,
  type SpecialPrice,
  type Villa,
} from '../../service/AdminService/AdminDashboard'
import {
  buildPriceBreakdown,
  buildSpecialPriceMap,
  totalFromBreakdown,
} from '../../service/pricing'

const route = useRoute()
const villa = ref<Villa | null>(null)
const specialPrices = ref<SpecialPrice[]>([])
const isLoading = ref(true)
const loadError = ref('')
const submitError = ref('')
const isSubmitting = ref(false)
const guestName = ref('')
const guestEmail = ref('')
const guestPhone = ref('')
const notes = ref('')
const paymentMethod = ref<PaymentMethod>('BANK_TRANSFER')
let loadSequence = 0

const checkIn = computed(() => typeof route.params.checkIn === 'string' ? route.params.checkIn : '')
const checkOut = computed(() => typeof route.params.checkOut === 'string' ? route.params.checkOut : '')
const villaId = computed(() => typeof route.query.villaId === 'string' ? route.query.villaId : '')
const guestCount = computed(() => {
  const count = Number(route.query.guests)
  return Number.isInteger(count) && count > 0 ? count : 1
})
const hasValidDates = computed(() => {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/
  return datePattern.test(checkIn.value) && datePattern.test(checkOut.value) && checkOut.value > checkIn.value
})

function formatDate(value: string) {
  if (!hasValidDates.value) return 'Tanggal tidak valid'
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

const specialPriceMap = computed(() => buildSpecialPriceMap(specialPrices.value))
const priceBreakdown = computed(() =>
  buildPriceBreakdown(villa.value, checkIn.value, checkOut.value, specialPriceMap.value),
)
const nightCount = computed(() => priceBreakdown.value.reduce((total, row) => total + row.count, 0))
const totalPrice = computed(() => totalFromBreakdown(priceBreakdown.value))
const specialNightCount = computed(() =>
  priceBreakdown.value.filter((row) => row.source === 'SPECIAL').reduce((total, row) => total + row.count, 0),
)
const canSubmit = computed(() =>
  Boolean(villa.value && hasValidDates.value && nightCount.value > 0 && totalPrice.value > 0 && guestCount.value <= villa.value.guests),
)

function formatCurrency(value: number) {
  return `Rp ${value.toLocaleString('id-ID')}`
}

const paymentMethodLabels: Record<PaymentMethod, string> = {
  BANK_TRANSFER: 'Transfer bank',
  QRIS: 'QRIS',
  E_WALLET: 'E-wallet',
  CASH: 'Bayar di tempat',
}

async function submitReservation() {
  if (!villa.value || !canSubmit.value || isSubmitting.value) return

  const phone = import.meta.env.VITE_PHONE?.replace(/\D/g, '')
  if (!phone) {
    submitError.value = 'Nomor WhatsApp belum dikonfigurasi. Silakan hubungi admin melalui halaman kontak.'
    return
  }

  submitError.value = ''
  isSubmitting.value = true

  try {
    const reservation = await createDashboardReservation({
      villaId: villa.value.id,
      name: guestName.value.trim(),
      email: guestEmail.value.trim(),
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      phoneNum: guestPhone.value.trim(),
      guestCount: guestCount.value,
      ...(notes.value.trim() ? { notes: notes.value.trim() } : {}),
      paymentMethod: paymentMethod.value,
    })

    const message = [
      'Halo Admin, saya ingin booking villa.',
      '(jangan ubah data apapun di sini!!)',
      '',
      '*DATA BOOKING*',
      `id: ${reservation.id}`,
      `Villa: ${villa.value.name}`,
      `Check-in: ${formatDate(checkIn.value)}`,
      `Check-out: ${formatDate(checkOut.value)}`,
      `Lama menginap: ${nightCount.value} malam`,
      `Jumlah tamu: ${guestCount.value} orang`,
      '',
      '*DATA PEMESAN*',
      `Nama: ${guestName.value.trim()}`,
      `No. WhatsApp: ${guestPhone.value.trim()}`,
      '',
      '*HARGA & PEMBAYARAN*',
      'Rincian harga per malam:',
      ...priceBreakdown.value.map((row) => `${row.label} (${row.count} malam x ${formatCurrency(row.price)}): ${formatCurrency(row.count * row.price)}`),
      `Estimasi total: ${formatCurrency(reservation.estimateTotal)}`,
      `Metode pembayaran: ${paymentMethodLabels[paymentMethod.value]}`,
      '',
      `Catatan: ${notes.value.trim() || '-'}`,
      '',
      'Mohon info ketersediaan dan langkah pembayarannya. Terima kasih 🙏',
    ].join('\n')

    window.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
  } catch (error) {
    submitError.value = await getDashboardApiErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}

watch(
  villaId,
  async (id) => {
    const currentSequence = ++loadSequence
    villa.value = null
    specialPrices.value = []
    loadError.value = ''
    isLoading.value = true

    if (!id) {
      loadError.value = 'Villa yang dipilih tidak ditemukan.'
      isLoading.value = false
      return
    }

    try {
      const [villaData, specialPriceData] = await Promise.all([
        getDashboardVilla(id),
        getDashboardSpecialPrices(id),
      ])
      if (currentSequence !== loadSequence) return
      villa.value = villaData
      specialPrices.value = specialPriceData
    } catch (error) {
      if (currentSequence !== loadSequence) return
      console.error('Gagal memuat villa untuk konfirmasi.', error)
      loadError.value = 'Informasi villa belum dapat dimuat. Silakan kembali dan coba lagi.'
    } finally {
      if (currentSequence === loadSequence) isLoading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <main class="min-h-screen bg-palette-perola text-[#292521]">
    <Navbar solid />
    <section class="mx-auto max-w-3xl px-4 pb-16 pt-28 sm:px-7 sm:pt-32">
      <div class="text-center">
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">VillaGoods</p>
        <h1 class="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Konfirmasi Perjalanan</h1>
        <p class="mt-3 text-sm text-[#788990]">Periksa kembali pilihan villa dan tanggal menginap Anda.</p>
      </div>

      <div v-if="isLoading" role="status" class="mt-8 rounded-2xl bg-palette-perola px-6 py-12 text-center text-sm text-[#788990] shadow-sm">
        Memuat informasi pemesanan...
      </div>
      <div v-else-if="loadError" role="alert" class="mt-8 rounded-2xl bg-[#f8e9e6] px-6 py-8 text-center text-sm text-[#a02f27]">
        {{ loadError }}
        <RouterLink to="/villa" class="mt-4 inline-block font-semibold underline">Kembali ke daftar villa</RouterLink>
      </div>
      <div v-else-if="villa" class="mt-8 overflow-hidden rounded-2xl border border-palette-bege-rose bg-palette-perola shadow-sm">
        <img v-if="villa.images[0]" :src="villa.images[0]" :alt="villa.name" class="h-56 w-full object-cover sm:h-72" />
        <div class="space-y-6 p-5 sm:p-8">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-[#a02f27]">Villa pilihan Anda</p>
              <h2 class="mt-1 font-serif text-2xl font-semibold">{{ villa.name }}</h2>
              <p class="mt-1 text-sm text-[#788990]">Bogor, Puncak</p>
            </div>
            <RouterLink :to="`/villa/${villa.id}`" class="text-sm font-medium text-[#a02f27] hover:underline">Ubah pilihan</RouterLink>
          </div>

          <div v-if="hasValidDates" class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl border border-palette-bege-rose p-4">
              <p class="text-xs text-[#788990]">Check-in</p>
              <p class="mt-2 flex items-center gap-2 text-sm font-semibold"><CalendarDays :size="16" /> {{ formatDate(checkIn) }}</p>
            </div>
            <div class="rounded-xl border border-palette-bege-rose p-4">
              <p class="text-xs text-[#788990]">Check-out</p>
              <p class="mt-2 flex items-center gap-2 text-sm font-semibold"><CalendarDays :size="16" /> {{ formatDate(checkOut) }}</p>
            </div>
          </div>
          <p v-else role="alert" class="rounded-lg bg-[#f8e9e6] p-4 text-sm text-[#a02f27]">Tanggal check-in atau check-out tidak valid.</p>

          <div class="flex items-center justify-between border-b border-palette-bege-rose pb-4 text-sm">
            <span class="flex items-center gap-2 text-[#62594f]"><UsersRound :size="16" /> {{ guestCount }} tamu</span>
            <span class="text-[#788990]">{{ nightCount }} malam</span>
          </div>
          <div class="flex items-center justify-between gap-4">
            <span class="text-sm font-medium">Estimasi harga</span>
            <span class="font-serif text-xl font-semibold">Rp {{ totalPrice.toLocaleString('id-ID') }}</span>
          </div>

          <p class="text-xs leading-5 text-[#788990]">Harga merupakan estimasi berdasarkan tarif weekday, Jumat, dan Sabtu. Jika tanggal menginap memiliki harga khusus, harga khusus tersebut yang dipakai. Tim kami akan membantu memeriksa ulang ketersediaan sebelum pemesanan dikonfirmasi.</p>

          <form class="space-y-6" @submit.prevent="submitReservation">
            <section class="space-y-4 border-t border-palette-bege-rose pt-5">
              <h3 class="font-semibold">Data pemesan</h3>
              <div class="grid gap-4 sm:grid-cols-2">
                <label class="text-sm font-medium text-[#51483f]">
                  Nama lengkap
                  <input v-model="guestName" required maxlength="150" autocomplete="name" class="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 font-normal outline-none transition focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/15" />
                </label>
                <label class="text-sm font-medium text-[#51483f]">
                  Email
                  <input v-model="guestEmail" required type="email" autocomplete="email" class="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 font-normal outline-none transition focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/15" />
                </label>
                <label class="text-sm font-medium text-[#51483f] sm:col-span-2">
                  No. WhatsApp
                  <input v-model="guestPhone" required type="tel" maxlength="30" autocomplete="tel" class="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 px-3 font-normal outline-none transition focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/15" />
                </label>
              </div>
              <label class="block text-sm font-medium text-[#51483f]">
                Catatan <span class="font-normal text-[#788990]">(opsional)</span>
                <textarea v-model="notes" rows="3" maxlength="1000" class="mt-1.5 w-full resize-y rounded-lg border border-stone-300 px-3 py-2 font-normal outline-none transition focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/15" placeholder="Permintaan khusus, jika ada"></textarea>
              </label>
            </section>

            <section class="space-y-4 border-t border-palette-bege-rose pt-5">
              <h3 class="font-semibold">Harga dan pembayaran</h3>
              <div class="rounded-xl bg-palette-perola p-4 text-sm">
                <p class="font-medium">Rincian harga per malam</p>
                <p class="mb-3 text-gray-400">Harga khusus otomatis menggantikan harga normal pada tanggal yang berlaku.</p>
                <div
                  v-for="row in priceBreakdown"
                  :key="row.key"
                  class="flex items-center justify-between gap-3 py-1.5"
                  :class="row.source === 'SPECIAL' ? 'rounded-md bg-palette-bege-rose px-2 text-palette-terracotta' : ''"
                >
                  <span :class="row.source === 'SPECIAL' ? '' : 'text-[#62594f]'">
                    <span v-if="row.source === 'SPECIAL'" class="mr-1 inline-flex rounded bg-palette-terracotta/20 px-1.5 py-0.5 text-[10px] font-semibold text-palette-terracotta">Spesial</span>
                    {{ row.label }} · {{ row.count }} malam
                  </span>
                  <span class="shrink-0 text-right">
                    <span class="font-semibold">{{ formatCurrency(row.count * row.price) }}</span>
                    <span class="block text-[11px] font-normal text-[#788990]">@ {{ formatCurrency(row.price) }}/malam</span>
                  </span>
                </div>
                <div v-if="specialNightCount" class="mt-2 flex items-center justify-between gap-3 border-t border-amber-200 pt-2 text-palette-terracotta">
                  <span>{{ specialNightCount }} malam menggunakan harga khusus</span>
                </div>
                <div class="mt-3 flex items-center justify-between gap-3 border-t border-palette-bege-rose pt-3">
                  <span class="font-medium">Estimasi total · {{ nightCount }} malam</span>
                  <span class="font-semibold text-[#a02f27]">{{ formatCurrency(totalPrice) }}</span>
                </div>
              </div>
              <label class="block text-sm font-medium text-[#51483f]">
                Metode pembayaran
                <select v-model="paymentMethod" required class="mt-1.5 min-h-11 w-full rounded-lg border border-stone-300 bg-palette-perola px-3 outline-none transition focus:border-[#a02f27] focus:ring-2 focus:ring-[#a02f27]/15">
                  <option value="BANK_TRANSFER">Transfer bank</option>
                  <option value="QRIS">QRIS</option>
                  <option value="E_WALLET">E-wallet</option>
                  <option value="CASH">Bayar di tempat</option>
                </select>
              </label>
            </section>

            <aside class="space-y-3 rounded-xl border border-[#e7c8c1] bg-[#fff9f7] p-4 text-sm leading-6 text-[#51483f]">
              <h3 class="font-semibold text-[#a02f27]">Prosedur survey</h3>
              <p class="font-medium">Survey setiap hari pukul 09.00–17.00 WIB.</p>
              <ul class="list-disc space-y-1 pl-5">
                <li>Survey boleh masuk ke dalam villa jika unit kosong. Jika sedang terisi tamu, survey hanya dilakukan dari luar ruangan, seperti halaman.</li>
                <li>Survey harus dikonfirmasi pada hari H pelaksanaan.</li>
                <li>Survey wajib didampingi penjaga villa.</li>
                <li>Waktu survey harus sesuai dengan waktu yang telah dikonfirmasi kepada admin.</li>
                <li>Batas waktu survey pukul 17.00 WIB. Mohon tidak survey di luar waktu yang ditentukan.</li>
              </ul>
              <p class="text-xs text-[#788990]">Terima kasih atas pengertiannya.</p>
            </aside>

            <p v-if="guestCount > (villa?.guests ?? 0)" role="alert" class="text-sm text-[#a02f27]">
              Jumlah tamu melebihi kapasitas villa (maksimal {{ villa?.guests }} orang).
            </p>
            <p v-if="submitError" role="alert" class="rounded-lg bg-[#f8e9e6] p-3 text-sm text-[#a02f27]">{{ submitError }}</p>
            <button type="submit" :disabled="!canSubmit || isSubmitting" class="flex min-h-12 w-full items-center justify-center rounded-lg bg-[#a02f27] px-4 text-sm font-semibold text-white transition hover:bg-[#81251f] disabled:cursor-not-allowed disabled:opacity-60">
              {{ isSubmitting ? 'Membuat reservasi...' : 'Hubungi Kami untuk Melanjutkan' }}
            </button>
            <p class="text-center text-xs text-[#788990]">Reservasi akan dibuat dengan status pending, dan jika lewat dari 30 menit reservasi di cancel otomatis oleh sistem, Setelah anda klik "Hubungi Kami Lebih Lanjut" Anda diarahkan ke WhatsApp Untuk lanjut ke pembayaran.</p>
          </form>
        </div>
      </div>
    </section>
    <Footer />
  </main>
</template>