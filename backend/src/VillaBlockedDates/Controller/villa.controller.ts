import express from "express"
import type { Router } from "express"
import { requireAdminRole, requireAdminSession, requireTrustedOrigin } from "../../midlewere/admin-auth.middleware.js"
import {
    CreateBlockedDateHandler,
    DeleteBlockedDateHandler,
    GetBlockedDateByIdHandler,
    GetBlockedDatesHandler,
    UpdateBlockedDateHandler
} from "../Handler/villa.handler.js"

const router: Router = express.Router()

// Middleware dipasang per-route (bukan router.use) agar tidak memblokir
// router lain yang di-mount pada prefix /v1 yang sama.
const adminOnly = [requireAdminSession, requireTrustedOrigin, requireAdminRole("SUPER_ADMIN", "ADMIN")]

router.get("/villas/:villaId/blocked-dates", GetBlockedDatesHandler)

router.post("/villas/:villaId/blocked-dates", ...adminOnly, CreateBlockedDateHandler)
router.get("/villas/:villaId/blocked-dates/:id", ...adminOnly, GetBlockedDateByIdHandler)
router.patch("/villas/:villaId/blocked-dates/:id", ...adminOnly, UpdateBlockedDateHandler)
router.delete("/villas/:villaId/blocked-dates/:id", ...adminOnly, DeleteBlockedDateHandler)

export default router
