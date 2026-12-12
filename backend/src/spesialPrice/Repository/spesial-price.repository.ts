import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"

export type SpecialPriceData = {
    date: Date
    price: number
    label?: string | null
}

export type SpecialPriceInput = SpecialPriceData & {
    villaId: string
}

export const getSpecialPricesByVillaId = async (villaId: string) => {
    return await prisma.villaSpesialPrice.findMany({
        where: { villaId },
        orderBy: { date: "asc" }
    })
}

export const getSpecialPriceByVillaIdAndId = async (villaId: string, id: string) => {
    return await prisma.villaSpesialPrice.findFirst({
        where: { id, villaId }
    })
}

export const getSpecialPricesInRange = async (villaId: string, startDate: Date, endDate: Date) => {
    return await prisma.villaSpesialPrice.findMany({
        where: {
            villaId,
            date: { gte: startDate, lt: endDate }
        },
        orderBy: { date: "asc" }
    })
}

export const findSpecialPriceDates = async (villaId: string, dates: Date[]) => {
    return await prisma.villaSpesialPrice.findMany({
        where: {
            villaId,
            date: { in: dates }
        },
        select: { date: true }
    })
}

export const createSpecialPrices = async (villaId: string, data: SpecialPriceData[]) => {
    return await prisma.$transaction(
        data.map((item) => prisma.villaSpesialPrice.create({
            data: {
                villaId,
                date: item.date,
                price: item.price,
                ...(item.label !== undefined ? { label: item.label } : {})
            }
        }))
    )
}

export const createSpecialPrice = async (villaId: string, data: SpecialPriceData) => {
    return await prisma.villaSpesialPrice.create({
        data: {
            villaId,
            date: data.date,
            price: data.price,
            ...(data.label !== undefined ? { label: data.label } : {})
        }
    })
}

export const updateSpecialPrice = async (id: string, data: Partial<SpecialPriceData>) => {
    return await prisma.villaSpesialPrice.update({
        where: { id },
        data: {
            ...(data.date !== undefined ? { date: data.date } : {}),
            ...(data.price !== undefined ? { price: data.price } : {}),
            ...(data.label !== undefined ? { label: data.label } : {})
        }
    })
}

export const deleteSpecialPrice = async (id: string) => {
    return await prisma.villaSpesialPrice.delete({
        where: { id }
    })
}

export const deleteSpecialPrices = async (ids: string[]) => {
    return await prisma.villaSpesialPrice.deleteMany({
        where: { id: { in: ids } }
    })
}
