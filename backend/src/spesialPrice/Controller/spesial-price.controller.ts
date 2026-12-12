import express from "express"
import type { Router } from "express"
import { requireAdminRole, requireAdminSession, requireTrustedOrigin } from "../../midlewere/admin-auth.middleware.js"
import {
    CreateSpecialPriceHandler,
    CreateSpecialPricesHandler,
    DeleteSpecialPriceHandler,
    GetSpecialPriceByIdHandler,
    GetSpecialPricesHandler,
    UpdateSpecialPriceHandler
} from "../Handler/spesial-price.handler.js"

const router: Router = express.Router()

// Middleware dipasang per-route (bukan router.use) agar tidak memblokir
// router lain yang di-mount pada prefix /v1 yang sama.
const adminOnly = [requireAdminSession, requireTrustedOrigin, requireAdminRole("SUPER_ADMIN", "ADMIN")]

// Publik: dibutuhkan halaman detail villa untuk menampilkan harga khusus per tanggal.
router.get("/villas/:villaId/special-prices", GetSpecialPricesHandler)

// Bulk: tambah banyak tanggal sekaligus (multi-select / drag pada kalender admin).
// Didefinisikan sebelum route :id agar "bulk" tidak dianggap sebagai id.
router.post("/villas/:villaId/special-prices/bulk", ...adminOnly, CreateSpecialPricesHandler)
router.get("/villas/:villaId/special-prices/:id", ...adminOnly, GetSpecialPriceByIdHandler)
router.post("/villas/:villaId/special-prices", ...adminOnly, CreateSpecialPriceHandler)
router.patch("/villas/:villaId/special-prices/:id", ...adminOnly, UpdateSpecialPriceHandler)
router.delete("/villas/:villaId/special-prices/:id", ...adminOnly, DeleteSpecialPriceHandler)

export default router
