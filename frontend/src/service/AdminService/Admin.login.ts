import ky, { HTTPError } from "ky"

const api = ky.create({
    prefix: import.meta.env.VITE_STATUS === "DEV"
        ? (import.meta.env.VITE_URL_DEV ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3032")
        : (import.meta.env.VITE_URL_PROD ?? import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3032"),
    credentials: "include",
    headers: {
        "Content-Type": "application/json"
    }
})

export interface AdminLoginPayload {
    name: string
    email: string
    password: string
}

interface AdminLoginResponse {
    succses: boolean
    message: string
    data: {
        admin: {
            id: string
            name: string
            email: string
        }
    }
}

interface ApiErrorResponse {
    message?: string | string[]
}

export const loginAdmin = async (payload: AdminLoginPayload) => {
    return api.post("v1/auth/admin", { json: payload }).json<AdminLoginResponse>()
}

export const isAdminSessionValid = async () => {
    await api.get("v1/auth/admin/session")
    return true
}

export const getApiErrorMessage = async (error: unknown) => {
    if (error instanceof HTTPError) {
        const response = await error.response.json<ApiErrorResponse>().catch(() => null)
        const message = Array.isArray(response?.message)
            ? response.message.join(", ")
            : response?.message

        return typeof message === "string" && message.trim()
            ? message
            : "Login gagal. Silakan periksa kembali data Anda."
    }

    return "Tidak dapat terhubung ke server. Silakan coba lagi."
}
