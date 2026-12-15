import "dotenv/config"
import type { NextFunction, Request, Response } from "express"

/**
 * Middleware khusus endpoint developer.
 * API key dibaca dari env DEVELOPER_API_KEY dan dikirim lewat header
 * `x-developer-api-key` (fallback: `x-api-key`).
 */
export const requireDeveloperApiKey = (req: Request, res: Response, next: NextFunction) => {
    const developerApiKey = process.env.DEVELOPER_API_KEY

    if (!developerApiKey) {
        res.status(500).json({
            success: false,
            message: "DEVELOPER_API_KEY belum dikonfigurasi."
        })
        return
    }

    const apiKey = req.get("x-developer-api-key") ?? req.get("x-api-key")

    if (!apiKey || apiKey !== developerApiKey) {
        res.status(401).json({
            success: false,
            message: "API key developer tidak valid."
        })
        return
    }

    next()
}

export const developerMiddlewere = async (req: Request, res: Response, next: NextFunction) => {
    const developerSecretKey = process.env.DEV_SECRET_KEY

    if (!developerSecretKey) {
        res.status(404).json({
            message: "mising dev key secret"
        })
        return
    }

    const secretHeader = req.headers["x-developer-secret"]

    if (secretHeader !== developerSecretKey) {
        res.status(403).json({
            message: "Forbidden accses"
        })
        return
    }

    next()
}
