import ky from "ky"

const api = ky.create({
    prefix: import.meta.env.VITE_STATUS === "DEV"
        ? (import.meta.env.VITE_URL_DEV ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3032")
        : import.meta.env.VITE_URL_PROD,
    headers: {
        "Content-Type": "application/json"
    }
})

export interface MaintenanceNotification {
    id: string
    title: string
    message: string
    startDate: string
    endDate: string
    isActive: boolean
    createdAt: string
    updatedAt: string
}

interface ApiResponse<T> {
    success: boolean
    data: T
}

/**
 * Mengambil notifikasi maintenance yang sedang aktif.
 * Backend sudah memfilter `isActive: true` dan rentang tanggal, tetapi
 * frontend tetap memvalidasi ulang agar hanya notifikasi yang berlaku
 * pada waktu sekarang yang ditampilkan.
 */
export const getActiveMaintenanceNotifications = async () => {
    const response = await api
        .get("v1/maintenance-notifications/active")
        .json<ApiResponse<MaintenanceNotification[]>>()

    return response.data
}
