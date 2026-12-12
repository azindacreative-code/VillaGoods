import { z } from "zod"
import { getVillaById } from "../../Villa/Repository/villa.repository.js"
import {
    createSpecialPrice,
    createSpecialPrices,
    deleteSpecialPrice,
    findSpecialPriceDates,
    getSpecialPriceByVillaIdAndId,
    getSpecialPricesByVillaId,
    getSpecialPricesInRange,
    updateSpecialPrice,
    type SpecialPriceData
} from "../Repository/spesial-price.repository.js"

const cuidSchema = z.string().regex(/^c[a-z0-9]{24}$/, "ID tidak valid.")
const villaIdSchema = cuidSchema
const specialPriceIdSchema = cuidSchema
const dateSchema = z.coerce.date({ error: "Tanggal tidak valid." })
const labelSchema = z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(150, "Label maksimal 150 karakter.").nullable().optional()
)

const specialPriceFieldsSchema = z.object({
    date: dateSchema,
    price: z.number().int().positive("Harga harus berupa angka bulat positif."),
    label: labelSchema
}).strict()

const specialPriceSchema = specialPriceFieldsSchema

const bulkSpecialPriceSchema = z.object({
    prices: z.array(specialPriceFieldsSchema)
        .min(1, "Minimal satu tanggal harus diisi.")
        .max(366, "Maksimal 366 tanggal dalam satu permintaan.")
}).strict().refine(
    (data) => new Set(data.prices.map((item) => toDateOnly(item.date).getTime())).size === data.prices.length,
    { message: "Tanggal tidak boleh duplikat dalam satu permintaan.", path: ["prices"] }
)

const updateSpecialPriceSchema = z.object({
    date: dateSchema.optional(),
    price: z.number().int().positive("Harga harus berupa angka bulat positif.").optional(),
    label: labelSchema
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Minimal satu data special price harus diubah." }
)

type SpecialPriceInput = z.infer<typeof specialPriceSchema>
type UpdateSpecialPriceInput = z.infer<typeof updateSpecialPriceSchema>

export class SpecialPriceValidationError extends Error {}

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)

    if (result.success) return result.data

    throw new SpecialPriceValidationError(result.error.issues
        .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
        .join(" "))
}

// Simpan selalu sebagai tanggal murni (UTC midnight) agar unik per hari.
const toDateOnly = (date: Date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))

const toData = (input: SpecialPriceInput): SpecialPriceData => ({
    date: toDateOnly(input.date),
    price: input.price,
    ...(input.label !== undefined ? { label: input.label } : {})
})

const ensureVillaExists = async (villaId: string) => {
    const villa = await getVillaById(villaId)

    if (!villa) throw new Error("Villa tidak ditemukan.")
}

export const GetSpecialPricesService = async (villaIdValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    await ensureVillaExists(villaId)

    return await getSpecialPricesByVillaId(villaId)
}

export const GetSpecialPriceByIdService = async (villaIdValue: unknown, idValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(specialPriceIdSchema, idValue)
    await ensureVillaExists(villaId)

    const specialPrice = await getSpecialPriceByVillaIdAndId(villaId, id)
    if (!specialPrice) throw new Error("Special price tidak ditemukan pada villa ini.")

    return specialPrice
}

export const CreateSpecialPriceService = async (villaIdValue: unknown, body: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const data = toData(parseOrThrow(specialPriceSchema, body))
    await ensureVillaExists(villaId)

    const existing = await findSpecialPriceDates(villaId, [data.date])
    if (existing.length) {
        throw new Error("Harga khusus untuk tanggal tersebut sudah ada. Gunakan fitur edit.")
    }

    return await createSpecialPrice(villaId, data)
}

export const CreateSpecialPricesService = async (villaIdValue: unknown, body: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const { prices } = parseOrThrow(bulkSpecialPriceSchema, body)
    await ensureVillaExists(villaId)

    const data = prices.map(toData)
    const existing = await findSpecialPriceDates(villaId, data.map((item) => item.date))
    if (existing.length) {
        const dates = existing.map((item) => item.date.toISOString().slice(0, 10)).join(", ")
        throw new Error(`Harga khusus sudah ada untuk tanggal: ${dates}. Gunakan fitur edit.`)
    }

    return await createSpecialPrices(villaId, data)
}

export const UpdateSpecialPriceService = async (
    villaIdValue: unknown,
    idValue: unknown,
    body: unknown
) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(specialPriceIdSchema, idValue)
    const input: UpdateSpecialPriceInput = parseOrThrow(updateSpecialPriceSchema, body)
    await ensureVillaExists(villaId)

    const current = await getSpecialPriceByVillaIdAndId(villaId, id)
    if (!current) throw new Error("Special price tidak ditemukan pada villa ini.")

    const data: Partial<SpecialPriceData> = {}
    if (input.date !== undefined) data.date = toDateOnly(input.date)
    if (input.price !== undefined) data.price = input.price
    if (input.label !== undefined) data.label = input.label

    if (data.date) {
        const duplicate = await findSpecialPriceDates(villaId, [data.date])
        if (duplicate.some((item) => item.date.getTime() !== current.date.getTime())) {
            throw new Error("Harga khusus untuk tanggal tersebut sudah ada.")
        }
    }

    return await updateSpecialPrice(id, data)
}

export const DeleteSpecialPriceService = async (villaIdValue: unknown, idValue: unknown) => {
    const villaId = parseOrThrow(villaIdSchema, villaIdValue)
    const id = parseOrThrow(specialPriceIdSchema, idValue)
    await ensureVillaExists(villaId)

    const specialPrice = await getSpecialPriceByVillaIdAndId(villaId, id)
    if (!specialPrice) throw new Error("Special price tidak ditemukan pada villa ini.")

    return await deleteSpecialPrice(id)
}

// Dipakai oleh modul reservasi untuk menghitung total sesuai harga khusus per tanggal.
export const getSpecialPriceMapForRange = async (villaId: string, startDate: Date, endDate: Date) => {
    const prices = await getSpecialPricesInRange(villaId, startDate, endDate)
    const map = new Map<string, number>()

    for (const price of prices) {
        map.set(price.date.toISOString().slice(0, 10), price.price)
    }

    return map
}
