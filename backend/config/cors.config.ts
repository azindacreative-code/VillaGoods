import "dotenv/config"
import cors from "cors"

const normalizeOrigin = (value: string | undefined) => {
    const trimmed = value?.trim()
    if (!trimmed) return undefined

    try {
        // Origin header tidak mengandung slash akhir/path/query — bandingkan selalu origin saja.
        return new URL(trimmed).origin
    } catch {
        return undefined
    }
}

const allowedOrigins = new Set(
    [
        // Local Vite defaults; include localhost dan 127.0.0.1 karena browser menganggapnya origin berbeda.
        "http://localhost:3031",
        "http://127.0.0.1:3031",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        normalizeOrigin(process.env.DEV_URL),
        normalizeOrigin(process.env.PROD_URL)
    ].filter((origin): origin is string => Boolean(origin))
)

const method = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
const allowedHeaders = [
    "Content-Type",
    "Authorization",
    "X-Guest-Key",
    "X-Api-Key",
    "X-Developer-Api-Key",
    "X-Developer-Secret"
]

export const isAllowedOrigin = (origin: string | undefined) =>
    Boolean(origin && allowedOrigins.has(origin))

export const configCors = cors({
    origin: (origin, callback) => {
        // Requests tanpa Origin (misalnya health checks server-side) bukan CORS browser.
        if (!origin || isAllowedOrigin(origin)) {
            callback(null, true)
            return
        }

        callback(new Error("Origin tidak diizinkan oleh kebijakan CORS."))
    },
    methods: method,
    allowedHeaders,
    credentials: true,
    optionsSuccessStatus: 204
})
