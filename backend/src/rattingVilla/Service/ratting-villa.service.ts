import crypto from "node:crypto"
import { z } from "zod"
import { getVillaById } from "../../Villa/Repository/villa.repository.js"
import {
    createVillaRating,
    deleteVillaRating,
    findRecentRatingByGuestKey,
    getRatingByVillaIdAndId,
    getRatingsByVillaId
} from "../Repository/ratting-villa.repository.js"

const cuidSchema = z.string().cuid("ID tidak valid.")

const createRatingSchema = z.object({
    rating: z.number().int("Rating harus berupa angka bulat.").min(1, "Rating minimal 1 bintang.").max(5, "Rating maksimal 5 bintang."),
    name: z.preprocess(
        (value) => (typeof value === "string" && value.trim() === "" ? null : value),
        z.string().trim().max(80, "Nama maksimal 80 karakter.").nullable().optional()
    ),
    review: z.preprocess(
        (value) => (typeof value === "string" && value.trim() === "" ? null : value),
        z.string().trim().max(1000, "Ulasan maksimal 1000 karakter.").nullable().optional()
    ),
    guestKey: z.preprocess(
        (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
        z.string().trim().min(8).max(128).optional()
    )
}).strict()

export class RattingVillaValidationError extends Error {}
export class RattingVillaDuplicateError extends Error {}
export class RattingVillaNotFoundError extends Error {}

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)
    if (result.success) return result.data

    throw new RattingVillaValidationError(
        result.error.issues
            .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
            .join(" ")
    )
}

export const computeRatingSummary = (ratings: Array<{ rating: number }>) => {
    const totalReviews = ratings.length
    const sumRatings = ratings.reduce((sum, item) => sum + item.rating, 0)
    // Default rating setiap villa adalah 5.0; setiap rating user (1-5) dijumlahkan bersama baseline 5.0
    // lalu dibagi (1 + jumlah user yang memberi rating), seperti sistem agregasi rating.
    const averageRating = Number(((5 + sumRatings) / (1 + totalReviews)).toFixed(1))

    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0
    }
    for (const item of ratings) {
        if (item.rating >= 1 && item.rating <= 5) {
            distribution[item.rating as 1 | 2 | 3 | 4 | 5] += 1
        }
    }

    return {
        averageRating,
        totalReviews,
        distribution
    }
}

const ensureVillaExists = async (villaId: string) => {
    const villa = await getVillaById(villaId)
    if (!villa) {
        throw new RattingVillaNotFoundError("Villa tidak ditemukan.")
    }
}

const hashGuestFingerprint = (rawKey: string) => {
    return crypto.createHash("sha256").update(rawKey).digest("hex")
}

export const GetVillaRatingsService = async (villaIdValue: unknown) => {
    const villaId = parseOrThrow(cuidSchema, villaIdValue)
    await ensureVillaExists(villaId)

    const ratings = await getRatingsByVillaId(villaId)
    const summary = computeRatingSummary(ratings)

    return {
        ...summary,
        ratings
    }
}

export const CreateVillaRatingService = async (
    villaIdValue: unknown,
    body: unknown,
    fallbackFingerprint: string
) => {
    const villaId = parseOrThrow(cuidSchema, villaIdValue)
    const input = parseOrThrow(createRatingSchema, body)
    await ensureVillaExists(villaId)

    const rawGuestIdentifier = input.guestKey ? `token:${input.guestKey}` : `ip:${fallbackFingerprint}`
    const guestKeyHash = hashGuestFingerprint(rawGuestIdentifier)

    const existing = await findRecentRatingByGuestKey(villaId, guestKeyHash)
    if (existing) {
        throw new RattingVillaDuplicateError("Anda sudah memberikan rating untuk villa ini.")
    }

    const created = await createVillaRating(villaId, {
        rating: input.rating,
        name: input.name ?? null,
        review: input.review ?? null,
        guestKey: guestKeyHash
    })

    const ratings = await getRatingsByVillaId(villaId)
    const summary = computeRatingSummary(ratings)

    return {
        rating: created,
        ...summary
    }
}

export const DeleteVillaRatingService = async (villaIdValue: unknown, idValue: unknown) => {
    const villaId = parseOrThrow(cuidSchema, villaIdValue)
    const id = parseOrThrow(cuidSchema, idValue)
    await ensureVillaExists(villaId)

    const existing = await getRatingByVillaIdAndId(villaId, id)
    if (!existing) {
        throw new RattingVillaNotFoundError("Rating villa tidak ditemukan.")
    }

    await deleteVillaRating(id)
    const ratings = await getRatingsByVillaId(villaId)
    const summary = computeRatingSummary(ratings)

    return {
        deletedId: id,
        ...summary
    }
}
