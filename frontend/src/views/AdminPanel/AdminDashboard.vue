<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue"
import { useRouter } from "vue-router"
import { isAdminSessionValid } from "../../service/AdminService/Admin.login"
import { formatCompactPrice } from "../../service/pricing"
import {
    createDashboardBlockedDate,
    createDashboardReservation,
    createDashboardSpecialPrices,
    createDashboardVilla,
    deleteDashboardBlockedDate,
    deleteDashboardSpecialPrice,
    deleteDashboardVilla,
    deleteDashboardVillaRating,
    getDashboardVillaRatings,
    formatVillaPrices,
    getDashboardApiErrorMessage,
    getDashboardBlockedDate,
    getDashboardBlockedDates,
    getDashboardPublicReservation,
    getDashboardReservation,
    getDashboardReservationStats,
    getDashboardReservations,
    getDashboardSpecialPrice,
    getDashboardSpecialPrices,
    getDashboardVilla,
    getDashboardVillas,
    getVillaPrice,
    updateDashboardBlockedDate,
    updateDashboardReservationDates,
    updateDashboardReservationStatus,
    updateDashboardSpecialPrice,
    updateDashboardVilla,
    type BlockedDate,
    type BlockedDatePayload,
    type PaymentMethod,
    type Reservation,
    type ReservationFilters,
    type ReservationPayload,
    type ReservationStatus,
    type SpecialPrice,
    type Villa,
    type VillaPayload,
    type VillaRating,
    type VillaRatingSummary
} from "../../service/AdminService/AdminDashboard"

type DashboardTab = "reservations" | "villas" | "blocked" | "special" | "ratings"
type CalendarDay = {
    date: string
    day: number
    isCurrentMonth: boolean
    isBlocked: boolean
    isRange: boolean
    isSelected: boolean
}

const router = useRouter()
let sessionCheckInterval: ReturnType<typeof setInterval> | undefined
const activeTab = ref<DashboardTab>("reservations")
const feedbackError = ref("")
const feedbackSuccess = ref("")
let feedbackTimeout: ReturnType<typeof setTimeout> | undefined
const resetFeedbackTimeout = () => {
    if (feedbackTimeout) clearTimeout(feedbackTimeout)
    feedbackTimeout = setTimeout(() => {
        feedbackError.value = ""
        feedbackSuccess.value = ""
        feedbackTimeout = undefined
    }, 5_000)
}
const showErrorMessage = (message: string) => {
    feedbackSuccess.value = ""
    feedbackError.value = message
    resetFeedbackTimeout()
}
const setError = async (error: unknown) => {
    showErrorMessage(await getDashboardApiErrorMessage(error))
}
const setSuccess = (message: string) => {
    feedbackError.value = ""
    feedbackSuccess.value = message
    resetFeedbackTimeout()
}
const clearFeedback = () => {
    if (feedbackTimeout) clearTimeout(feedbackTimeout)
    feedbackTimeout = undefined
    feedbackError.value = ""
    feedbackSuccess.value = ""
}

const redirectToLogin = async () => {
    await router.replace({
        name: "admin-login",
        query: { redirect: "/admin/dashboard" }
    })
}

const verifySession = async () => {
    try {
        await isAdminSessionValid()
        return true
    } catch {
        await redirectToLogin()
        return false
    }
}

const villas = ref<Villa[]>([])
const villasLoading = ref(false)
const selectedVillaId = ref("")
const loadVillas = async () => {
    villasLoading.value = true
    try {
        villas.value = await getDashboardVillas()
        if (!villas.value.some((villa) => villa.id === selectedVillaId.value)) {
            selectedVillaId.value = villas.value[0]?.id ?? ""
        }
    } catch (error) {
        await setError(error)
    } finally {
        villasLoading.value = false
    }
}

const villaForm = reactive({
    name: "",
    location: "",
    coordinate: "",
    priceWeekday: "",
    priceFriday: "",
    priceSaturday: "",
    guests: "",
    beds: "",
    bedrooms: "",
    bathrooms: "",
    facilities: "",
    images: ""
})
const villaFormLoading = ref(false)
const editingVillaId = ref("")
const villaPayload = (): VillaPayload => ({
    name: villaForm.name.trim(),
    location: villaForm.location.trim() || null,
    coordinate: villaForm.coordinate.trim(),
    guests: Number(villaForm.guests),
    beds: villaForm.beds.trim() === "" ? null : Number(villaForm.beds),
    bedrooms: Number(villaForm.bedrooms),
    bathrooms: Number(villaForm.bathrooms),
    facilities: villaForm.facilities.split(",").map((item) => item.trim()).filter(Boolean),
    images: villaForm.images.split(",").map((item) => item.trim()).filter(Boolean),
    prices: [
        { dayType: "WEEKDAY", price: Number(villaForm.priceWeekday) },
        { dayType: "FRIDAY", price: Number(villaForm.priceFriday) },
        { dayType: "SATURDAY", price: Number(villaForm.priceSaturday) }
    ]
})
const clearVillaForm = () => {
    editingVillaId.value = ""
    Object.assign(villaForm, {
        name: "",
        location: "",
        coordinate: "",
        priceWeekday: "",
        priceFriday: "",
        priceSaturday: "",
        guests: "",
        beds: "",
        bedrooms: "",
        bathrooms: "",
        facilities: "",
        images: ""
    })
}
const editVilla = async (id: string) => {
    clearFeedback()
    villaFormLoading.value = true
    try {
        const villa = await getDashboardVilla(id)
        editingVillaId.value = villa.id
        Object.assign(villaForm, {
            name: villa.name,
            location: villa.location ?? "",
            coordinate: villa.coordinate,
            priceWeekday: String(getVillaPrice(villa, "WEEKDAY")),
            priceFriday: String(getVillaPrice(villa, "FRIDAY")),
            priceSaturday: String(getVillaPrice(villa, "SATURDAY")),
            guests: String(villa.guests),
            beds: villa.beds === null ? "" : String(villa.beds),
            bedrooms: String(villa.bedrooms),
            bathrooms: String(villa.bathrooms),
            facilities: villa.facilities.join(", "),
            images: villa.images.join(", ")
        })
        activeTab.value = "villas"
    } catch (error) {
        await setError(error)
    } finally {
        villaFormLoading.value = false
    }
}
const submitVilla = async () => {
    clearFeedback()
    villaFormLoading.value = true
    try {
        const payload = villaPayload()
        if (editingVillaId.value) {
            await updateDashboardVilla(editingVillaId.value, payload)
            setSuccess("Data villa berhasil diperbarui.")
        } else {
            await createDashboardVilla(payload)
            setSuccess("Villa berhasil ditambahkan.")
        }
        clearVillaForm()
        await loadVillas()
    } catch (error) {
        await setError(error)
    } finally {
        villaFormLoading.value = false
    }
}
const removeVilla = async (villa: Villa) => {
    if (!window.confirm(`Hapus villa "${villa.name}"? Data terkait akan mengikuti aturan backend.`)) return
    clearFeedback()
    try {
        await deleteDashboardVilla(villa.id)
        if (selectedVillaId.value === villa.id) selectedVillaId.value = ""
        if (editingVillaId.value === villa.id) clearVillaForm()
        setSuccess("Villa berhasil dihapus.")
        await loadVillas()
    } catch (error) {
        await setError(error)
    }
}

const villaRatings = ref<VillaRatingSummary | null>(null)
const ratingsLoading = ref(false)
const deletingRatingId = ref("")
const loadVillaRatings = async () => {
    if (!selectedVillaId.value) {
        villaRatings.value = null
        return
    }
    ratingsLoading.value = true
    try {
        villaRatings.value = await getDashboardVillaRatings(selectedVillaId.value)
    } catch (error) {
        await setError(error)
    } finally {
        ratingsLoading.value = false
    }
}
const removeVillaRating = async (rating: VillaRating) => {
    const villa = villas.value.find((item) => item.id === rating.villaId)
    if (!window.confirm(`Hapus ulasan dari ${rating.name || "Tamu Villa"} untuk ${villa?.name ?? "villa ini"}?`)) return
    deletingRatingId.value = rating.id
    clearFeedback()
    try {
        villaRatings.value = {
            ...villaRatings.value!,
            ...await deleteDashboardVillaRating(rating.villaId, rating.id),
            ratings: villaRatings.value!.ratings.filter((item) => item.id !== rating.id)
        }
        setSuccess("Rating villa berhasil dihapus.")
    } catch (error) {
        await setError(error)
    } finally {
        deletingRatingId.value = ""
    }
}

const blockedDates = ref<BlockedDate[]>([])
const blockedLoading = ref(false)
const loadBlockedDates = async () => {
    if (!selectedVillaId.value) {
        blockedDates.value = []
        return
    }
    blockedLoading.value = true
    try {
        blockedDates.value = await getDashboardBlockedDates(selectedVillaId.value)
    } catch (error) {
        await setError(error)
    } finally {
        blockedLoading.value = false
    }
}
watch(selectedVillaId, () => {
    void loadBlockedDates()
    void loadVillaRatings()
})

const calendarMonth = ref(new Date().getMonth())
const calendarYear = ref(new Date().getFullYear())
const blockedSelectionMode = ref<"single" | "range">("range")
const selectionStart = ref("")
const selectionEnd = ref("")
const blockReason = ref("Sudah dipesan")
const creatingBlockedDate = ref(false)
const editingBlockedId = ref("")
const editingBlockedSource = ref<BlockedDate["source"]>("BLOCKED_DATE")
const blockedEditForm = reactive({ startDate: "", endDate: "", reason: "" })

const formatDate = (date: string) => {
    if (!date) return "-"
    const [year, month, day] = date.slice(0, 10).split("-")
    return `${day}/${month}/${year}`
}
const getNextDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number)
    const nextDate = new Date(Date.UTC(year, month - 1, day + 1))
    return [
        nextDate.getUTCFullYear(),
        String(nextDate.getUTCMonth() + 1).padStart(2, "0"),
        String(nextDate.getUTCDate()).padStart(2, "0")
    ].join("-")
}
const formatBlockedDate = (blockedDate: BlockedDate) => {
    const startDate = blockedDate.startDate.slice(0, 10)
    const endDate = blockedDate.endDate.slice(0, 10)
    return getNextDate(startDate) === endDate
        ? formatDate(startDate)
        : `${formatDate(startDate)} – ${formatDate(endDate)}`
}
const formatMonth = computed(() => new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
}).format(new Date(Date.UTC(calendarYear.value, calendarMonth.value, 1))))
const calendarDays = computed<CalendarDay[]>(() => {
    const firstWeekday = new Date(Date.UTC(calendarYear.value, calendarMonth.value, 1)).getUTCDay()
    const mondayOffset = (firstWeekday + 6) % 7
    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(Date.UTC(calendarYear.value, calendarMonth.value, 1 - mondayOffset + index))
        const dateString = [
            date.getUTCFullYear(),
            String(date.getUTCMonth() + 1).padStart(2, "0"),
            String(date.getUTCDate()).padStart(2, "0")
        ].join("-")
        const isSelected = dateString === selectionStart.value || dateString === selectionEnd.value
        return {
            date: dateString,
            day: date.getUTCDate(),
            isCurrentMonth: date.getUTCMonth() === calendarMonth.value,
            isBlocked: blockedDates.value.some((range) => dateString >= range.startDate.slice(0, 10) && dateString < range.endDate.slice(0, 10)),
            isRange: Boolean(selectionStart.value && selectionEnd.value && dateString >= selectionStart.value && dateString < selectionEnd.value),
            isSelected
        }
    })
})
const moveMonth = (amount: number) => {
    const date = new Date(Date.UTC(calendarYear.value, calendarMonth.value + amount, 1))
    calendarYear.value = date.getUTCFullYear()
    calendarMonth.value = date.getUTCMonth()
}
const chooseCalendarDate = (date: string) => {
    clearFeedback()
    if (blockedSelectionMode.value === "single") {
        selectionStart.value = date
        selectionEnd.value = ""
        return
    }
    if (!selectionStart.value || selectionEnd.value) {
        selectionStart.value = date
        selectionEnd.value = ""
        return
    }
    if (date <= selectionStart.value) {
        showErrorMessage("Tanggal akhir harus setelah tanggal mulai.")
        return
    }
    selectionEnd.value = date
}
const confirmBlock = async () => {
    if (!selectedVillaId.value || !selectionStart.value || (blockedSelectionMode.value === "range" && !selectionEnd.value)) return
    clearFeedback()
    creatingBlockedDate.value = true
    try {
        const payload: BlockedDatePayload = {
            startDate: selectionStart.value,
            endDate: selectionEnd.value || getNextDate(selectionStart.value),
            reason: blockReason.value.trim() || "Sudah dipesan"
        }
        await createDashboardBlockedDate(selectedVillaId.value, payload)
        selectionStart.value = ""
        selectionEnd.value = ""
        blockReason.value = "Sudah dipesan"
        setSuccess("Blocked date berhasil disimpan.")
        await loadBlockedDates()
    } catch (error) {
        await setError(error)
    } finally {
        creatingBlockedDate.value = false
    }
}
const cancelBlock = () => {
    selectionStart.value = ""
    selectionEnd.value = ""
    blockReason.value = "Sudah dipesan"
}
const beginBlockedEdit = async (blockedDate: BlockedDate) => {
    clearFeedback()
    editingBlockedId.value = blockedDate.id
    editingBlockedSource.value = blockedDate.source
    try {
        if (blockedDate.source === "RESERVATION") {
            Object.assign(blockedEditForm, {
                startDate: blockedDate.startDate.slice(0, 10),
                endDate: blockedDate.endDate.slice(0, 10),
                reason: "Sudah dipesan"
            })
        } else {
            const date = await getDashboardBlockedDate(selectedVillaId.value, blockedDate.id)
            Object.assign(blockedEditForm, {
                startDate: date.startDate.slice(0, 10),
                endDate: date.endDate.slice(0, 10),
                reason: date.reason ?? ""
            })
        }
    } catch (error) {
        editingBlockedId.value = ""
        await setError(error)
    }
}
const saveBlockedEdit = async () => {
    if (!selectedVillaId.value || !editingBlockedId.value) return
    clearFeedback()
    try {
        if (editingBlockedSource.value === "RESERVATION") {
            await updateDashboardReservationDates(editingBlockedId.value, {
                checkIn: blockedEditForm.startDate,
                checkOut: blockedEditForm.endDate
            })
        } else {
            await updateDashboardBlockedDate(selectedVillaId.value, editingBlockedId.value, {
                ...blockedEditForm,
                reason: blockedEditForm.reason.trim() || "Sudah dipesan"
            })
        }
        editingBlockedId.value = ""
        setSuccess("Tanggal berhasil diperbarui.")
        await Promise.all([loadBlockedDates(), loadReservations()])
    } catch (error) {
        await setError(error)
    }
}
const removeBlockedDate = async (blockedDate: BlockedDate) => {
    if (!window.confirm(`Hapus blocked date ${formatBlockedDate(blockedDate)}?`)) return
    clearFeedback()
    try {
        await deleteDashboardBlockedDate(selectedVillaId.value, blockedDate.id)
        setSuccess("Blocked date berhasil dihapus.")
        await loadBlockedDates()
    } catch (error) {
        await setError(error)
    }
}

// ---- Special price (harga khusus per tanggal) ----
const specialPrices = ref<SpecialPrice[]>([])
const specialLoading = ref(false)
const specialCalendarMonth = ref(new Date().getMonth())
const specialCalendarYear = ref(new Date().getFullYear())
const selectedSpecialDates = ref<string[]>([])
const specialPriceInput = ref("")
const specialLabelInput = ref("")
const savingSpecial = ref(false)
const editingSpecialId = ref("")
const specialEditForm = reactive({ date: "", price: "", label: "" })
let specialDragActive = false
let specialDragMoved = false
let specialDragStart = ""
let specialDragStartWasSelected = false

const loadSpecialPrices = async () => {
    if (!selectedVillaId.value) {
        specialPrices.value = []
        return
    }
    specialLoading.value = true
    try {
        specialPrices.value = await getDashboardSpecialPrices(selectedVillaId.value)
    } catch (error) {
        await setError(error)
    } finally {
        specialLoading.value = false
    }
}
watch(selectedVillaId, () => {
    selectedSpecialDates.value = []
    specialPriceInput.value = ""
    specialLabelInput.value = ""
    editingSpecialId.value = ""
    void loadSpecialPrices()
})

const specialPriceMap = computed(() => {
    const map = new Map<string, SpecialPrice>()
    for (const specialPrice of specialPrices.value) {
        map.set(specialPrice.date.slice(0, 10), specialPrice)
    }
    return map
})
const specialCalendarDays = computed(() => {
    const firstWeekday = new Date(Date.UTC(specialCalendarYear.value, specialCalendarMonth.value, 1)).getUTCDay()
    const mondayOffset = (firstWeekday + 6) % 7
    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(Date.UTC(specialCalendarYear.value, specialCalendarMonth.value, 1 - mondayOffset + index))
        const dateString = [
            date.getUTCFullYear(),
            String(date.getUTCMonth() + 1).padStart(2, "0"),
            String(date.getUTCDate()).padStart(2, "0")
        ].join("-")
        const specialPrice = specialPriceMap.value.get(dateString)
        return {
            date: dateString,
            day: date.getUTCDate(),
            isCurrentMonth: date.getUTCMonth() === specialCalendarMonth.value,
            isSelected: selectedSpecialDates.value.includes(dateString),
            specialPrice: specialPrice ?? null
        }
    })
})
const specialSelectedTotal = computed(() => {
    const price = Number(specialPriceInput.value)
    return Number.isFinite(price) && price > 0 ? price * selectedSpecialDates.value.length : 0
})
const moveSpecialMonth = (amount: number) => {
    const date = new Date(Date.UTC(specialCalendarYear.value, specialCalendarMonth.value + amount, 1))
    specialCalendarYear.value = date.getUTCFullYear()
    specialCalendarMonth.value = date.getUTCMonth()
}
const formatMonthFor = (year: number, month: number) => new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC"
}).format(new Date(Date.UTC(year, month, 1)))
const specialMonthLabel = computed(() => formatMonthFor(specialCalendarYear.value, specialCalendarMonth.value))
const formatSelectedSpecialDates = computed(() => {
    if (!selectedSpecialDates.value.length) return ""
    if (selectedSpecialDates.value.length <= 3) {
        return selectedSpecialDates.value.map((date) => formatDate(date)).join(", ")
    }
    return `${formatDate(selectedSpecialDates.value[0])} +${selectedSpecialDates.value.length - 1} tanggal lainnya`
})
// Klik = pilih satu tanggal. Tahan & geser (drag) = pilih banyak tanggal sekaligus.
const beginSpecialDrag = (date: string) => {
    clearFeedback()
    specialDragActive = true
    specialDragMoved = false
    specialDragStart = date
    specialDragStartWasSelected = selectedSpecialDates.value.includes(date)
    if (!specialDragStartWasSelected) {
        selectedSpecialDates.value.push(date)
        selectedSpecialDates.value.sort()
    }
}
const extendSpecialDrag = (date: string) => {
    if (!specialDragActive || date === specialDragStart) return
    specialDragMoved = true
    if (!selectedSpecialDates.value.includes(date)) {
        selectedSpecialDates.value.push(date)
        selectedSpecialDates.value.sort()
    }
}
// Touch pointer di-capture ke elemen awal, jadi pakai elementFromPoint agar drag tetap bisa melewati sel lain.
const onSpecialGridPointerMove = (event: PointerEvent) => {
    if (!specialDragActive) return
    const element = document.elementFromPoint(event.clientX, event.clientY) as HTMLElement | null
    const date = element?.closest<HTMLElement>("[data-special-date]")?.dataset.specialDate
    if (date) extendSpecialDrag(date)
}
const endSpecialDrag = () => {
    // Klik biasa pada tanggal yang sudah terpilih = batalkan pilihan tanggal itu.
    if (specialDragActive && !specialDragMoved && specialDragStartWasSelected) {
        const index = selectedSpecialDates.value.indexOf(specialDragStart)
        if (index >= 0) selectedSpecialDates.value.splice(index, 1)
    }
    specialDragActive = false
    specialDragMoved = false
    specialDragStart = ""
    specialDragStartWasSelected = false
}
const clearSpecialSelection = () => {
    selectedSpecialDates.value = []
    specialPriceInput.value = ""
    specialLabelInput.value = ""
}
const submitSpecialPrices = async () => {
    if (!selectedVillaId.value) return
    clearFeedback()
    if (!selectedSpecialDates.value.length) {
        showErrorMessage("Pilih minimal satu tanggal pada kalender.")
        return
    }
    const price = Number(specialPriceInput.value)
    if (!Number.isInteger(price) || price <= 0) {
        showErrorMessage("Harga khusus harus berupa angka bulat positif.")
        return
    }

    savingSpecial.value = true
    try {
        const label = specialLabelInput.value.trim()
        await createDashboardSpecialPrices(
            selectedVillaId.value,
            selectedSpecialDates.value.map((date) => ({
                date,
                price,
                ...(label ? { label } : {})
            }))
        )
        setSuccess(`${selectedSpecialDates.value.length} harga khusus berhasil disimpan.`)
        clearSpecialSelection()
        await loadSpecialPrices()
    } catch (error) {
        await setError(error)
    } finally {
        savingSpecial.value = false
    }
}
const beginSpecialEdit = async (specialPrice: SpecialPrice) => {
    clearFeedback()
    editingSpecialId.value = specialPrice.id
    try {
        const detail = await getDashboardSpecialPrice(selectedVillaId.value, specialPrice.id)
        Object.assign(specialEditForm, {
            date: detail.date.slice(0, 10),
            price: String(detail.price),
            label: detail.label ?? ""
        })
    } catch (error) {
        editingSpecialId.value = ""
        await setError(error)
    }
}
const saveSpecialEdit = async () => {
    if (!selectedVillaId.value || !editingSpecialId.value) return
    clearFeedback()
    const price = Number(specialEditForm.price)
    if (!specialEditForm.date || !Number.isInteger(price) || price <= 0) {
        showErrorMessage("Tanggal dan harga khusus (angka bulat positif) wajib diisi.")
        return
    }
    try {
        await updateDashboardSpecialPrice(selectedVillaId.value, editingSpecialId.value, {
            date: specialEditForm.date,
            price,
            label: specialEditForm.label.trim() || null
        })
        editingSpecialId.value = ""
        setSuccess("Harga khusus berhasil diperbarui.")
        await loadSpecialPrices()
    } catch (error) {
        await setError(error)
    }
}
const removeSpecialPrice = async (specialPrice: SpecialPrice) => {
    if (!window.confirm(`Hapus harga khusus tanggal ${formatDate(specialPrice.date)}?`)) return
    clearFeedback()
    try {
        await deleteDashboardSpecialPrice(selectedVillaId.value, specialPrice.id)
        setSuccess("Harga khusus berhasil dihapus.")
        await loadSpecialPrices()
    } catch (error) {
        await setError(error)
    }
}

const reservationStats = ref<Record<ReservationStatus, number>>({
    PENDING: 0,
    CONFIRMED: 0,
    CANCELLED: 0
})
const statsLoading = ref(false)
const loadStats = async () => {
    statsLoading.value = true
    try {
        reservationStats.value = await getDashboardReservationStats()
    } catch (error) {
        await setError(error)
    } finally {
        statsLoading.value = false
    }
}
const reservations = ref<Reservation[]>([])
const reservationTotal = ref(0)
const reservationPages = ref(0)
const reservationsLoading = ref(false)
const reservationFilters = reactive({
    page: 1,
    limit: 20,
    status: "" as "" | ReservationStatus,
    villaId: "",
    startDate: "",
    endDate: "",
    sortOrder: "desc" as "asc" | "desc"
})
const loadReservations = async () => {
    reservationsLoading.value = true
    try {
        const filters: ReservationFilters = {
            page: reservationFilters.page,
            limit: reservationFilters.limit,
            sortOrder: reservationFilters.sortOrder,
            ...(reservationFilters.status ? { status: reservationFilters.status } : {}),
            ...(reservationFilters.villaId ? { villaId: reservationFilters.villaId } : {}),
            ...(reservationFilters.startDate ? { startDate: reservationFilters.startDate } : {}),
            ...(reservationFilters.endDate ? { endDate: reservationFilters.endDate } : {})
        }
        const response = await getDashboardReservations(filters)
        reservations.value = response.data
        for (const reservation of response.data) {
            statusDrafts[reservation.id] = reservation.status
        }
        reservationTotal.value = response.total
        reservationPages.value = response.pagination.totalPages
    } catch (error) {
        await setError(error)
    } finally {
        reservationsLoading.value = false
    }
}
const applyReservationFilters = async () => {
    reservationFilters.page = 1
    await loadReservations()
}
const statusDrafts = reactive<Record<string, ReservationStatus>>({})
const availableStatuses = (current: ReservationStatus): ReservationStatus[] => {
    if (current === "PENDING") return ["PENDING", "CONFIRMED", "CANCELLED"]
    if (current === "CONFIRMED") return ["CONFIRMED", "CANCELLED"]
    return ["CANCELLED"]
}
const changeReservationStatus = async (reservation: Reservation, status: ReservationStatus) => {
    if (status === reservation.status) return
    clearFeedback()
    try {
        await updateDashboardReservationStatus(reservation.id, status)
        setSuccess(`Status reservasi ${reservation.id} berhasil diperbarui.`)
        await Promise.all([
            loadReservations(),
            loadStats(),
            selectedVillaId.value === reservation.villaId ? loadBlockedDates() : Promise.resolve()
        ])
    } catch (error) {
        statusDrafts[reservation.id] = reservation.status
        await setError(error)
    }
}

const detailId = ref("")
const reservationDetail = ref<Reservation | null>(null)
const detailLoading = ref(false)
const findReservation = async (source: "admin" | "public") => {
    if (!detailId.value.trim()) return
    clearFeedback()
    detailLoading.value = true
    try {
        reservationDetail.value = source === "admin"
            ? await getDashboardReservation(detailId.value.trim())
            : await getDashboardPublicReservation(detailId.value.trim())
        setSuccess(`Detail reservasi berhasil dimuat melalui endpoint ${source === "admin" ? "admin" : "public"}.`)
    } catch (error) {
        reservationDetail.value = null
        await setError(error)
    } finally {
        detailLoading.value = false
    }
}
const reservationForm = reactive({
    villaId: "",
    name: "",
    email: "",
    checkIn: "",
    checkOut: "",
    phoneNum: "",
    guestCount: "1",
    notes: "",
    paymentMethod: "BANK_TRANSFER" as PaymentMethod
})
const reservationCreateLoading = ref(false)
const submitReservation = async () => {
    clearFeedback()
    reservationCreateLoading.value = true
    try {
        const payload: ReservationPayload = {
            villaId: reservationForm.villaId,
            name: reservationForm.name.trim(),
            email: reservationForm.email.trim(),
            checkIn: reservationForm.checkIn,
            checkOut: reservationForm.checkOut,
            phoneNum: reservationForm.phoneNum.trim(),
            guestCount: Number(reservationForm.guestCount),
            paymentMethod: reservationForm.paymentMethod,
            ...(reservationForm.notes.trim() ? { notes: reservationForm.notes.trim() } : {})
        }
        const reservation = await createDashboardReservation(payload)
        selectedVillaId.value = reservation.villaId
        detailId.value = reservation.id
        reservationDetail.value = reservation
        reservationForm.name = ""
        reservationForm.email = ""
        reservationForm.checkIn = ""
        reservationForm.checkOut = ""
        reservationForm.phoneNum = ""
        reservationForm.guestCount = "1"
        reservationForm.notes = ""
        setSuccess("Reservasi berhasil dibuat dan berstatus PENDING.")
        await Promise.all([loadReservations(), loadStats(), loadBlockedDates()])
    } catch (error) {
        await setError(error)
    } finally {
        reservationCreateLoading.value = false
    }
}

const refreshDashboard = async () => {
    clearFeedback()
    await Promise.all([loadVillas(), loadStats(), loadReservations(), loadVillaRatings()])
}

onMounted(async () => {
    const isSessionValid = await verifySession()
    if (!isSessionValid) return

    if (router.currentRoute.value.name === "admin-dashboard") {
        sessionCheckInterval = setInterval(verifySession, 60_000)
    }
    await Promise.all([loadVillas(), loadStats(), loadReservations()])
    await loadVillaRatings()
})
onBeforeUnmount(() => {
    if (sessionCheckInterval) clearInterval(sessionCheckInterval)
    if (feedbackTimeout) clearTimeout(feedbackTimeout)
})
</script>

<template>
    <main class="min-h-screen bg-palette-azul-golfinho px-4 py-8 text-[#292521] sm:px-6 lg:py-12">
        <section class="mx-auto max-w-7xl">
            <header class="mb-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                    <p class="text-sm font-semibold uppercase tracking-[0.25em] text-red-300">VillaGoods</p>
                    <h1 class="mt-2 text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p class="mt-1 text-slate-300">Kelola villa, blocked dates, dan reservasi.</p>
                </div>
                <button type="button" class="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-palette-perola/10" @click="refreshDashboard">
                    Muat ulang data
                </button>
            </header>

            <div class="pointer-events-none fixed right-4 top-4 z-[100] w-[calc(100%-2rem)] max-w-sm space-y-3 sm:right-6 sm:top-6" aria-live="polite">
                <div v-if="feedbackError" class="pointer-events-auto rounded-lg border border-red-200 bg-[#f8e9e6] px-4 py-3 text-sm text-red-800 shadow-xl" role="alert">
                    {{ feedbackError }}
                </div>
                <div v-if="feedbackSuccess" class="pointer-events-auto rounded-lg border border-palette-verde-claro/40 bg-palette-verde-claro/15 px-4 py-3 text-sm text-palette-verde-claro shadow-xl" role="status">
                    {{ feedbackSuccess }}
                </div>
            </div>

            <div class="overflow-hidden rounded-2xl bg-palette-perola shadow-2xl">
                <nav class="flex flex-wrap border-b border-palette-bege-rose px-4 pt-4 sm:px-6" aria-label="Dashboard sections">
                    <button
                        v-for="tab in [
                            { id: 'reservations', label: 'Reservasi' },
                            { id: 'villas', label: 'Villa' },
                            { id: 'blocked', label: 'Villa Blocked Dates' },
                            { id: 'special', label: 'Special Price' },
                            { id: 'ratings', label: 'Rating Villa' }
                        ]"
                        :key="tab.id"
                        type="button"
                        class="border-b-2 px-4 py-3 text-sm font-semibold transition"
                        :class="activeTab === tab.id ? 'border-[#953029] text-[#953029]' : 'border-transparent text-[#788990] hover:text-[#292521]'"
                        @click="activeTab = tab.id as DashboardTab; clearFeedback()"
                    >
                        {{ tab.label }}
                    </button>
                </nav>

                <section v-if="activeTab === 'reservations'" class="space-y-8 p-5 sm:p-8">
                    <div>
                        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 class="text-xl font-bold">Reservasi</h2>
                                <p class="text-sm text-[#788990]">Statistik, pencarian, detail, status, dan pembuatan reservasi.</p>
                            </div>
                            <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 text-sm font-semibold hover:bg-palette-perola" @click="loadStats">
                                Perbarui statistik
                            </button>
                        </div>
                        <div class="grid gap-3 sm:grid-cols-3">
                            <article v-for="status in (['PENDING', 'CONFIRMED', 'CANCELLED'] as const)" :key="status" class="rounded-xl border border-palette-bege-rose p-4">
                                <p class="text-sm font-medium text-[#788990]">{{ status }}</p>
                                <p class="mt-1 text-2xl font-bold">{{ statsLoading ? "…" : reservationStats[status] }}</p>
                            </article>
                        </div>
                    </div>

                    <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                        <div class="mb-4">
                            <h3 class="font-bold">Filter daftar reservasi</h3>
                            <p class="text-sm text-[#788990]">Daftar menggunakan endpoint admin dan mendukung pagination backend.</p>
                        </div>
                        <form class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="applyReservationFilters">
                            <label class="text-sm font-medium">Status
                                <select v-model="reservationFilters.status" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                    <option value="">Semua status</option>
                                    <option value="PENDING">PENDING</option>
                                    <option value="CONFIRMED">CONFIRMED</option>
                                    <option value="CANCELLED">CANCELLED</option>
                                </select>
                            </label>
                            <label class="text-sm font-medium">Villa
                                <select v-model="reservationFilters.villaId" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                    <option value="">Semua villa</option>
                                    <option v-for="villa in villas" :key="villa.id" :value="villa.id">{{ villa.name }}</option>
                                </select>
                            </label>
                            <label class="text-sm font-medium">Check-in mulai
                                <input v-model="reservationFilters.startDate" type="date" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Check-in sampai
                                <input v-model="reservationFilters.endDate" type="date" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Urutan
                                <select v-model="reservationFilters.sortOrder" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                    <option value="desc">Terbaru</option>
                                    <option value="asc">Terlama</option>
                                </select>
                            </label>
                            <div class="flex items-end gap-2">
                                <button type="submit" class="rounded-lg bg-[#953029] px-4 py-2 font-semibold text-white hover:bg-red-800">Terapkan</button>
                                <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-4 py-2 font-semibold" @click="Object.assign(reservationFilters, { page: 1, status: '', villaId: '', startDate: '', endDate: '', sortOrder: 'desc' }); applyReservationFilters()">Reset</button>
                            </div>
                        </form>

                        <div v-if="reservationsLoading" class="py-8 text-center text-sm text-[#788990]">Memuat reservasi…</div>
                        <div v-else-if="!reservations.length" class="py-8 text-center text-sm text-[#788990]">Tidak ada reservasi untuk filter ini.</div>
                        <div v-else class="mt-5 space-y-3">
                            <article v-for="reservation in reservations" :key="reservation.id" class="grid gap-3 rounded-lg bg-palette-perola p-4 lg:grid-cols-[1fr_auto]">
                                <div>
                                    <div class="flex flex-wrap items-center gap-2">
                                        <h4 class="font-semibold">{{ reservation.name }}</h4>
                                        <span class="rounded-full bg-palette-perola px-2.5 py-1 text-xs font-semibold text-[#51483f]">{{ reservation.status }}</span>
                                    </div>
                                    <p class="mt-1 text-sm text-[#62594f]">{{ reservation.villa?.name ?? reservation.villaId }} · {{ formatDate(reservation.checkIn) }} – {{ formatDate(reservation.checkOut) }} · {{ reservation.guestCount }} tamu</p>
                                    <p class="text-sm text-[#788990]">{{ reservation.email }} · {{ reservation.phoneNum }} · Rp{{ reservation.estimateTotal.toLocaleString("id-ID") }}</p>
                                    <p class="mt-1 break-all text-xs text-[#788990]">{{ reservation.id }}</p>
                                </div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 text-sm font-semibold hover:bg-palette-perola" @click="detailId = reservation.id; findReservation('admin')">
                                        Detail
                                    </button>
                                    <select
                                        v-model="statusDrafts[reservation.id]"
                                        class="rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-2 py-2 text-sm"
                                        :disabled="reservation.status === 'CANCELLED'"
                                        aria-label="Ubah status reservasi"
                                        @change="changeReservationStatus(reservation, statusDrafts[reservation.id])"
                                    >
                                        <option v-for="status in availableStatuses(reservation.status)" :key="status" :value="status">{{ status }}</option>
                                    </select>
                                    <p class="text-xs text-[#788990]">{{ reservation.createdAt }}</p>
                                </div>
                            </article>
                            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-palette-bege-rose pt-4 text-sm">
                                <span>{{ reservationTotal }} reservasi · Halaman {{ reservationFilters.page }} dari {{ reservationPages || 1 }}</span>
                                <div class="flex gap-2">
                                    <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 disabled:opacity-40" :disabled="reservationFilters.page <= 1 || reservationsLoading" @click="reservationFilters.page--; loadReservations()">Sebelumnya</button>
                                    <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 disabled:opacity-40" :disabled="reservationFilters.page >= reservationPages || reservationsLoading" @click="reservationFilters.page++; loadReservations()">Berikutnya</button>
                                </div>
                            </div>
                        </div>
                    </section>

                    <div class="grid gap-6 lg:grid-cols-2">
                        <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                            <h3 class="font-bold">Cari reservasi berdasarkan ID</h3>
                            <p class="mt-1 text-sm text-[#788990]">Pilih route detail admin atau endpoint publik.</p>
                            <div class="mt-4 flex flex-wrap gap-2">
                                <input v-model.trim="detailId" class="min-w-0 flex-1 rounded-lg border border-palette-azul-golfinho/40 px-3 py-2" placeholder="ID reservasi">
                                <button type="button" class="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" :disabled="detailLoading" @click="findReservation('admin')">Cari (admin)</button>
                                <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 text-sm font-semibold disabled:opacity-50" :disabled="detailLoading" @click="findReservation('public')">Cari (public)</button>
                            </div>
                            <div v-if="detailLoading" class="mt-3 text-sm text-[#788990]">Memuat detail…</div>
                            <div v-else-if="reservationDetail" class="mt-4 rounded-lg bg-palette-perola p-4 text-sm">
                                <p><strong>{{ reservationDetail.name }}</strong> · {{ reservationDetail.status }}</p>
                                <p class="mt-1">{{ reservationDetail.villa?.name ?? reservationDetail.villaId }} · {{ formatDate(reservationDetail.checkIn) }} – {{ formatDate(reservationDetail.checkOut) }}</p>
                                <p class="mt-1 break-all text-xs text-[#788990]">{{ reservationDetail.id }} · {{ reservationDetail.email }}</p>
                            </div>
                        </section>

                        <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                            <h3 class="font-bold">Buat reservasi</h3>
                            <p class="mt-1 text-sm text-[#788990]">Menggunakan endpoint publik POST /v1/reservations.</p>
                            <form class="mt-4 grid gap-3 sm:grid-cols-2" @submit.prevent="submitReservation">
                                <label class="text-sm font-medium sm:col-span-2">Villa
                                    <select v-model="reservationForm.villaId" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2" required>
                                        <option value="" disabled>Pilih villa</option>
                                        <option v-for="villa in villas" :key="villa.id" :value="villa.id">{{ villa.name }} · {{ villa.guests }} tamu</option>
                                    </select>
                                </label>
                                <label class="text-sm font-medium">Nama
                                    <input v-model.trim="reservationForm.name" required maxlength="150" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Email
                                    <input v-model.trim="reservationForm.email" type="email" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Check-in
                                    <input v-model="reservationForm.checkIn" type="date" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Check-out
                                    <input v-model="reservationForm.checkOut" type="date" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Nomor telepon
                                    <input v-model.trim="reservationForm.phoneNum" required maxlength="30" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Jumlah tamu
                                    <input v-model="reservationForm.guestCount" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <label class="text-sm font-medium">Metode pembayaran
                                    <select v-model="reservationForm.paymentMethod" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                        <option value="BANK_TRANSFER">Bank transfer</option>
                                        <option value="QRIS">QRIS</option>
                                        <option value="E_WALLET">E-wallet</option>
                                        <option value="CASH">Tunai</option>
                                    </select>
                                </label>
                                <label class="text-sm font-medium">Catatan
                                    <input v-model.trim="reservationForm.notes" maxlength="1000" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                                </label>
                                <button type="submit" class="rounded-lg bg-[#953029] px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-50 sm:col-span-2" :disabled="reservationCreateLoading || !villas.length">
                                    {{ reservationCreateLoading ? "Menyimpan…" : "Buat reservasi" }}
                                </button>
                            </form>
                        </section>
                    </div>
                </section>

                <section v-else-if="activeTab === 'villas'" class="grid gap-8 p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)] sm:p-8">
                    <div>
                        <div class="mb-4 flex items-center justify-between gap-3">
                            <div>
                                <h2 class="text-xl font-bold">Daftar villa</h2>
                                <p class="text-sm text-[#788990]">Endpoint daftar, detail, tambah, ubah, dan hapus villa.</p>
                            </div>
                            <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 text-sm font-semibold" @click="loadVillas">Muat ulang</button>
                        </div>
                        <p v-if="villasLoading" class="py-8 text-center text-sm text-[#788990]">Memuat villa…</p>
                        <p v-else-if="!villas.length" class="rounded-lg bg-palette-perola p-5 text-sm text-[#788990]">Belum ada data villa.</p>
                        <div v-else class="space-y-3">
                            <article v-for="villa in villas" :key="villa.id" class="rounded-xl border border-palette-bege-rose p-4">
                                <div class="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h3 class="font-bold">{{ villa.name }}</h3>
                                        <p class="text-sm text-[#62594f]">{{ villa.location }}</p>
                                        <p class="mt-1 text-sm text-[#788990]">{{ formatVillaPrices(villa) }}</p>
                                        <p class="text-sm text-[#788990]">{{ villa.guests }} tamu · {{ villa.bedrooms }} kamar</p>
                                        <p class="mt-1 break-all text-xs text-[#788990]">{{ villa.id }}</p>
                                    </div>
                                    <div class="flex gap-2">
                                        <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 px-3 py-2 text-sm font-semibold hover:bg-palette-perola" :disabled="villaFormLoading" @click="editVilla(villa.id)">Detail / Edit</button>
                                        <button type="button" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-[#a02f27] hover:bg-[#f8e9e6]" @click="removeVilla(villa)">Hapus</button>
                                    </div>
                                </div>
                            </article>
                        </div>
                    </div>

                    <form class="h-fit space-y-3 rounded-xl border border-palette-bege-rose p-4 sm:p-5" @submit.prevent="submitVilla">
                        <div class="mb-4 flex items-start justify-between gap-2">
                            <div>
                                <h2 class="font-bold">{{ editingVillaId ? "Edit villa" : "Tambah villa" }}</h2>
                                <p class="text-sm text-[#788990]">Isi data sesuai field model Villa.</p>
                            </div>
                            <button v-if="editingVillaId" type="button" class="text-sm font-semibold text-[#788990] hover:text-[#292521]" @click="clearVillaForm">Batal edit</button>
                        </div>
                        <label class="block text-sm font-medium">Nama villa
                            <input v-model.trim="villaForm.name" required maxlength="150" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                        </label>
                        <label class="block text-sm font-medium">Lokasi
                            <input v-model.trim="villaForm.location" maxlength="300" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            <span class="mt-1 block text-xs font-normal text-[#788990]">Boleh di kosongkan</span>
                        </label>
                        <label class="block text-sm font-medium">Koordinat
                            <input v-model.trim="villaForm.coordinate" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2" placeholder="Contoh: -6.2088, 106.8456">
                            <span class="mt-1 block text-xs font-normal text-[#788990]">Masukkan lintang dan bujur. Boleh dikosongkan.</span>
                        </label>
                        <div class="grid grid-cols-2 gap-3">
                            <label class="text-sm font-medium">Harga Weekday (Min–Kam)
                                <input v-model="villaForm.priceWeekday" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Harga Jumat
                                <input v-model="villaForm.priceFriday" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Harga Sabtu
                                <input v-model="villaForm.priceSaturday" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Kapasitas tamu
                                <input v-model="villaForm.guests" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Tempat tidur
                                <input v-model="villaForm.beds" type="number" min="0" step="1" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Kamar tidur
                                <input v-model="villaForm.bedrooms" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                            <label class="text-sm font-medium">Kamar mandi
                                <input v-model="villaForm.bathrooms" type="number" min="1" step="1" required class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2">
                            </label>
                        </div>
                        <label class="block text-sm font-medium">Fasilitas
                            <input v-model="villaForm.facilities" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2" placeholder="WiFi, Kolam renang">
                            <span class="mt-1 block text-xs font-normal text-[#788990]">Pisahkan dengan koma.</span>
                        </label>
                        <label class="block text-sm font-medium">URL gambar
                            <textarea v-model="villaForm.images" rows="2" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 px-3 py-2" placeholder="https://... , https://..."></textarea>
                            <span class="mt-1 block text-xs font-normal text-[#788990]">Pisahkan URL dengan koma.</span>
                        </label>
                        <button type="submit" class="w-full rounded-lg bg-[#953029] px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:opacity-50" :disabled="villaFormLoading">
                            {{ villaFormLoading ? "Menyimpan…" : editingVillaId ? "Simpan perubahan" : "Tambah villa" }}
                        </button>
                    </form>
                </section>

                <section v-else-if="activeTab === 'blocked'" class="space-y-7 p-5 sm:p-8">
                    <div class="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 class="text-xl font-bold">Villa Blocked Dates</h2>
                            <p class="text-sm text-[#788990]">Pilih satu tanggal atau rentang untuk diblokir. End Date rentang bersifat eksklusif.</p>
                        </div>
                        <label class="w-full max-w-sm text-sm font-semibold">Pilih villa
                            <select v-model="selectedVillaId" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-2.5" :disabled="villasLoading || !villas.length">
                                <option value="" disabled>{{ villas.length ? "Pilih villa" : "Belum ada villa" }}</option>
                                <option v-for="villa in villas" :key="villa.id" :value="villa.id">{{ villa.name }}</option>
                            </select>
                        </label>
                    </div>

                    <div v-if="!selectedVillaId" class="rounded-lg bg-palette-bege-rose p-4 text-sm text-palette-terracotta">Tambahkan villa terlebih dahulu untuk mengelola blocked dates.</div>
                    <div v-else class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)]">
                        <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                            <div class="mb-4 flex gap-2">
                                <button
                                    type="button"
                                    class="flex-1 rounded-lg border px-3 py-2 text-sm font-semibold"
                                    :class="blockedSelectionMode === 'single' ? 'border-[#953029] bg-[#f8e9e6] text-[#953029]' : 'border-palette-azul-golfinho/40 text-[#62594f] hover:bg-palette-perola'"
                                    :disabled="creatingBlockedDate"
                                    @click="blockedSelectionMode = 'single'; selectionStart = ''; selectionEnd = ''"
                                >Satu tanggal</button>
                                <button
                                    type="button"
                                    class="flex-1 rounded-lg border px-3 py-2 text-sm font-semibold"
                                    :class="blockedSelectionMode === 'range' ? 'border-[#953029] bg-[#f8e9e6] text-[#953029]' : 'border-palette-azul-golfinho/40 text-[#62594f] hover:bg-palette-perola'"
                                    :disabled="creatingBlockedDate"
                                    @click="blockedSelectionMode = 'range'; selectionStart = ''; selectionEnd = ''"
                                >Rentang tanggal</button>
                            </div>
                            <div class="mb-4 flex items-center justify-between gap-4">
                                <button type="button" aria-label="Bulan sebelumnya" class="grid h-10 w-10 place-items-center rounded-lg border border-palette-azul-golfinho/40 text-xl hover:bg-palette-perola" @click="moveMonth(-1)">‹</button>
                                <h3 class="text-lg font-bold capitalize">{{ formatMonth }}</h3>
                                <button type="button" aria-label="Bulan berikutnya" class="grid h-10 w-10 place-items-center rounded-lg border border-palette-azul-golfinho/40 text-xl hover:bg-palette-perola" @click="moveMonth(1)">›</button>
                            </div>
                            <div class="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#788990] sm:gap-2">
                                <span v-for="day in ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']" :key="day" class="py-2">{{ day }}</span>
                            </div>
                            <div class="grid grid-cols-7 gap-1 sm:gap-2">
                                <button
                                    v-for="day in calendarDays"
                                    :key="day.date"
                                    type="button"
                                    class="h-10 rounded-lg border text-sm font-semibold transition sm:h-12"
                                    :class="[
                                        day.isSelected ? 'border-[#953029] bg-[#953029] text-white ring-2 ring-red-200' :
                                            day.isRange ? 'border-red-100 bg-red-100 text-red-900' :
                                                day.isBlocked ? 'border-amber-300 bg-palette-bege-rose text-palette-terracotta' :
                                                    'border-transparent bg-palette-perola text-[#51483f] hover:border-palette-azul-golfinho/40 hover:bg-palette-bege-rose',
                                        !day.isCurrentMonth && !day.isSelected ? 'opacity-40' : ''
                                    ]"
                                    :aria-label="`${formatDate(day.date)}${day.isBlocked ? ', blocked' : ''}`"
                                    @click="chooseCalendarDate(day.date)"
                                >
                                    {{ day.day }}
                                </button>
                            </div>
                            <div class="mt-4 flex flex-wrap gap-4 text-xs text-[#62594f]">
                                <span class="flex items-center gap-2"><i class="h-3 w-3 rounded bg-palette-terracotta/20"></i>Blocked date</span>
                                <span class="flex items-center gap-2"><i class="h-3 w-3 rounded bg-red-100"></i>Rentang pilihan</span>
                                <span class="flex items-center gap-2"><i class="h-3 w-3 rounded bg-[#953029]"></i>Tanggal pilihan</span>
                            </div>
                            <p v-if="blockedLoading" class="mt-3 text-sm text-[#788990]">Memuat blocked dates…</p>
                        </section>

                        <div class="space-y-5">
                            <section v-if="selectionStart && (blockedSelectionMode === 'single' || selectionEnd)" class="rounded-xl border border-red-200 bg-[#f8e9e6] p-4 sm:p-5">
                                <h3 class="font-bold text-red-950">Konfirmasi blocked date</h3>
                                <div v-if="blockedSelectionMode === 'single'" class="mt-3 text-sm">
                                    <p><span class="block text-[#a02f27]">Tanggal</span><strong>{{ formatDate(selectionStart) }}</strong></p>
                                </div>
                                <div v-else class="mt-3 grid grid-cols-2 gap-3 text-sm">
                                    <p><span class="block text-[#a02f27]">Start Date</span><strong>{{ formatDate(selectionStart) }}</strong></p>
                                    <p><span class="block text-[#a02f27]">End Date (eksklusif)</span><strong>{{ formatDate(selectionEnd) }}</strong></p>
                                </div>
                                <label class="mt-3 block text-sm font-medium">Reason
                                    <input v-model.trim="blockReason" class="mt-1 w-full rounded-lg border border-red-200 bg-palette-perola px-3 py-2" placeholder="Sudah dipesan">
                                </label>
                                <div class="mt-4 flex gap-2">
                                    <button type="button" class="flex-1 rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-2 text-sm font-semibold" :disabled="creatingBlockedDate" @click="cancelBlock">Cancel</button>
                                    <button type="button" class="flex-1 rounded-lg bg-[#953029] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" :disabled="creatingBlockedDate" @click="confirmBlock">{{ creatingBlockedDate ? "Menyimpan…" : "Confirm Block" }}</button>
                                </div>
                            </section>
                            <p v-else-if="selectionStart" class="rounded-lg bg-palette-perola p-3 text-sm text-[#62594f]">Start Date: <strong>{{ formatDate(selectionStart) }}</strong>. Pilih tanggal setelahnya sebagai End Date.</p>

                            <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                                <div class="mb-3 flex items-center justify-between">
                                    <h3 class="font-bold">Blocked dates tersimpan</h3>
                                    <button type="button" class="text-sm font-semibold text-[#953029] hover:underline" @click="loadBlockedDates">Muat ulang</button>
                                </div>
                                <p v-if="blockedLoading" class="py-4 text-sm text-[#788990]">Memuat data…</p>
                                <p v-else-if="!blockedDates.length" class="py-4 text-sm text-[#788990]">Belum ada tanggal yang diblokir.</p>
                                <div v-else class="max-h-[34rem] space-y-3 overflow-y-auto pr-1">
                                    <article v-for="blockedDate in blockedDates" :key="blockedDate.id" class="rounded-lg bg-palette-bege-rose p-3">
                                        <div v-if="editingBlockedId !== blockedDate.id" class="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p class="font-semibold text-amber-950">{{ formatBlockedDate(blockedDate) }}</p>
                                                <p class="mt-1 text-sm text-palette-terracotta">{{ blockedDate.source === "RESERVATION" ? "Sudah dipesan" : blockedDate.reason || "Tanpa alasan" }}</p>
                                                <p class="mt-1 break-all text-xs text-palette-terracotta/70">{{ blockedDate.id }}</p>
                                            </div>
                                            <div class="flex gap-2">
                                                <button type="button" class="rounded-md border border-amber-300 bg-palette-perola px-2.5 py-1.5 text-xs font-semibold" @click="beginBlockedEdit(blockedDate)">Edit</button>
                                                <button type="button" class="rounded-md border border-red-200 bg-palette-perola px-2.5 py-1.5 text-xs font-semibold text-[#a02f27]" @click="removeBlockedDate(blockedDate)">Hapus</button>
                                            </div>
                                        </div>
                                        <form v-else class="grid gap-2 sm:grid-cols-2" @submit.prevent="saveBlockedEdit">
                                            <label class="text-xs font-semibold">Start Date
                                                <input v-model="blockedEditForm.startDate" type="date" required class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <label class="text-xs font-semibold">End Date
                                                <input v-model="blockedEditForm.endDate" type="date" required class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <label v-if="blockedDate.source !== 'RESERVATION'" class="text-xs font-semibold sm:col-span-2">Reason
                                                <input v-model.trim="blockedEditForm.reason" class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <div class="flex gap-2 sm:col-span-2">
                                                <button type="submit" class="rounded-md bg-[#953029] px-3 py-1.5 text-xs font-semibold text-white">Simpan</button>
                                                <button type="button" class="rounded-md border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-1.5 text-xs font-semibold" @click="editingBlockedId = ''">Batal</button>
                                            </div>
                                        </form>
                                    </article>
                                </div>
                            </section>
                        </div>
                    </div>
                </section>

                <section v-else-if="activeTab === 'ratings'" class="space-y-6 p-5 sm:p-8">
                    <div class="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 class="text-xl font-bold">Rating & Ulasan Villa</h2>
                            <p class="text-sm text-[#788990]">Lihat ulasan per villa dan hapus ulasan yang tidak sesuai.</p>
                        </div>
                        <label class="w-full max-w-sm text-sm font-semibold">Pilih villa
                            <select v-model="selectedVillaId" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-2.5" :disabled="villasLoading || !villas.length">
                                <option value="" disabled>{{ villas.length ? "Pilih villa" : "Belum ada villa" }}</option>
                                <option v-for="villa in villas" :key="villa.id" :value="villa.id">{{ villa.name }}</option>
                            </select>
                        </label>
                    </div>
                    <div v-if="!selectedVillaId" class="rounded-lg bg-palette-bege-rose p-4 text-sm text-palette-terracotta">Tambahkan villa terlebih dahulu untuk mengelola rating.</div>
                    <template v-else>
                        <div class="grid gap-3 sm:grid-cols-3">
                            <article class="rounded-xl border border-palette-bege-rose p-4"><p class="text-sm text-[#788990]">Rata-rata rating</p><p class="mt-1 text-2xl font-bold">{{ villaRatings?.averageRating.toFixed(1) ?? '5.0' }} <span class="text-palette-terracotta">★</span></p></article>
                            <article class="rounded-xl border border-palette-bege-rose p-4"><p class="text-sm text-[#788990]">Jumlah ulasan</p><p class="mt-1 text-2xl font-bold">{{ villaRatings?.totalReviews ?? 0 }}</p></article>
                            <article class="rounded-xl border border-palette-bege-rose p-4 sm:col-span-3 lg:col-span-1">
                                <div class="mb-4 flex items-center justify-between gap-3">
                                    <div>
                                        <p class="text-sm font-semibold text-[#403a33]">Distribusi bintang</p>
                                        <p class="mt-0.5 text-xs text-[#788990]">Jumlah ulasan berdasarkan rating</p>
                                    </div>
                                    <span class="rounded-full bg-palette-bege-rose px-2.5 py-1 text-xs font-semibold text-palette-terracotta">{{ villaRatings?.totalReviews ?? 0 }} total</span>
                                </div>
                                <div class="space-y-2.5">
                                    <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="grid grid-cols-[2.25rem_minmax(0,1fr)_2rem] items-center gap-2.5">
                                        <span class="flex items-center gap-1 text-xs font-medium text-[#62594f]"><span>{{ star }}</span><span class="text-amber-400">★</span></span>
                                        <div class="h-2 overflow-hidden rounded-full bg-palette-bege-rose" role="progressbar" :aria-label="`${star} bintang`" :aria-valuenow="villaRatings?.distribution[String(star) as '1' | '2' | '3' | '4' | '5'] ?? 0" :aria-valuemin="0" :aria-valuemax="villaRatings?.totalReviews ?? 0">
                                            <div class="h-full rounded-full bg-amber-400 transition-all duration-300" :style="{ width: `${(villaRatings?.totalReviews ?? 0) ? ((villaRatings?.distribution[String(star) as '1' | '2' | '3' | '4' | '5'] ?? 0) / (villaRatings?.totalReviews ?? 1)) * 100 : 0}%` }" />
                                        </div>
                                        <span class="text-right text-xs tabular-nums text-[#788990]">{{ villaRatings?.distribution[String(star) as '1' | '2' | '3' | '4' | '5'] ?? 0 }}</span>
                                    </div>
                                </div>
                            </article>
                        </div>
                        <div class="flex items-center justify-between gap-3">
                            <h3 class="font-bold">Daftar ulasan</h3>
                            <button type="button" class="text-sm font-semibold text-[#953029] hover:underline" :disabled="ratingsLoading" @click="loadVillaRatings">Muat ulang</button>
                        </div>
                        <p v-if="ratingsLoading" class="py-8 text-center text-sm text-[#788990]">Memuat rating…</p>
                        <p v-else-if="!villaRatings?.ratings.length" class="rounded-lg bg-palette-perola p-5 text-sm text-[#788990]">Belum ada rating untuk villa ini.</p>
                        <div v-else class="max-h-[38rem] space-y-3 overflow-y-auto pr-1">
                            <article v-for="rating in villaRatings.ratings" :key="rating.id" class="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-palette-bege-rose p-4">
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-2"><h4 class="font-semibold">{{ rating.name || 'Tamu Villa' }}</h4><span class="rounded-full bg-palette-bege-rose px-2 py-1 text-xs font-semibold text-palette-terracotta">★ {{ rating.rating }}/5</span></div>
                                    <p class="mt-1 text-xs text-[#788990]">{{ new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(rating.createdAt)) }}</p>
                                    <p v-if="rating.review" class="mt-3 whitespace-pre-line break-words text-sm leading-6 text-[#62594f]">{{ rating.review }}</p>
                                    <p v-else class="mt-3 text-sm italic text-[#788990]">Tanpa komentar.</p>
                                    <p class="mt-2 break-all text-[11px] text-slate-300">{{ rating.id }}</p>
                                </div>
                                <button type="button" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-[#a02f27] hover:bg-[#f8e9e6] disabled:opacity-50" :disabled="deletingRatingId === rating.id" @click="removeVillaRating(rating)">{{ deletingRatingId === rating.id ? 'Menghapus…' : 'Hapus' }}</button>
                            </article>
                        </div>
                    </template>
                </section>

                <section v-else class="space-y-7 p-5 sm:p-8">
                    <div class="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 class="text-xl font-bold">Special Price (Harga Khusus)</h2>
                            <p class="text-sm text-[#788990]">Klik tanggal untuk memilih satu, atau tahan dan geser (drag) untuk memilih banyak tanggal. Harga khusus akan menggantikan harga normal pada tanggal tersebut.</p>
                        </div>
                        <label class="w-full max-w-sm text-sm font-semibold">Pilih villa
                            <select v-model="selectedVillaId" class="mt-1 w-full rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-2.5" :disabled="villasLoading || !villas.length">
                                <option value="" disabled>{{ villas.length ? "Pilih villa" : "Belum ada villa" }}</option>
                                <option v-for="villa in villas" :key="villa.id" :value="villa.id">{{ villa.name }}</option>
                            </select>
                        </label>
                    </div>

                    <div v-if="!selectedVillaId" class="rounded-lg bg-palette-bege-rose p-4 text-sm text-palette-terracotta">Tambahkan villa terlebih dahulu untuk mengelola harga khusus.</div>
                    <div v-else class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]">
                        <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                            <div class="mb-4 flex items-center justify-between gap-4">
                                <button type="button" aria-label="Bulan sebelumnya" class="grid h-10 w-10 place-items-center rounded-lg border border-palette-azul-golfinho/40 text-xl hover:bg-palette-perola" @click="moveSpecialMonth(-1)">‹</button>
                                <h3 class="text-lg font-bold capitalize">{{ specialMonthLabel }}</h3>
                                <button type="button" aria-label="Bulan berikutnya" class="grid h-10 w-10 place-items-center rounded-lg border border-palette-azul-golfinho/40 text-xl hover:bg-palette-perola" @click="moveSpecialMonth(1)">›</button>
                            </div>
                            <div class="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#788990] sm:gap-2">
                                <span v-for="day in ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']" :key="day" class="py-2">{{ day }}</span>
                            </div>
                            <div class="grid select-none grid-cols-7 gap-1 sm:gap-2" @pointerleave="endSpecialDrag" @pointermove="onSpecialGridPointerMove" @pointerup="endSpecialDrag" @pointercancel="endSpecialDrag">
                                <button
                                    v-for="day in specialCalendarDays"
                                    :key="day.date"
                                    type="button"
                                    :data-special-date="day.date"
                                    class="flex h-12 flex-col items-center justify-center rounded-lg border text-sm font-semibold transition sm:h-14"
                                    :class="[
                                        day.isSelected ? 'border-[#953029] bg-[#953029] text-white ring-2 ring-red-200' :
                                            day.specialPrice ? 'border-amber-300 bg-palette-bege-rose text-amber-950' :
                                                'border-transparent bg-palette-perola text-[#51483f] hover:border-palette-azul-golfinho/40 hover:bg-palette-bege-rose',
                                        !day.isCurrentMonth && !day.isSelected ? 'opacity-40' : ''
                                    ]"
                                    :aria-label="`${formatDate(day.date)}${day.specialPrice ? `, harga khusus ${formatDate(day.date)}` : ''}`"
                                    @pointerdown.prevent="beginSpecialDrag(day.date)"
                                    @pointerenter="extendSpecialDrag(day.date)"
                                    @pointerup="endSpecialDrag"
                                >
                                    <span>{{ day.day }}</span>
                                    <span v-if="day.specialPrice" class="text-[10px] font-medium leading-none" :class="day.isSelected ? 'text-white/90' : 'text-palette-terracotta'">
                                        {{ formatCompactPrice(day.specialPrice.price) }}
                                    </span>
                                </button>
                            </div>
                            <div class="mt-4 flex flex-wrap gap-4 text-xs text-[#62594f]">
                                <span class="flex items-center gap-2"><i class="h-3 w-3 rounded bg-palette-terracotta/20"></i>Sudah ada harga khusus</span>
                                <span class="flex items-center gap-2"><i class="h-3 w-3 rounded bg-[#953029]"></i>Tanggal dipilih</span>
                            </div>
                            <p class="mt-2 text-xs text-[#788990]">Tips: tahan klik lalu geser melewati beberapa tanggal untuk memilih sekaligus.</p>
                            <p v-if="specialLoading" class="mt-3 text-sm text-[#788990]">Memuat harga khusus…</p>
                        </section>

                        <div class="space-y-5">
                            <section class="rounded-xl border border-red-200 bg-[#f8e9e6] p-4 sm:p-5">
                                <h3 class="font-bold text-red-950">Tambah harga khusus</h3>
                                <p class="mt-1 text-sm text-red-800">
                                    {{ selectedSpecialDates.length ? `${selectedSpecialDates.length} tanggal dipilih: ${formatSelectedSpecialDates}` : "Belum ada tanggal dipilih." }}
                                </p>
                                <form class="mt-3 space-y-3" @submit.prevent="submitSpecialPrices">
                                    <label class="block text-sm font-medium">Harga khusus per malam (Rp)
                                        <input v-model="specialPriceInput" type="number" min="1" step="1" required placeholder="Contoh: 2500000" class="mt-1 w-full rounded-lg border border-red-200 bg-palette-perola px-3 py-2">
                                    </label>
                                    <label class="block text-sm font-medium">Label <span class="font-normal text-[#788990]">(opsional)</span>
                                        <input v-model.trim="specialLabelInput" maxlength="150" placeholder="Contoh: Libur Natal" class="mt-1 w-full rounded-lg border border-red-200 bg-palette-perola px-3 py-2">
                                    </label>
                                    <div class="flex flex-wrap items-center gap-2 text-sm">
                                        <button type="submit" class="flex-1 rounded-lg bg-[#953029] px-3 py-2 font-semibold text-white disabled:opacity-50" :disabled="savingSpecial || !selectedSpecialDates.length">
                                            {{ savingSpecial ? "Menyimpan…" : `Simpan ${selectedSpecialDates.length || ""} tanggal` }}
                                        </button>
                                        <button type="button" class="rounded-lg border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-2 font-semibold" :disabled="savingSpecial" @click="clearSpecialSelection">Batal</button>
                                    </div>
                                    <p v-if="specialPriceInput && selectedSpecialDates.length" class="text-xs text-[#62594f]">Total untuk {{ selectedSpecialDates.length }} malam: Rp{{ specialSelectedTotal.toLocaleString("id-ID") }}</p>
                                </form>
                            </section>

                            <section class="rounded-xl border border-palette-bege-rose p-4 sm:p-5">
                                <div class="mb-3 flex items-center justify-between">
                                    <h3 class="font-bold">Harga khusus tersimpan</h3>
                                    <button type="button" class="text-sm font-semibold text-[#953029] hover:underline" @click="loadSpecialPrices">Muat ulang</button>
                                </div>
                                <p v-if="specialLoading" class="py-4 text-sm text-[#788990]">Memuat data…</p>
                                <p v-else-if="!specialPrices.length" class="py-4 text-sm text-[#788990]">Belum ada harga khusus.</p>
                                <div v-else class="max-h-[30rem] space-y-3 overflow-y-auto pr-1">
                                    <article v-for="specialPrice in specialPrices" :key="specialPrice.id" class="rounded-lg bg-palette-bege-rose p-3">
                                        <div v-if="editingSpecialId !== specialPrice.id" class="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p class="font-semibold text-amber-950">{{ formatDate(specialPrice.date) }}</p>
                                                <p class="mt-1 text-sm font-semibold text-palette-terracotta">Rp{{ specialPrice.price.toLocaleString("id-ID") }} / malam</p>
                                                <p v-if="specialPrice.label" class="mt-1 text-sm text-palette-terracotta">{{ specialPrice.label }}</p>
                                                <p class="mt-1 break-all text-xs text-palette-terracotta/70">{{ specialPrice.id }}</p>
                                            </div>
                                            <div class="flex gap-2">
                                                <button type="button" class="rounded-md border border-amber-300 bg-palette-perola px-2.5 py-1.5 text-xs font-semibold" @click="beginSpecialEdit(specialPrice)">Edit</button>
                                                <button type="button" class="rounded-md border border-red-200 bg-palette-perola px-2.5 py-1.5 text-xs font-semibold text-[#a02f27]" @click="removeSpecialPrice(specialPrice)">Hapus</button>
                                            </div>
                                        </div>
                                        <form v-else class="grid gap-2 sm:grid-cols-2" @submit.prevent="saveSpecialEdit">
                                            <label class="text-xs font-semibold">Tanggal
                                                <input v-model="specialEditForm.date" type="date" required class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <label class="text-xs font-semibold">Harga (Rp)
                                                <input v-model="specialEditForm.price" type="number" min="1" step="1" required class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <label class="text-xs font-semibold sm:col-span-2">Label
                                                <input v-model.trim="specialEditForm.label" maxlength="150" class="mt-1 w-full rounded-md border border-amber-300 px-2 py-1.5 text-sm">
                                            </label>
                                            <div class="flex gap-2 sm:col-span-2">
                                                <button type="submit" class="rounded-md bg-[#953029] px-3 py-1.5 text-xs font-semibold text-white">Simpan</button>
                                                <button type="button" class="rounded-md border border-palette-azul-golfinho/40 bg-palette-perola px-3 py-1.5 text-xs font-semibold" @click="editingSpecialId = ''">Batal</button>
                                            </div>
                                        </form>
                                    </article>
                                </div>
                            </section>
                        </div>
                    </div>
                </section>
            </div>
        </section>
    </main>
</template>
