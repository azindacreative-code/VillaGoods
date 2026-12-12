import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"

export type VillaRattingInput = {
    rating: number
    name?: string | null
    review?: string | null
    guestKey?: string | null
}

export const getRatingsByVillaId = async (villaId: string) => {
    return await prisma.villaRatting.findMany({
        where: { villaId },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            villaId: true,
            rating: true,
            name: true,
            review: true,
            createdAt: true,
            updatedAt: true
        }
    })
}

export const getRatingByVillaIdAndId = async (villaId: string, id: string) => {
    return await prisma.villaRatting.findFirst({
        where: { id, villaId }
    })
}

export const findRecentRatingByGuestKey = async (villaId: string, guestKey: string) => {
    return await prisma.villaRatting.findFirst({
        where: { villaId, guestKey },
        select: { id: true, createdAt: true }
    })
}

export const createVillaRating = async (villaId: string, data: VillaRattingInput) => {
    return await prisma.villaRatting.create({
        data: {
            villaId,
            rating: data.rating,
            name: data.name ?? null,
            review: data.review ?? null,
            guestKey: data.guestKey ?? null
        },
        select: {
            id: true,
            villaId: true,
            rating: true,
            name: true,
            review: true,
            createdAt: true,
            updatedAt: true
        }
    })
}

export const deleteVillaRating = async (id: string) => {
    return await prisma.villaRatting.delete({
        where: { id }
    })
}
