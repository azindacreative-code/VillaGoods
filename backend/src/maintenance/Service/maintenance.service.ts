import { z } from "zod"
import {
    createMaintenanceNotification,
    deactivateExpiredMaintenanceNotifications,
    deleteMaintenanceNotification,
    getActiveMaintenanceNotifications,
    getMaintenanceNotificationById,
    getMaintenanceNotifications,
    updateMaintenanceNotification,
    type MaintenanceNotificationData
} from "../Repository/maintenance.repository.js"

const idSchema = z.string().cuid("ID tidak valid.")
const dateSchema = z.coerce.date({ error: "Tanggal tidak valid." })

const titleSchema = z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().max(150, "Judul maksimal 150 karakter.").optional()
)

const createMaintenanceSchema = z.object({
    title: titleSchema,
    message: z.string().trim()
        .min(1, "Pesan maintenance wajib diisi.")
        .max(1000, "Pesan maintenance maksimal 1000 karakter."),
    startDate: dateSchema,
    endDate: dateSchema,
    isActive: z.boolean().optional()
}).strict()

const updateMaintenanceSchema = z.object({
    title: titleSchema,
    message: z.string().trim()
        .min(1, "Pesan maintenance wajib diisi.")
        .max(1000, "Pesan maintenance maksimal 1000 karakter.")
        .optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    isActive: z.boolean().optional()
}).strict().refine(
    (data) => Object.keys(data).length > 0,
    { message: "Minimal satu data maintenance harus diubah." }
)

type CreateMaintenanceInput = z.infer<typeof createMaintenanceSchema>
type UpdateMaintenanceInput = z.infer<typeof updateMaintenanceSchema>

export class MaintenanceValidationError extends Error {}
export class MaintenanceNotFoundError extends Error {}

const parseOrThrow = <T>(schema: z.ZodType<T>, value: unknown): T => {
    const result = schema.safeParse(value)

    if (result.success) return result.data

    throw new MaintenanceValidationError(
        result.error.issues
            .map((issue) => `${issue.path.join(".") || "data"}: ${issue.message}`)
            .join(" ")
    )
}

// Jika endDate dikirim sebagai tanggal saja (00:00:00.000), anggap aktif sampai akhir hari tersebut.
const normalizeEndDate = (date: Date) => {
    const isDateOnly = date.getUTCHours() === 0
        && date.getUTCMinutes() === 0
        && date.getUTCSeconds() === 0
        && date.getUTCMilliseconds() === 0

    if (!isDateOnly) return date

    return new Date(Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        23,
        59,
        59,
        999
    ))
}

const ensureValidRange = (startDate: Date, endDate: Date) => {
    if (endDate.getTime() <= startDate.getTime()) {
        throw new MaintenanceValidationError("Tanggal selesai harus setelah tanggal mulai.")
    }
}

export const CreateMaintenanceNotificationService = async (body: unknown) => {
    const input: CreateMaintenanceInput = parseOrThrow(createMaintenanceSchema, body)
    const startDate = input.startDate
    const endDate = normalizeEndDate(input.endDate)
    ensureValidRange(startDate, endDate)

    const data: MaintenanceNotificationData = {
        title: input.title ?? "Maintenance Website",
        message: input.message,
        startDate,
        endDate,
        isActive: input.isActive ?? true
    }

    return await createMaintenanceNotification(data)
}

export const GetMaintenanceNotificationsService = async () => {
    await deactivateExpiredMaintenanceNotifications(new Date())

    return await getMaintenanceNotifications()
}

export const GetActiveMaintenanceNotificationsService = async () => {
    const now = new Date()

    // Notifikasi yang sudah melewati endDate otomatis diubah isActive-nya menjadi false.
    await deactivateExpiredMaintenanceNotifications(now)

    return await getActiveMaintenanceNotifications(now)
}

export const UpdateMaintenanceNotificationService = async (idValue: unknown, body: unknown) => {
    const id = parseOrThrow(idSchema, idValue)
    const input: UpdateMaintenanceInput = parseOrThrow(updateMaintenanceSchema, body)

    const existing = await getMaintenanceNotificationById(id)
    if (!existing) {
        throw new MaintenanceNotFoundError("Notifikasi maintenance tidak ditemukan.")
    }

    const startDate = input.startDate ?? existing.startDate
    const endDate = input.endDate !== undefined
        ? normalizeEndDate(input.endDate)
        : existing.endDate
    ensureValidRange(startDate, endDate)

    const data: Partial<MaintenanceNotificationData> = {}
    if (input.title !== undefined) data.title = input.title
    if (input.message !== undefined) data.message = input.message
    if (input.startDate !== undefined) data.startDate = startDate
    if (input.endDate !== undefined) data.endDate = endDate
    if (input.isActive !== undefined) data.isActive = input.isActive

    return await updateMaintenanceNotification(id, data)
}

export const DeleteMaintenanceNotificationService = async (idValue: unknown) => {
    const id = parseOrThrow(idSchema, idValue)

    const existing = await getMaintenanceNotificationById(id)
    if (!existing) {
        throw new MaintenanceNotFoundError("Notifikasi maintenance tidak ditemukan.")
    }

    return await deleteMaintenanceNotification(id)
}
