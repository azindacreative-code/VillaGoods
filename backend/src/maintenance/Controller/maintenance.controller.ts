import express from "express"
import rateLimit from "express-rate-limit"
import type { Router } from "express"
import { requireDeveloperApiKey } from "../../midlewere/dev-only.middleware.js"
import {
    CreateMaintenanceNotificationHandler,
    DeleteMaintenanceNotificationHandler,
    GetActiveMaintenanceNotificationsHandler,
    GetMaintenanceNotificationsHandler,
    UpdateMaintenanceNotificationHandler
} from "../Handler/maintenance.handler.js"

export const MaintenancePublicRouter: Router = express.Router()
export const MaintenanceDeveloperRouter: Router = express.Router()

const publicReadRateLimit = rateLimit({
    windowMs: 60 * 1000,
    limit: 120
})

// Publik: dipakai halaman home untuk menampilkan notifikasi maintenance yang sedang aktif.
MaintenancePublicRouter.get(
    "/maintenance-notifications/active",
    publicReadRateLimit,
    GetActiveMaintenanceNotificationsHandler
)

// Khusus developer: wajib menyertakan API key developer.
MaintenanceDeveloperRouter.use(requireDeveloperApiKey)

MaintenanceDeveloperRouter.get("/maintenance-notifications", GetMaintenanceNotificationsHandler)
MaintenanceDeveloperRouter.post("/maintenance-notifications", CreateMaintenanceNotificationHandler)
MaintenanceDeveloperRouter.patch("/maintenance-notifications/:id", UpdateMaintenanceNotificationHandler)
MaintenanceDeveloperRouter.delete("/maintenance-notifications/:id", DeleteMaintenanceNotificationHandler)
