import ky, { HTTPError } from "ky"

const api = ky.create({
    prefix: import.meta.env.VITE_STATUS === "DEV"
        ? (import.meta.env.VITE_URL_DEV ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3032")
        : import.meta.env.VITE_URL_PROD,
    credentials: "include",
    headers: {
        "Content-Type": "application/json"
    }
})

export type ReservationStatus = "PENDING" | "CONFIRMED" | "CANCELLED"
export type PaymentMethod = "BANK_TRANSFER" | "QRIS" | "E_WALLET" | "CASH"
export type DayType = "WEEKDAY" | "FRIDAY" | "SATURDAY"

export interface VillaPrice {
    id: string
    villaId: string
    dayType: DayType
    price: number
}

export interface Villa {
    id: string
    name: string
    location: string | null
    coordinate: string | null
    guests: number
    beds: number | null
    bedrooms: number
    bathrooms: number
    facilities: string[]
    images: string[]
    prices: VillaPrice[]
    averageRating?: number
    totalReviews?: number
}

export interface VillaRating {
    id: string
    villaId: string
    rating: number
    name: string | null
    review: string | null
    createdAt: string
    updatedAt: string
}

export interface VillaRatingSummary {
    averageRating: number
    totalReviews: number
    distribution: Record<"1" | "2" | "3" | "4" | "5", number>
    ratings: VillaRating[]
}

export interface VillaRatingPayload {
    rating: number
    name?: string
    review?: string
    guestKey?: string
}

export interface CreateVillaRatingResult {
    rating: VillaRating
    averageRating: number
    totalReviews: number
    distribution: Record<"1" | "2" | "3" | "4" | "5", number>
}

export interface DeleteVillaRatingResult {
    deletedId: string
    averageRating: number
    totalReviews: number
    distribution: Record<"1" | "2" | "3" | "4" | "5", number>
}

export interface BlockedDate {
    id: string
    villaId: string
    startDate: string
    endDate: string
    reason: string | null
    createdAt: string
    source?: "BLOCKED_DATE" | "RESERVATION"
}

export interface SpecialPrice {
    id: string
    villaId: string
    date: string
    price: number
    label: string | null
    createdAt: string
    updatedAt: string
}
export interface Reservation {
    id: string
    villaId: string
    name: string
    email: string
    checkIn: string
    checkOut: string
    phoneNum: string
    guestCount: number
    notes: string | null
    estimateTotal: number
    paymentMethod: PaymentMethod
    status: ReservationStatus
    expiredAt: string
    createdAt: string
    villa?: Villa
}

interface ApiResponse<T> {
    success: boolean
    message?: string
    data: T
}

interface ReservationListResponse {
    success: boolean
    data: Reservation[]
    total: number
    pagination: {
        page: number
        limit: number
        totalPages: number
    }
}

export interface VillaPricePayload {
    dayType: DayType
    price: number
}

export interface VillaPayload {
    name: string
    location: string | null
    coordinate: string | null
    guests: number
    beds: number | null
    bedrooms: number
    bathrooms: number
    facilities: string[]
    images: string[]
    prices: VillaPricePayload[]
}

export interface ReservationPayload {
    villaId: string
    name: string
    email: string
    checkIn: string
    checkOut: string
    phoneNum: string
    guestCount: number
    notes?: string
    paymentMethod: PaymentMethod
}

export interface ReservationDatePayload {
    checkIn: string
    checkOut: string
}

export interface BlockedDatePayload {
    startDate: string
    endDate: string
    reason: string
}

export interface SpecialPricePayload {
    date: string
    price: number
    label?: string | null
}

export interface ReservationFilters {
    page: number
    limit: number
    status?: ReservationStatus
    villaId?: string
    startDate?: string
    endDate?: string
    sortOrder: "asc" | "desc"
}

export const getVillaPrice = (villa: Villa, dayType: DayType): number => {
    return villa.prices.find((p) => p.dayType === dayType)?.price ?? 0
}

export const formatVillaPrices = (villa: Villa): string => {
    const weekday = getVillaPrice(villa, "WEEKDAY")
    const friday = getVillaPrice(villa, "FRIDAY")
    const saturday = getVillaPrice(villa, "SATURDAY")
    return `Weekday Rp${weekday.toLocaleString("id-ID")} · Jumat Rp${friday.toLocaleString("id-ID")} · Sabtu Rp${saturday.toLocaleString("id-ID")}`
}

export const getDashboardVillas = async () => {
    const response = await api.get("v1/admin/villas").json<ApiResponse<Villa[]>>()
    return response.data
}

export const getDashboardVilla = async (id: string) => {
    const response = await api.get(`v1/admin/villas/${id}`).json<ApiResponse<Villa>>()
    return response.data
}

export const createDashboardVilla = async (payload: VillaPayload) => {
    const response = await api.post("v1/admin/villas", { json: payload }).json<ApiResponse<Villa>>()
    return response.data
}

export const updateDashboardVilla = async (id: string, payload: Partial<VillaPayload>) => {
    const response = await api.patch(`v1/admin/villas/${id}`, { json: payload }).json<ApiResponse<Villa>>()
    return response.data
}

export const deleteDashboardVilla = async (id: string) => {
    await api.delete(`v1/admin/villas/${id}`)
}

export const getDashboardBlockedDates = async (villaId: string) => {
    const response = await api.get(`v1/villas/${villaId}/blocked-dates`).json<ApiResponse<BlockedDate[]>>()
    return response.data
}

export const getDashboardBlockedDate = async (villaId: string, id: string) => {
    const response = await api.get(`v1/villas/${villaId}/blocked-dates/${id}`).json<ApiResponse<BlockedDate>>()
    return response.data
}

export const createDashboardBlockedDate = async (villaId: string, payload: BlockedDatePayload) => {
    const response = await api.post(`v1/villas/${villaId}/blocked-dates`, { json: payload }).json<ApiResponse<BlockedDate>>()
    return response.data
}

export const updateDashboardBlockedDate = async (villaId: string, id: string, payload: BlockedDatePayload) => {
    const response = await api.patch(`v1/villas/${villaId}/blocked-dates/${id}`, { json: payload }).json<ApiResponse<BlockedDate>>()
    return response.data
}

export const deleteDashboardBlockedDate = async (villaId: string, id: string) => {
    await api.delete(`v1/villas/${villaId}/blocked-dates/${id}`)
}

export const getDashboardSpecialPrices = async (villaId: string) => {
    const response = await api.get(`v1/villas/${villaId}/special-prices`).json<ApiResponse<SpecialPrice[]>>()
    return response.data
}

export const getDashboardSpecialPrice = async (villaId: string, id: string) => {
    const response = await api.get(`v1/villas/${villaId}/special-prices/${id}`).json<ApiResponse<SpecialPrice>>()
    return response.data
}

export const createDashboardSpecialPrice = async (villaId: string, payload: SpecialPricePayload) => {
    const response = await api.post(`v1/villas/${villaId}/special-prices`, { json: payload }).json<ApiResponse<SpecialPrice>>()
    return response.data
}

export const createDashboardSpecialPrices = async (villaId: string, prices: SpecialPricePayload[]) => {
    const response = await api.post(`v1/villas/${villaId}/special-prices/bulk`, { json: { prices } }).json<ApiResponse<SpecialPrice[]>>()
    return response.data
}

export const updateDashboardSpecialPrice = async (villaId: string, id: string, payload: Partial<SpecialPricePayload>) => {
    const response = await api.patch(`v1/villas/${villaId}/special-prices/${id}`, { json: payload }).json<ApiResponse<SpecialPrice>>()
    return response.data
}

export const deleteDashboardSpecialPrice = async (villaId: string, id: string) => {
    await api.delete(`v1/villas/${villaId}/special-prices/${id}`)
}

export const getVillaRatings = async (villaId: string) => {
    const response = await api.get(`v1/villas/${villaId}/ratings`).json<ApiResponse<VillaRatingSummary>>()
    return response.data
}

export const createVillaRating = async (villaId: string, payload: VillaRatingPayload) => {
    const response = await api.post(`v1/villas/${villaId}/ratings`, {
        json: payload,
        headers: payload.guestKey ? { "x-guest-key": payload.guestKey } : undefined
    }).json<ApiResponse<CreateVillaRatingResult>>()
    return response.data
}

export const getDashboardVillaRatings = async (villaId: string) => {
    const response = await api.get(`v1/admin/villas/${villaId}/ratings`).json<ApiResponse<VillaRatingSummary>>()
    return response.data
}

export const deleteDashboardVillaRating = async (villaId: string, id: string) => {
    const response = await api.delete(`v1/admin/villas/${villaId}/ratings/${id}`).json<ApiResponse<DeleteVillaRatingResult>>()
    return response.data
}

export const getDashboardReservationStats = async () => {
    const response = await api.get("v1/admin/reservations/stats").json<ApiResponse<Record<ReservationStatus, number>>>()
    return response.data
}

export const getDashboardReservations = async (filters: ReservationFilters) => {
    const searchParams = Object.fromEntries(
        Object.entries(filters).filter((entry): entry is [string, string | number] => entry[1] !== undefined)
    )
    return await api.get("v1/admin/reservations", { searchParams }).json<ReservationListResponse>()
}

export const getDashboardReservation = async (id: string) => {
    const response = await api.get(`v1/admin/reservations/${id}`).json<ApiResponse<Reservation>>()
    return response.data
}

export const getDashboardPublicReservation = async (id: string) => {
    const response = await api.get(`v1/reservations/${id}`).json<ApiResponse<Reservation>>()
    return response.data
}

export const createDashboardReservation = async (payload: ReservationPayload) => {
    const response = await api.post("v1/reservations", { json: payload }).json<ApiResponse<Reservation>>()
    return response.data
}

export const updateDashboardReservationStatus = async (id: string, status: ReservationStatus) => {
    const response = await api.patch(`v1/admin/reservations/${id}/status`, { json: { status } }).json<ApiResponse<Reservation>>()
    return response.data
}

export const updateDashboardReservationDates = async (id: string, payload: ReservationDatePayload) => {
    const response = await api.patch(`v1/admin/reservations/${id}/dates`, { json: payload }).json<ApiResponse<Reservation>>()
    return response.data
}

export const getDashboardApiErrorMessage = async (error: unknown) => {
    if (error instanceof HTTPError) {
        const response = await error.response.clone().json<{ message?: unknown }>().catch(() => null)
        const message = Array.isArray(response?.message)
            ? response.message.filter((item): item is string => typeof item === "string").join(", ")
            : typeof response?.message === "string"
                ? response.message
                : undefined

        return message?.trim() || "Permintaan gagal. Silakan coba kembali."
    }

    return "Tidak dapat terhubung ke server. Silakan coba lagi."
}
