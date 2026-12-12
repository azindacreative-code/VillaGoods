import express, { type Router } from "express"
import rateLimit from "express-rate-limit"
import {
    requireAdminRole,
    requireAdminSession,
    requireTrustedOrigin
} from "../../midlewere/admin-auth.middleware.js"
import {
    CreateVillaRatingHandler,
    DeleteVillaRatingHandler,
    GetVillaRatingsHandler
} from "../Handler/ratting-villa.handler.js"

const router: Router = express.Router()

const adminOnly = [requireAdminSession, requireTrustedOrigin, requireAdminRole("SUPER_ADMIN", "ADMIN")]

const readRatingRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 100
})

const createRatingRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        success: false,
        message: "Terlalu banyak pengiriman ulasan. Silakan coba lagi beberapa saat lagi."
    }
})

// Publik: tamu dapat melihat dan mengirim rating/ulasan tanpa login.
router.get("/villas/:villaId/ratings", readRatingRateLimit, GetVillaRatingsHandler)
router.post("/villas/:villaId/ratings", createRatingRateLimit, CreateVillaRatingHandler)

// Admin: mengelola dan menghapus rating/ulasan tiap villa.
router.get("/admin/villas/:villaId/ratings", ...adminOnly, GetVillaRatingsHandler)
router.delete("/admin/villas/:villaId/ratings/:id", ...adminOnly, DeleteVillaRatingHandler)

export default router
