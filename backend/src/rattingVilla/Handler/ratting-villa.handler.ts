import type { Request, Response } from "express"
import {
    CreateVillaRatingService,
    DeleteVillaRatingService,
    GetVillaRatingsService,
    RattingVillaDuplicateError,
    RattingVillaNotFoundError,
    RattingVillaValidationError
} from "../Service/ratting-villa.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

const handleError = (res: Response, error: unknown, fallback: string) => {
    if (error instanceof RattingVillaValidationError) {
        res.status(400).json({ success: false, message: error.message })
        return
    }
    if (error instanceof RattingVillaDuplicateError) {
        res.status(409).json({ success: false, message: error.message })
        return
    }
    if (error instanceof RattingVillaNotFoundError) {
        res.status(404).json({ success: false, message: error.message })
        return
    }

    console.error(`${fallback}:`, error)
    res.status(500).json({ success: false, message: getErrorMessage(error) })
}

export const GetVillaRatingsHandler = async (req: Request, res: Response) => {
    try {
        const result = await GetVillaRatingsService(req.params.villaId)
        res.status(200).json({ success: true, data: result })
    } catch (error) {
        handleError(res, error, "Gagal memuat rating villa")
    }
}

export const CreateVillaRatingHandler = async (req: Request, res: Response) => {
    try {
        const clientIp = req.ip || req.socket.remoteAddress || "unknown"
        const userAgent = req.get("user-agent") || "unknown"
        const headerGuestKey = req.get("x-guest-key")
        const bodyWithGuestKey =
            typeof req.body === "object" && req.body !== null
                ? {
                      ...req.body,
                      ...(headerGuestKey && !("guestKey" in req.body) ? { guestKey: headerGuestKey } : {})
                  }
                : req.body

        const result = await CreateVillaRatingService(
            req.params.villaId,
            bodyWithGuestKey,
            `${clientIp}:${userAgent}`
        )
        res.status(201).json({
            success: true,
            message: "Terima kasih! Rating Anda berhasil dikirim.",
            data: result
        })
    } catch (error) {
        handleError(res, error, "Gagal menyimpan rating villa")
    }
}

export const DeleteVillaRatingHandler = async (req: Request, res: Response) => {
    try {
        const result = await DeleteVillaRatingService(req.params.villaId, req.params.id)
        res.status(200).json({
            success: true,
            message: "Rating villa berhasil dihapus.",
            data: result
        })
    } catch (error) {
        handleError(res, error, "Gagal menghapus rating villa")
    }
}
