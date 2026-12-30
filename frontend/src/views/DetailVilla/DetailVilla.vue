<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRoute, useRouter } from "vue-router";
import {
  Bath,
  BedDouble,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  UsersRound,
  X,
} from "@lucide/vue";
import Navbar from "../../components/Navbar.vue";
import Footer from "../../components/Footer.vue";
import HolidayCta from "../../components/HolidayCta.vue";
import {
  getDashboardBlockedDates,
  getDashboardSpecialPrices,
  getDashboardVilla,
  getVillaRatings,
  createVillaRating,
  type BlockedDate,
  type SpecialPrice,
  type Villa,
  type VillaRatingSummary,
} from "../../service/AdminService/AdminDashboard";
import {
  buildPriceBreakdown,
  buildSpecialPriceMap,
  dateFromKey,
  dateKey,
  formatCompactPrice,
  formatShortDate,
  normalPriceForDate,
  rateForDate,
  totalFromBreakdown,
} from "../../service/pricing";
import { resolveFacility } from "../../service/facilities";

const route = useRoute();
const router = useRouter();
const villa = ref<Villa | null>(null);
const ratingSummary = ref<VillaRatingSummary | null>(null);
const ratingValue = ref(5);
const reviewName = ref("");
const reviewText = ref("");
const ratingSubmitting = ref(false);
const ratingError = ref("");
const ratingSuccess = ref("");
const ratingLoadError = ref("");
const blockedDates = ref<BlockedDate[]>([]);
const specialPrices = ref<SpecialPrice[]>([]);
const isLoading = ref(true);
const loadError = ref("");
const selectedStart = ref("");
const selectedEnd = ref("");
const guests = ref(1);
const dateError = ref("");
const visibleMonth = ref(monthStart(new Date()));
const activeImageIndex = ref<number | null>(null);
// Fokus maksimal 10 foto; grid hero tetap menggunakan lima foto pertama.
const focusImages = computed(() => villa.value?.images.slice(0, 10) ?? []);
// Ubah ke false jika ingin menampilkan nama fasilitas persis seperti di database.
const useNormalizedFacilityLabel = true;
const resolvedFacilities = computed(() =>
  (villa.value?.facilities ?? []).map((facility) =>
    resolveFacility(facility, { useNormalizedLabel: useNormalizedFacilityLabel }),
  ),
);
const currentTime = ref(Date.now());
let clockTimer: ReturnType<typeof setInterval> | undefined;
let loadSequence = 0;
let villaMap: L.Map | undefined;
const villaMapElement = ref<HTMLElement | null>(null);

// ---- Image viewer: desktop (klik + geser) vs mobile/tablet (geser saja) ----
const DESKTOP_QUERY = "(min-width: 1024px)";
const SWIPE_LOCK_DISTANCE = 8; // px sebelum arah gerakan dikunci (horizontal/vertikal)
const SWIPE_THRESHOLD = 60; // px minimum geser untuk pindah foto
const SLIDE_DURATION = 180; // ms

const isDesktop = ref(false);
const dragX = ref(0);
const isDragging = ref(false);
const isSliding = ref(false);
let desktopQuery: MediaQueryList | undefined;
let activePointerId: number | null = null;
let startX = 0;
let startY = 0;
let dragAxis: "x" | "y" | null = null;
let didDrag = false;
let slideTimer: ReturnType<typeof setTimeout> | undefined;

type CalendarCell = {
  key: string;
  day: number | null;
  date: string;
  blocked: boolean;
  past: boolean;
  price: number;
  isSpecial: boolean;
};

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function blockedRange(date: BlockedDate) {
  return {
    start: date.startDate.slice(0, 10),
    end: date.endDate.slice(0, 10),
  };
}

function isBlockedDate(key: string) {
  return blockedDates.value.some((date) => {
    const range = blockedRange(date);
    return key >= range.start && key < range.end;
  });
}

function hasBlockedOverlap(start: string, end: string) {
  return blockedDates.value.some((date) => {
    const range = blockedRange(date);
    return range.start < end && range.end > start;
  });
}

function formatCurrency(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function formatDate(key: string) {
  if (!key) return "Pilih tanggal";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dateFromKey(key));
}

const todayKey = dateKey(new Date());
const specialPriceMap = computed(() =>
  buildSpecialPriceMap(specialPrices.value),
);
const isOpen = computed(() => {
  const date = new Date(currentTime.value);
  const minutes = date.getHours() * 60 + date.getMinutes();
  return minutes >= 9 * 60 && minutes < 23 * 60;
});
const canGoToPreviousMonth = computed(
  () => visibleMonth.value > monthStart(new Date()),
);
const calendarMonths = computed(() => {
  const baseMonth = visibleMonth.value;

  return [0, 1].map((offset) => {
    const month = new Date(
      baseMonth.getFullYear(),
      baseMonth.getMonth() + offset,
      1,
    );
    const firstWeekday = (month.getDay() + 6) % 7;
    const dayCount = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0,
    ).getDate();
    const slotCount = Math.ceil((firstWeekday + dayCount) / 7) * 7;
    const cells: CalendarCell[] = Array.from(
      { length: slotCount },
      (_, index) => {
        const day = index - firstWeekday + 1;
        if (day < 1 || day > dayCount) {
          return {
            key: `empty-${offset}-${index}`,
            day: null,
            date: "",
            blocked: false,
            past: false,
            price: 0,
            isSpecial: false,
          };
        }

        const date = dateKey(
          new Date(month.getFullYear(), month.getMonth(), day),
        );
        const rate = rateForDate(villa.value, date, specialPriceMap.value);
        return {
          key: date,
          day,
          date,
          blocked: isBlockedDate(date),
          past: date < todayKey,
          price: rate.price,
          isSpecial: rate.source === "SPECIAL",
        };
      },
    );

    return {
      title: new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
      }).format(month),
      cells,
    };
  });
});
const weekdayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const guestOptions = computed(() =>
  Array.from(
    { length: Math.max(1, villa.value?.guests ?? 1) },
    (_, index) => index + 1,
  ),
);

function selectDate(date: string) {
  if (date < todayKey || isBlockedDate(date)) return;

  if (
    !selectedStart.value ||
    selectedEnd.value ||
    date <= selectedStart.value
  ) {
    selectedStart.value = date;
    selectedEnd.value = "";
    dateError.value = "";
    return;
  }

  if (hasBlockedOverlap(selectedStart.value, date)) {
    dateError.value =
      "Rentang tanggal tersebut melewati tanggal yang tidak tersedia.";
    return;
  }

  selectedEnd.value = date;
  dateError.value = "";
}

function shiftCalendar(months: number) {
  visibleMonth.value = new Date(
    visibleMonth.value.getFullYear(),
    visibleMonth.value.getMonth() + months,
    1,
  );
}

function scrollToAvailability() {
  document
    .getElementById("availability")
    ?.scrollIntoView({ behavior: "smooth" });
}

const priceBreakdown = computed(() =>
  buildPriceBreakdown(
    villa.value,
    selectedStart.value,
    selectedEnd.value,
    specialPriceMap.value,
  ),
);
const nights = computed(() =>
  priceBreakdown.value.reduce((total, row) => total + row.count, 0),
);
const totalPrice = computed(() => totalFromBreakdown(priceBreakdown.value));
const specialTotal = computed(() =>
  priceBreakdown.value
    .filter((row) => row.source === "SPECIAL")
    .reduce((total, row) => total + row.count * row.price, 0),
);
const normalTotal = computed(() => totalPrice.value - specialTotal.value);
const specialDatesInRange = computed(() =>
  priceBreakdown.value
    .filter((row) => row.source === "SPECIAL")
    .flatMap((row) => row.dates),
);
const displayNightlyPrice = computed(() => {
  // Harga utama di section booking tetap menampilkan harga normal villa.
  const weekdayPrice =
    villa.value?.prices.find((price) => price.dayType === "WEEKDAY")?.price ??
    0;
  return selectedStart.value
    ? normalPriceForDate(villa.value, selectedStart.value)
    : weekdayPrice;
});
const upcomingSpecialPrices = computed(() =>
  specialPrices.value
    .filter((specialPrice) => specialPrice.date.slice(0, 10) >= todayKey)
    .slice(0, 6),
);

const displayedRating = computed(() =>
  ratingSummary.value?.averageRating ?? villa.value?.averageRating ?? 5,
);
const displayedReviewCount = computed(() =>
  ratingSummary.value?.totalReviews ?? villa.value?.totalReviews ?? 0,
);

const guestKeyStorageKey = "villagoods.rating.guest-key";
function getGuestRatingKey() {
  try {
    const existing = window.localStorage.getItem(guestKeyStorageKey);
    if (existing) return existing;
    const generated = window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(guestKeyStorageKey, generated);
    return generated;
  } catch {
    return undefined;
  }
}

async function submitVillaRating() {
  if (!villa.value || ratingSubmitting.value) return;
  ratingError.value = "";
  ratingSuccess.value = "";
  ratingSubmitting.value = true;
  try {
    const result = await createVillaRating(villa.value.id, {
      rating: ratingValue.value,
      ...(reviewName.value.trim() ? { name: reviewName.value.trim() } : {}),
      ...(reviewText.value.trim() ? { review: reviewText.value.trim() } : {}),
      ...(getGuestRatingKey() ? { guestKey: getGuestRatingKey() } : {}),
    });
    const oldReviews = ratingSummary.value?.ratings ?? [];
    ratingSummary.value = {
      averageRating: result.averageRating,
      totalReviews: result.totalReviews,
      distribution: result.distribution,
      ratings: [result.rating, ...oldReviews],
    };
    ratingSuccess.value = "Terima kasih! Rating Anda berhasil dikirim.";
    reviewName.value = "";
    reviewText.value = "";
  } catch (error) {
    const message = await getRatingErrorMessage(error);
    ratingError.value = message;
  } finally {
    ratingSubmitting.value = false;
  }
}

async function getRatingErrorMessage(error: unknown) {
  if (error instanceof Error && "response" in error) {
    const response = (error as { response?: Response }).response;
    const body = await response?.clone().json().catch(() => null) as { message?: unknown } | null;
    if (typeof body?.message === "string") return body.message;
  }
  return "Rating belum dapat dikirim. Silakan coba kembali.";
}

function formatReviewDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

function bookVilla() {
  if (
    !villa.value ||
    !selectedStart.value ||
    !selectedEnd.value ||
    !nights.value
  )
    return;

  void router.push({
    name: "confirm-villa",
    params: { checkIn: selectedStart.value, checkOut: selectedEnd.value },
    query: { villaId: villa.value.id, guests: String(guests.value) },
  });
}

function resetSwipeState() {
  if (slideTimer) clearTimeout(slideTimer);
  slideTimer = undefined;
  activePointerId = null;
  dragAxis = null;
  dragX.value = 0;
  isDragging.value = false;
  isSliding.value = false;
}

function closeImageViewer() {
  activeImageIndex.value = null;
  resetSwipeState();
}

function showNextImage() {
  const total = focusImages.value.length;
  if (activeImageIndex.value === null || total < 2) return;
  activeImageIndex.value = (activeImageIndex.value + 1) % total;
}

function showPreviousImage() {
  const total = focusImages.value.length;
  if (activeImageIndex.value === null || total < 2) return;
  activeImageIndex.value = (activeImageIndex.value - 1 + total) % total;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") closeImageViewer();
  if (activeImageIndex.value === null || !villa.value?.images.length) return;

  if (event.key === "ArrowRight") {
    showNextImage();
  } else if (event.key === "ArrowLeft") {
    showPreviousImage();
  }
}

// Geser keluar -> ganti foto -> foto baru masuk dari sisi berlawanan.
// direction: 1 = foto berikutnya (geser ke kiri), -1 = foto sebelumnya (geser ke kanan)
function commitSwipe(direction: 1 | -1) {
  const width = window.innerWidth;
  isSliding.value = true;
  dragX.value = -direction * width;

  slideTimer = setTimeout(() => {
    isDragging.value = true; // matikan transisi saat reposisi
    if (direction === 1) showNextImage();
    else showPreviousImage();
    dragX.value = direction * width;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        isDragging.value = false;
        dragX.value = 0;
        slideTimer = setTimeout(() => {
          isSliding.value = false;
        }, SLIDE_DURATION);
      });
    });
  }, SLIDE_DURATION);
}

function onPointerDown(event: PointerEvent) {
  if (!event.isPrimary || isSliding.value) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if ((villa.value?.images.length ?? 0) < 2) return;
  if ((event.target as HTMLElement | null)?.closest("button")) return;

  activePointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  dragAxis = null;
  didDrag = false;
}

function onPointerMove(event: PointerEvent) {
  if (activePointerId !== event.pointerId) return;

  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  if (!dragAxis) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_LOCK_DISTANCE) return;
    dragAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (dragAxis === "x") {
      isDragging.value = true;
      didDrag = true;
    }
  }

  if (dragAxis === "x") dragX.value = dx;
}

function onPointerEnd(event: PointerEvent) {
  if (activePointerId !== event.pointerId) return;

  const dx = dragX.value;
  const wasHorizontalDrag = dragAxis === "x";
  activePointerId = null;
  dragAxis = null;
  isDragging.value = false;

  if (!wasHorizontalDrag) return;

  if (event.type !== "pointercancel" && Math.abs(dx) >= SWIPE_THRESHOLD) {
    commitSwipe(dx < 0 ? 1 : -1);
  } else {
    dragX.value = 0;
  }
}

function onViewerBackdropClick() {
  // Abaikan "click" yang muncul setelah geser
  if (didDrag) {
    didDrag = false;
    return;
  }
  closeImageViewer();
}

watch(
  () => route.params.id,
  async (id) => {
    const currentSequence = ++loadSequence;
    isLoading.value = true;
    loadError.value = "";
    villa.value = null;
    blockedDates.value = [];
    specialPrices.value = [];
    ratingSummary.value = null;
    ratingLoadError.value = "";
    ratingError.value = "";
    ratingSuccess.value = "";
    selectedStart.value = "";
    selectedEnd.value = "";
    dateError.value = "";
    activeImageIndex.value = null;
    destroyVillaMap();
    resetSwipeState();

    if (typeof id !== "string" || !id) {
      loadError.value = "ID villa tidak valid.";
      isLoading.value = false;
      return;
    }

    try {
      const [villaData, blockedData, specialPriceData, ratingsData] = await Promise.all([
        getDashboardVilla(id),
        getDashboardBlockedDates(id),
        getDashboardSpecialPrices(id),
        getVillaRatings(id).catch((error) => {
          console.error("Gagal memuat rating villa.", error);
          ratingLoadError.value = "Ulasan belum dapat dimuat. Silakan coba lagi.";
          return null;
        }),
      ]);
      if (currentSequence !== loadSequence) return;
      villa.value = villaData;
      blockedDates.value = blockedData;
      specialPrices.value = specialPriceData;
      ratingSummary.value = ratingsData;
      guests.value = 1;
      isLoading.value = false;
      await nextTick();
      await initializeVillaMap();
    } catch (error) {
      if (currentSequence !== loadSequence) return;
      console.error("Gagal memuat detail villa.", error);
      loadError.value =
        "Detail villa belum dapat dimuat. Silakan coba beberapa saat lagi.";
    } finally {
      if (currentSequence === loadSequence) isLoading.value = false;
    }
  },
  { immediate: true },
);

function syncDesktop(event: MediaQueryList | MediaQueryListEvent) {
  isDesktop.value = event.matches;
}

onMounted(() => {
  clockTimer = setInterval(() => {
    currentTime.value = Date.now();
  }, 60_000);
  window.addEventListener("keydown", onKeydown);

  desktopQuery = window.matchMedia(DESKTOP_QUERY);
  syncDesktop(desktopQuery);
  desktopQuery.addEventListener("change", syncDesktop);

  void initializeVillaMap();
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
  if (slideTimer) clearTimeout(slideTimer);
  window.removeEventListener("keydown", onKeydown);
  desktopQuery?.removeEventListener("change", syncDesktop);
  destroyVillaMap();
});

function parseCoordinate(
  value: string | null | undefined,
): [number, number] | null {
  if (!value) return null;
  const parts = value.split(/[,\s]+/).filter(Boolean);
  if (parts.length < 2) return null;

  const latitude = Number(parts[0]);
  const longitude = Number(parts[1]);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180)
    return null;
  return [latitude, longitude];
}

const locationCoordinates = computed(() =>
  parseCoordinate(villa.value?.coordinate),
);
const googleMapsUrl = computed(() => {
  const coordinates = locationCoordinates.value;
  if (!coordinates) return "";
  return `https://www.google.com/maps/search/?api=1&query=${coordinates[0]},${coordinates[1]}`;
});

function openGoogleMaps() {
  if (googleMapsUrl.value)
    window.open(googleMapsUrl.value, "_blank", "noopener,noreferrer");
}

function destroyVillaMap() {
  if (!villaMap) return;
  villaMap.remove();
  villaMap = undefined;
}

async function initializeVillaMap() {
  await nextTick();
  destroyVillaMap();

  const coordinates = locationCoordinates.value;
  if (!coordinates || !villaMapElement.value) return;

  villaMap = L.map(villaMapElement.value, {
    center: coordinates,
    zoom: 15,
    scrollWheelZoom: false,
    zoomControl: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(villaMap);

  L.circleMarker(coordinates, {
    radius: 9,
    color: "#ffffff",
    weight: 3,
    fillColor: "#e53935",
    fillOpacity: 1,
  }).addTo(villaMap);
}

watch(
  () => villa.value,
  (newVilla) => {
    if (newVilla) {
      initializeVillaMap();
    }
  },
);
</script>

<template>
  <main class="min-h-screen bg-palette-perola text-[#292521]">
    <Navbar solid />

    <div class="mx-auto max-w-7xl px-4 pb-14 pt-24 sm:px-7 sm:pt-28 lg:px-10">
      <div v-if="isLoading" role="status" aria-label="Memuat detail villa" class="animate-pulse">
        <div class="grid auto-rows-[110px] grid-cols-2 gap-2 overflow-hidden rounded-2xl sm:auto-rows-[150px] sm:grid-cols-4 sm:gap-2.5">
          <div class="skeleton-block col-span-2 row-span-2" />
          <div v-for="tile in 4" :key="`detail-image-${tile}`" class="skeleton-block" />
        </div>
        <div class="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]">
          <div class="space-y-6">
            <section class="rounded-2xl border border-palette-bege-rose p-5 sm:p-7">
              <div class="skeleton-block h-5 w-16 rounded-full" />
              <div class="skeleton-block mt-4 h-8 w-2/3 rounded sm:h-10" />
              <div class="skeleton-block mt-3 h-4 w-1/3 rounded" />
            </section>
            <div class="skeleton-block h-20 rounded-2xl" />
            <section class="rounded-2xl border border-palette-bege-rose p-5 sm:p-6">
              <div class="skeleton-block h-6 w-40 rounded" />
              <div class="skeleton-block mt-2 h-4 w-56 rounded" />
              <div class="mt-5 grid grid-cols-7 gap-2">
                <div v-for="day in 28" :key="`calendar-day-${day}`" class="skeleton-block aspect-square rounded-md" />
              </div>
            </section>
            <section class="rounded-2xl border border-palette-bege-rose p-5 sm:p-7">
              <div class="skeleton-block h-6 w-48 rounded" />
              <div class="mt-5 flex flex-wrap gap-3">
                <div v-for="facility in 6" :key="`facility-${facility}`" class="skeleton-block h-5 w-24 rounded" />
              </div>
            </section>
          </div>
          <aside class="space-y-4 rounded-2xl border border-palette-bege-rose p-5 sm:p-6">
            <div class="skeleton-block h-4 w-20 rounded" />
            <div class="skeleton-block h-8 w-40 rounded" />
            <div class="skeleton-block h-24 rounded-xl" />
            <div class="skeleton-block h-12 rounded-lg" />
          </aside>
        </div>
        <span class="sr-only">Memuat detail villa...</span>
      </div>
      <div
        v-else-if="loadError"
        role="alert"
        class="rounded-2xl bg-[#f8e9e6] px-6 py-20 text-center text-sm text-[#a02f27]"
      >
        {{ loadError }}
      </div>

      <template v-else-if="villa">
        <section
          aria-label="Galeri foto villa"
          class="grid auto-rows-[110px] grid-cols-2 gap-2 overflow-hidden rounded-2xl sm:auto-rows-[150px] sm:grid-cols-4 sm:gap-2.5"
        >
          <button
            v-for="(image, index) in focusImages"
            :key="`${image}-${index}`"
            type="button"
            class="detail-gallery-tile group relative overflow-hidden text-left"
            :class="index === 0 ? 'col-span-2 row-span-2' : ''"
            :aria-label="`Lihat foto ${index + 1} dari ${villa.name}`"
            @click="activeImageIndex = index"
          >
            <img
              :src="image"
              :alt="`${villa.name} - foto ${index + 1}`"
              class="detail-gallery-image h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            />
            <span
              v-if="index === 0"
              class="absolute bottom-3 left-3 rounded-lg bg-palette-perola/95 px-3 py-2 text-xs font-medium text-[#403a33] shadow"
            >
              Lihat semua foto
            </span>
          </button>
          <div
            v-if="!villa.images.length"
            class="col-span-2 grid place-items-center text-sm text-[#788990] sm:col-span-4"
          >
            Foto villa belum tersedia.
          </div>
        </section>

        <div
          class="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.8fr)]"
        >
          <div class="min-w-0 space-y-6">
            <section class="rounded-2xl border border-palette-bege-rose p-5 sm:p-7">
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    class="inline-flex rounded-full bg-[#a02f27] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white"
                    >Villa</span
                  >
                  <h1
                    class="mt-3 font-serif text-3xl font-semibold sm:text-4xl"
                  >
                    {{ villa.name }}
                  </h1>
                  <p
                    class="mt-2 flex items-center gap-1.5 text-sm text-[#788990]"
                  >
                    <MapPin :size="15" />
                    Indonesia, West Java, Puncak Bogor
                  </p>
                </div>
                <div
                  class="flex items-center gap-1 rounded-full bg-palette-bege-rose px-3 py-1.5 text-sm font-semibold text-palette-terracotta"
                  :aria-label="`Rating ${displayedRating.toFixed(1)} dari 5, ${displayedReviewCount} ulasan`"
                >
                  <span aria-hidden="true">★</span> {{ displayedRating.toFixed(1) }} <span class="text-xs font-normal">({{ displayedReviewCount }})</span>
                </div>
              </div>
            </section>
            <div
              class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border border-palette-bege-rose pt-5 pb-5 text-xs text-[#62594f] sm:text-sm p-5 rounded-2xl"
            >
              <span class="inline-flex items-center gap-2"
                ><UsersRound :size="16" /> {{ villa.guests }} guests</span
              >
              <span class="inline-flex items-center gap-2"
                ><BedDouble :size="16" /> {{ villa.bedrooms }} bedrooms</span
              >
              <span class="inline-flex items-center gap-2"
                ><Bath :size="16" /> {{ villa.bathrooms }} baths</span
              >
              <span class="inline-flex items-center gap-2">
                <Clock3 :size="16" />
                09:00 – 23:00
                <span
                  class="font-semibold border border-0.5 p-1 px-2 rounded-xl"
                  :class="isOpen ? 'text-green-600' : 'text-[#a02f27]'"
                  >{{ isOpen ? "Open" : "Closed" }}</span
                >
              </span>
            </div>

            <section
              id="availability"
              class="scroll-mt-24 rounded-2xl border border-palette-bege-rose p-4 sm:p-6"
            >
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 class="font-serif text-xl font-semibold">Ketersediaan</h2>
                  <p class="mt-1 text-xs text-[#788990]">
                    Pilih tanggal check-in, lalu tanggal check-out.
                  </p>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-lg border border-palette-bege-rose text-[#51483f] transition hover:bg-palette-perola disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Bulan sebelumnya"
                    :disabled="!canGoToPreviousMonth"
                    @click="shiftCalendar(-1)"
                  >
                    <ChevronLeft :size="17" />
                  </button>
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-lg border border-palette-bege-rose text-[#51483f] transition hover:bg-palette-perola"
                    aria-label="Bulan berikutnya"
                    @click="shiftCalendar(1)"
                  >
                    <ChevronRight :size="17" />
                  </button>
                </div>
              </div>

              <div class="mt-5 grid gap-7 md:grid-cols-2 md:gap-5">
                <div v-for="month in calendarMonths" :key="month.title">
                  <h3 class="text-center font-serif text-base font-semibold">
                    {{ month.title }}
                  </h3>
                  <div class="mt-3 grid grid-cols-7 gap-1 text-center">
                    <span
                      v-for="day in weekdayLabels"
                      :key="day"
                      class="py-1 text-[10px] font-medium uppercase text-[#788990]"
                      >{{ day }}</span
                    >
                    <span
                      v-for="cell in month.cells"
                      :key="cell.key"
                      class="relative grid aspect-square place-items-center"
                    >
                      <button
                        v-if="cell.day"
                        type="button"
                        class="relative flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-md px-0.5 text-xs transition"
                        :class="[
                          cell.blocked
                            ? 'cursor-not-allowed border border-[#dedede] bg-[#e5e5e5] text-[#737373]'
                            : cell.past
                              ? 'cursor-not-allowed bg-transparent text-stone-300'
                              : cell.isSpecial
                                ? 'border border-[#f2c94c] bg-[#fff4cc] text-[#713f12] hover:bg-[#ffedab]'
                                : 'border border-transparent bg-emerald-100 text-emerald-950 hover:bg-emerald-200',
                          cell.date === selectedStart ||
                          cell.date === selectedEnd
                            ? '!bg-[#a02f27] !text-white !ring-0'
                            : '',
                          selectedStart &&
                          selectedEnd &&
                          cell.date > selectedStart &&
                          cell.date < selectedEnd &&
                          !cell.blocked
                            ? '!bg-palette-verde-claro/30'
                            : '',
                        ]"
                        :disabled="cell.blocked || cell.past"
                        :aria-label="`${formatDate(cell.date)}, ${cell.blocked ? 'tidak tersedia' : `${formatCurrency(cell.price)}${cell.isSpecial ? ' (harga khusus)' : ''}`}`"
                        @click="selectDate(cell.date)"
                      >
                        <span
                          :class="
                            cell.blocked ? 'line-through' : 'font-semibold'
                          "
                          >{{ cell.day }}</span
                        >
                        <span
                          v-if="!cell.blocked"
                          class="w-full truncate text-[8px] font-medium leading-none sm:text-[9px]"
                          :class="
                            cell.date === selectedStart ||
                            cell.date === selectedEnd
                              ? 'text-white/90'
                              : cell.isSpecial
                                ? 'text-[#8a4b08] font-bold'
                                : 'text-emerald-800'
                          "
                        >
                          {{ formatCompactPrice(cell.price) }}
                        </span>
                      </button>
                    </span>
                  </div>
                </div>
              </div>

              <div
                class="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-palette-bege-rose pt-4 text-xs text-[#788990]"
              >
                <span class="inline-flex items-center gap-2"
                  ><span
                    class="h-3 w-3 rounded-sm bg-palette-verde-claro/20 ring-1 ring-emerald-200"
                  />
                  Tersedia</span
                >
                <span class="inline-flex items-center gap-2"
                  ><span
                    class="h-3 w-3 rounded-sm bg-palette-bege-rose ring-1 ring-amber-300"
                  />
                  Harga khusus</span
                >
                <span class="inline-flex items-center gap-2"
                  ><span class="h-3 w-3 rounded-sm bg-palette-bege-rose" /> Tidak
                  tersedia</span
                >
              </div>
              <p class="mt-2 text-[11px] text-[#788990]">
                Harga di setiap tanggal sudah termasuk harga khusus jika
                tersedia.
              </p>
              <p
                v-if="dateError"
                role="alert"
                class="mt-3 text-xs text-[#a02f27]"
              >
                {{ dateError }}
              </p>
            </section>

            <section class="rounded-2xl border border-palette-bege-rose p-5 sm:p-7">
              <h2 class="font-serif text-xl font-semibold">
                Fasilitas yang ditawarkan
              </h2>
              <p class="mt-1 text-xs text-[#788990]">
                Semua yang Anda butuhkan untuk menginap dengan nyaman.
              </p>
              <ul class="mt-5 flex flex-wrap gap-x-6 gap-y-4">
                <li
                  v-for="(item, index) in resolvedFacilities"
                  :key="`${item.raw}-${index}`"
                  class="inline-flex items-center gap-2 text-sm text-[#51483f]"
                >
                  <component
                    :is="item.icon"
                    class="h-4 w-4 shrink-0 text-[#788990]"
                    aria-hidden="true"
                  />
                  <span>{{ item.label }}</span>
                </li>
                <li
                  v-if="!resolvedFacilities.length"
                  class="text-sm text-[#788990]"
                >
                  Informasi fasilitas belum tersedia.
                </li>
              </ul>
            </section>

            <section
              class="relative isolate z-0 rounded-2xl border border-palette-bege-rose p-5 sm:p-7"
              :class="
                locationCoordinates
                  ? 'cursor-pointer transition hover:border-stone-300'
                  : ''
              "
              :role="locationCoordinates ? 'link' : undefined"
              :tabindex="locationCoordinates ? 0 : undefined"
              :aria-label="
                locationCoordinates
                  ? 'Buka lokasi villa di Google Maps'
                  : 'Lokasi villa belum tersedia'
              "
              @click="locationCoordinates && openGoogleMaps()"
              @keydown.enter="locationCoordinates && openGoogleMaps()"
              @keydown.space.prevent="locationCoordinates && openGoogleMaps()"
            >
              <h2 class="font-serif text-xl font-semibold">Lokasi Villa</h2>
              <p class="mt-1 text-xs text-[#788990]">Google maps Direct</p>

              <div
                v-if="locationCoordinates"
                ref="villaMapElement"
                class="relative isolate z-0 mt-4 h-72 overflow-hidden rounded-xl border border-palette-bege-rose bg-palette-bege-rose"
              />
              <div
                v-else
                class="mt-4 h-72 rounded-xl border border-palette-bege-rose bg-palette-perola"
                aria-hidden="true"
              />
            </section>
          </div>

          <aside class="lg:sticky lg:top-24">
            <section
              class="rounded-2xl border border-palette-bege-rose bg-palette-perola p-5 shadow-sm sm:p-6"
            >
              <p class="text-xs text-[#788990]">Your Trip</p>
              <p class="mt-1 font-serif text-2xl font-semibold">
                {{ formatCurrency(displayNightlyPrice) }}
                <span class="font-sans text-xs font-normal text-[#788990]"
                  >/malam</span
                >
              </p>

              <div
                class="mt-4 grid grid-cols-2 overflow-hidden rounded-xl border border-palette-bege-rose"
              >
                <button
                  type="button"
                  class="border-b border-r border-palette-bege-rose p-3 text-left"
                  @click="scrollToAvailability"
                >
                  <span class="block text-[11px] text-[#788990]">Check-in</span>
                  <span
                    class="mt-1 flex items-center gap-1.5 text-xs font-medium"
                    ><CalendarDays :size="14" />
                    {{ formatDate(selectedStart) }}</span
                  >
                </button>
                <button
                  type="button"
                  class="border-b border-palette-bege-rose p-3 text-left"
                  @click="scrollToAvailability"
                >
                  <span class="block text-[11px] text-[#788990]"
                    >Check-out</span
                  >
                  <span
                    class="mt-1 flex items-center gap-1.5 text-xs font-medium"
                    ><CalendarDays :size="14" />
                    {{ formatDate(selectedEnd) }}</span
                  >
                </button>
                <label class="col-span-2 p-3">
                  <span class="block text-[11px] text-[#788990]">Tamu</span>
                  <select
                    v-model.number="guests"
                    class="mt-1 w-full bg-transparent text-sm font-medium outline-none"
                  >
                    <option
                      v-for="guest in guestOptions"
                      :key="guest"
                      :value="guest"
                    >
                      {{ guest }} Tamu
                    </option>
                  </select>
                </label>
              </div>

              <div class="mt-5">
                <h2
                  class="text-xs font-semibold uppercase tracking-wide text-[#403a33]"
                >
                  Rincian harga
                </h2>
                <div v-if="nights" class="mt-3 space-y-2.5 text-xs">
                  <div
                    v-for="row in priceBreakdown"
                    :key="row.key"
                    class="flex justify-between gap-3"
                    :class="
                      row.source === 'SPECIAL'
                        ? 'rounded-md bg-palette-bege-rose px-2 py-1.5 text-palette-terracotta'
                        : 'text-[#62594f]'
                    "
                  >
                    <span>
                      <span
                        v-if="row.source === 'SPECIAL'"
                        class="mr-1 inline-flex rounded bg-palette-terracotta/20 px-1.5 py-0.5 text-[10px] font-semibold text-palette-terracotta"
                        >Spesial</span
                      >
                      {{ row.label }} ({{ row.count }} malam ×
                      {{ formatCurrency(row.price) }})
                    </span>
                    <span class="shrink-0 font-medium">{{
                      formatCurrency(row.count * row.price)
                    }}</span>
                  </div>
                  <div
                    v-if="specialDatesInRange.length"
                    class="flex justify-between border-t border-palette-bege-rose pt-3 text-palette-terracotta"
                  >
                    <span
                      >Total harga khusus ({{
                        specialDatesInRange.length
                      }}
                      malam)</span
                    >
                    <span class="font-medium">{{
                      formatCurrency(specialTotal)
                    }}</span>
                  </div>
                  <div
                    v-if="specialDatesInRange.length"
                    class="flex justify-between text-[#788990]"
                  >
                    <span
                      >Total harga normal ({{
                        nights - specialDatesInRange.length
                      }}
                      malam)</span
                    >
                    <span class="font-medium text-[#403a33]">{{
                      formatCurrency(normalTotal)
                    }}</span>
                  </div>
                  <div
                    class="flex justify-between border-t border-palette-bege-rose pt-3 text-[#788990]"
                  >
                    <span>Subtotal ({{ nights }} malam)</span>
                    <span class="font-medium text-[#403a33]">{{
                      formatCurrency(totalPrice)
                    }}</span>
                  </div>
                </div>
                <p v-else class="mt-2 text-xs leading-5 text-[#788990]">
                  Pilih tanggal untuk melihat perkiraan harga menginap.
                </p>
                <div
                  class="mt-4 flex justify-between border-t border-palette-bege-rose pt-4 font-semibold"
                >
                  <span class="text-sm">Total estimate</span>
                  <span class="font-serif text-lg">{{
                    formatCurrency(totalPrice)
                  }}</span>
                </div>
              </div>

              <div
                v-if="upcomingSpecialPrices.length"
                class="mt-4 rounded-xl border border-amber-200 bg-palette-bege-rose p-3"
              >
                <p
                  class="text-[11px] font-semibold uppercase tracking-wide text-palette-terracotta"
                >
                  Tanggal harga khusus
                </p>
                <ul class="mt-2 space-y-1 text-[11px] text-palette-terracotta">
                  <li
                    v-for="specialPrice in upcomingSpecialPrices"
                    :key="specialPrice.id"
                    class="flex justify-between gap-2"
                  >
                    <span
                      >{{ formatShortDate(specialPrice.date.slice(0, 10))
                      }}{{
                        specialPrice.label ? ` · ${specialPrice.label}` : ""
                      }}</span
                    >
                    <span class="shrink-0 font-semibold">{{
                      formatCurrency(specialPrice.price)
                    }}</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                class="mt-5 min-h-12 w-full rounded-lg bg-[#a02f27] px-4 text-sm font-semibold text-white transition hover:bg-[#81251f] disabled:cursor-not-allowed disabled:bg-stone-300"
                :disabled="!selectedStart || !selectedEnd || !nights"
                @click="bookVilla"
              >
                Booking Sekarang
              </button>
              <p class="mt-2 text-center text-[11px] text-[#788990]">
                Anda belum dikenakan biaya.
              </p>
            </section>
          </aside>
        </div>
      </template>
    </div>

    <section v-if="villa" id="villa-ratings" class="px-4 pb-14 sm:px-7 lg:px-10">
      <div class="mx-auto max-w-7xl rounded-2xl border border-palette-bege-rose bg-[#fbf9f7] p-5 sm:p-8">
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]">Pengalaman tamu</p>
            <h2 class="mt-2 font-serif text-2xl font-semibold sm:text-3xl">Rating & Ulasan</h2>
          </div>
          <div class="flex items-center gap-3 rounded-xl bg-palette-perola px-4 py-3 shadow-sm">
            <span class="text-3xl font-semibold text-[#292521]">{{ displayedRating.toFixed(1) }}</span>
            <span>
              <span class="flex gap-0.5 text-amber-400" aria-label="Lima bintang">
                <span v-for="star in 5" :key="star" aria-hidden="true">★</span>
              </span>
              <span class="mt-1 block text-xs text-[#788990]">{{ displayedReviewCount }} ulasan</span>
            </span>
          </div>
        </div>

        <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
          <div>
            <p v-if="ratingLoadError" class="mb-3 text-sm text-palette-terracotta" role="status">{{ ratingLoadError }}</p>
            <p v-if="!ratingSummary?.ratings.length" class="rounded-xl bg-palette-perola p-5 text-sm text-[#788990]">Belum ada ulasan tamu. Jadilah yang pertama berbagi pengalaman.</p>
            <div v-else class="max-h-[480px] space-y-3 overflow-y-auto pr-1">
              <article v-for="review in ratingSummary.ratings" :key="review.id" class="rounded-xl bg-palette-perola p-4 shadow-sm">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p class="font-semibold text-[#292521]">{{ review.name || 'Tamu Villa' }}</p>
                    <p class="mt-0.5 text-xs text-[#788990]">{{ formatReviewDate(review.createdAt) }}</p>
                  </div>
                  <span class="inline-flex items-center gap-1 rounded-full bg-palette-bege-rose px-2.5 py-1 text-sm font-semibold text-palette-terracotta"><span aria-hidden="true">★</span>{{ review.rating }}.0</span>
                </div>
                <p v-if="review.review" class="mt-3 whitespace-pre-line text-sm leading-6 text-[#62594f]">{{ review.review }}</p>
              </article>
            </div>
          </div>

          <form class="h-fit rounded-xl bg-palette-perola p-5 shadow-sm" @submit.prevent="submitVillaRating">
            <h3 class="font-serif text-xl font-semibold">Bagikan ulasan Anda</h3>
            <p class="mt-1 text-xs leading-5 text-[#788990]">Tidak perlu login. Satu rating per browser untuk setiap villa.</p>
            <fieldset class="mt-4">
              <legend class="text-sm font-medium text-[#51483f]">Rating bintang</legend>
              <div class="mt-2 flex gap-1" role="radiogroup" aria-label="Pilih rating bintang">
                <button v-for="star in 5" :key="star" type="button" class="rounded p-1 text-3xl leading-none transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a02f27]" :class="star <= ratingValue ? 'text-amber-400' : 'text-stone-300'" :aria-label="`${star} bintang`" :aria-pressed="ratingValue === star" @click="ratingValue = star">★</button>
              </div>
            </fieldset>
            <label class="mt-4 block text-sm font-medium text-[#51483f]">Nama <span class="font-normal text-[#788990]">(opsional)</span>
              <input v-model.trim="reviewName" maxlength="80" autocomplete="name" class="mt-1 w-full rounded-lg border border-palette-bege-rose px-3 py-2.5 text-sm outline-none focus:border-[#a02f27]" placeholder="Nama Anda">
            </label>
            <label class="mt-3 block text-sm font-medium text-[#51483f]">Ulasan <span class="font-normal text-[#788990]">(opsional)</span>
              <textarea v-model.trim="reviewText" maxlength="1000" rows="4" class="mt-1 w-full resize-y rounded-lg border border-palette-bege-rose px-3 py-2.5 text-sm outline-none focus:border-[#a02f27]" placeholder="Ceritakan pengalaman menginap Anda..."></textarea>
              <span class="mt-1 block text-right text-xs font-normal text-[#788990]">{{ reviewText.length }}/1000</span>
            </label>
            <p v-if="ratingError" role="alert" class="mt-3 text-sm text-[#a02f27]">{{ ratingError }}</p>
            <p v-if="ratingSuccess" role="status" class="mt-3 text-sm text-palette-verde-claro">{{ ratingSuccess }}</p>
            <button type="submit" class="mt-4 min-h-11 w-full rounded-lg bg-[#a02f27] px-4 text-sm font-semibold text-white transition hover:bg-[#81251f] disabled:cursor-not-allowed disabled:opacity-50" :disabled="ratingSubmitting">
              {{ ratingSubmitting ? 'Mengirim…' : 'Kirim rating' }}
            </button>
          </form>
        </div>
      </div>
    </section>

    <section class="px-4 pb-16 sm:px-7 sm:pb-20 lg:px-10">
      <div class="mx-auto max-w-7xl">
        <div class="text-center">
          <p
            class="text-xs font-semibold uppercase tracking-[0.2em] text-[#bd725e]"
          >
            Kami siap membantu
          </p>
          <h2 class="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p class="mt-3 text-sm text-[#788990]">
            Informasi yang sering ditanyakan sebelum memesan villa.
          </p>
        </div>
        <div class="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-2">
          <details class="rounded-xl border border-palette-bege-rose p-5" open>
            <summary class="cursor-pointer font-semibold text-[#403a33]">
              Apakah villa tersedia untuk disewa harian?
            </summary>
            <p class="mt-3 text-sm leading-6 text-[#788990]">
              Pilih tanggal check-in dan check-out pada kalender untuk melihat
              ketersediaan dan perkiraan harga villa.
            </p>
          </details>
          <details class="rounded-xl border border-palette-bege-rose p-5">
            <summary class="cursor-pointer font-semibold text-[#403a33]">
              Berapa kapasitas maksimal tamu?
            </summary>
            <p class="mt-3 text-sm leading-6 text-[#788990]">
              Kapasitas maksimal setiap villa tertera pada informasi tamu dan
              pilihan jumlah tamu.
            </p>
          </details>
          <details class="rounded-xl border border-palette-bege-rose p-5">
            <summary class="cursor-pointer font-semibold text-[#403a33]">
              Bagaimana cara menghitung harga sewa?
            </summary>
            <p class="mt-3 text-sm leading-6 text-[#788990]">
              Harga dihitung dari jumlah malam dan tarif weekday, Jumat, atau
              Sabtu sesuai tanggal menginap.
            </p>
          </details>
          <details class="rounded-xl border border-palette-bege-rose p-5">
            <summary class="cursor-pointer font-semibold text-[#403a33]">
              Apa arti tanggal yang dicoret?
            </summary>
            <p class="mt-3 text-sm leading-6 text-[#788990]">
              Tanggal tersebut sedang diblokir atau sudah memiliki reservasi
              aktif.
            </p>
          </details>
        </div>
      </div>
    </section>

    <HolidayCta />
    <Footer />

    <div
      v-if="activeImageIndex !== null && focusImages.length"
      class="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-black/95 p-4 sm:p-8"
      style="touch-action: pan-y"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri foto villa"
      @click.self="onViewerBackdropClick"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerEnd"
      @pointercancel="onPointerEnd"
    >
      <button
        type="button"
        class="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-palette-perola/10 text-white hover:bg-palette-perola/20"
        aria-label="Tutup foto"
        @click="closeImageViewer"
      >
        <X :size="22" />
      </button>
      <!-- Tombol panah hanya tampil di desktop; HP & tablet berpindah foto dengan geser -->
      <button
        v-if="isDesktop && focusImages.length > 1"
        type="button"
        class="absolute left-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-palette-perola/10 text-white hover:bg-palette-perola/20 sm:left-8"
        aria-label="Foto sebelumnya"
        @click="showPreviousImage"
      >
        <ChevronLeft :size="22" />
      </button>
      <img
        :src="focusImages[activeImageIndex]"
        :alt="`${villa?.name ?? 'Villa'} - foto ${activeImageIndex + 1}`"
        class="max-h-[86vh] max-w-full select-none object-contain"
        :class="
          isDesktop && focusImages.length > 1
            ? 'cursor-grab active:cursor-grabbing'
            : ''
        "
        :style="{
          transform: `translateX(${dragX}px)`,
          transition: isDragging
            ? 'none'
            : `transform ${SLIDE_DURATION}ms ease-out`,
        }"
        draggable="false"
        @dragstart.prevent
      />
      <button
        v-if="isDesktop && focusImages.length > 1"
        type="button"
        class="absolute right-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-palette-perola/10 text-white hover:bg-palette-perola/20 sm:right-8"
        aria-label="Foto berikutnya"
        @click="showNextImage"
      >
        <ChevronRight :size="22" />
      </button>
      <p class="absolute bottom-4 text-xs text-white/75">
        {{ activeImageIndex + 1 }} / {{ focusImages.length }}
      </p>
    </div>
  </main>
</template>

<style>
.skeleton-block {
  position: relative;
  overflow: hidden;
  background: #ece7e2;
}

.skeleton-block::after {
  position: absolute;
  inset: 0;
  content: '';
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 65%), transparent);
  animation: detail-skeleton-shimmer 1.5s ease-in-out infinite;
}

@keyframes detail-skeleton-shimmer {
  to { transform: translateX(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-block::after { animation: none; }
}

.detail-gallery-tile {
  transform: translateZ(0);
}

.detail-gallery-image {
  backface-visibility: hidden;
  transform: scale(1);
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

@media (hover: hover) and (pointer: fine) {
  .detail-gallery-tile:hover .detail-gallery-image {
    transform: scale(1.045);
  }
}

.detail-gallery-tile:focus-visible {
  outline: 2px solid #a02f27;
  outline-offset: -2px;
}

@media (prefers-reduced-motion: reduce) {
  .detail-gallery-image {
    transition: none !important;
  }
}
</style>
