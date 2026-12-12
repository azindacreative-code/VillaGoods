import type { Request, Response } from "express"
import {
    CreateSpecialPriceService,
    CreateSpecialPricesService,
    DeleteSpecialPriceService,
    GetSpecialPriceByIdService,
    GetSpecialPricesService,
    SpecialPriceValidationError,
    UpdateSpecialPriceService
} from "../Service/spesial-price.service.js"

const getErrorMessage = (error: unknown) => {
    return error instanceof Error ? error.message : "Terjadi kesalahan pada server."
}

const handleError = (res: Response, error: unknown, fallback: string) => {
    if (error instanceof SpecialPriceValidationError) {
        res.status(400).json({ success: false, message: error.message })
        return
    }

    console.error(`${fallback}:`, error)
    res.status(400).json({ success: false, message: getErrorMessage(error) })
}

export const GetSpecialPricesHandler = async (req: Request, res: Response) => {
    try {
        const specialPrices = await GetSpecialPricesService(req.params.villaId)
        res.status(200).json({ success: true, data: specialPrices })
    } catch (error) {
        handleError(res, error, "Gagal memuat special price")
    }
}

export const GetSpecialPriceByIdHandler = async (req: Request, res: Response) => {
    try {
        const specialPrice = await GetSpecialPriceByIdService(req.params.villaId, req.params.id)
        res.status(200).json({ success: true, data: specialPrice })
    } catch (error) {
        handleError(res, error, "Gagal memuat detail special price")
    }
}

export const CreateSpecialPriceHandler = async (req: Request, res: Response) => {
    try {
        const specialPrice = await CreateSpecialPriceService(req.params.villaId, req.body)
        res.status(201).json({ success: true, message: "Special price berhasil dibuat.", data: specialPrice })
    } catch (error) {
        handleError(res, error, "Gagal membuat special price")
    }
}

export const CreateSpecialPricesHandler = async (req: Request, res: Response) => {
    try {
        const specialPrices = await CreateSpecialPricesService(req.params.villaId, req.body)
        res.status(201).json({
            success: true,
            message: `${specialPrices.length} special price berhasil dibuat.`,
            data: specialPrices
        })
    } catch (error) {
        handleError(res, error, "Gagal membuat special price")
    }
}

export const UpdateSpecialPriceHandler = async (req: Request, res: Response) => {
    try {
        const specialPrice = await UpdateSpecialPriceService(req.params.villaId, req.params.id, req.body)
        res.status(200).json({ success: true, message: "Special price berhasil diubah.", data: specialPrice })
    } catch (error) {
        handleError(res, error, "Gagal mengubah special price")
    }
}

export const DeleteSpecialPriceHandler = async (req: Request, res: Response) => {
    try {
        await DeleteSpecialPriceService(req.params.villaId, req.params.id)
        res.status(200).json({ success: true, message: "Special price berhasil dihapus." })
    } catch (error) {
        handleError(res, error, "Gagal menghapus special price")
    }
}
