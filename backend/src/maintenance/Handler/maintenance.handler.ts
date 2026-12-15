import type { Request, Response } from "express"
import {
    CreateMaintenanceNotificationService,
    DeleteMaintenanceNotificationService,
    GetActiveMaintenanceNotificationsService,
    GetMaintenanceNotificationsService,
    MaintenanceNotFoundError,
    MaintenanceValidationError,
    UpdateMaintenanceNotificationService
} from "../Service/maintenance.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

const handleError = (res: Response, error: unknown, fallback: string) => {
    if (error instanceof MaintenanceValidationError) {
        res.status(400).json({ success: false, message: error.message })
        return
    }

    if (error instanceof MaintenanceNotFoundError) {
        res.status(404).json({ success: false, message: error.message })
        return
    }

    console.error(`${fallback}:`, error)
    res.status(500).json({ success: false, message: getErrorMessage(error) })
}

export const GetActiveMaintenanceNotificationsHandler = async (_req: Request, res: Response) => {
    try {
        const notifications = await GetActiveMaintenanceNotificationsService()
        res.status(200).json({ success: true, data: notifications })
    } catch (error) {
        handleError(res, error, "Gagal memuat notifikasi maintenance")
    }
}

export const GetMaintenanceNotificationsHandler = async (_req: Request, res: Response) => {
    try {
        const notifications = await GetMaintenanceNotificationsService()
        res.status(200).json({ success: true, data: notifications })
    } catch (error) {
        handleError(res, error, "Gagal memuat daftar notifikasi maintenance")
    }
}

export const CreateMaintenanceNotificationHandler = async (req: Request, res: Response) => {
    try {
        const notification = await CreateMaintenanceNotificationService(req.body)
        res.status(201).json({
            success: true,
            message: "Notifikasi maintenance berhasil dibuat.",
            data: notification
        })
    } catch (error) {
        handleError(res, error, "Gagal membuat notifikasi maintenance")
    }
}

export const UpdateMaintenanceNotificationHandler = async (req: Request, res: Response) => {
    try {
        const notification = await UpdateMaintenanceNotificationService(req.params.id, req.body)
        res.status(200).json({
            success: true,
            message: "Notifikasi maintenance berhasil diubah.",
            data: notification
        })
    } catch (error) {
        handleError(res, error, "Gagal mengubah notifikasi maintenance")
    }
}

export const DeleteMaintenanceNotificationHandler = async (req: Request, res: Response) => {
    try {
        await DeleteMaintenanceNotificationService(req.params.id)
        res.status(200).json({
            success: true,
            message: "Notifikasi maintenance berhasil dihapus."
        })
    } catch (error) {
        handleError(res, error, "Gagal menghapus notifikasi maintenance")
    }
}
