import prisma from "../../../config/PrismaPSQLConnection/PrismaPSQLConnection.js"

export type MaintenanceNotificationData = {
    title: string
    message: string
    startDate: Date
    endDate: Date
    isActive: boolean
}

export const createMaintenanceNotification = async (data: MaintenanceNotificationData) => {
    return await prisma.maintenanceNotification.create({
        data
    })
}

export const getMaintenanceNotifications = async () => {
    return await prisma.maintenanceNotification.findMany({
        orderBy: { createdAt: "desc" }
    })
}

export const getMaintenanceNotificationById = async (id: string) => {
    return await prisma.maintenanceNotification.findFirst({
        where: { id }
    })
}

export const deactivateExpiredMaintenanceNotifications = async (now: Date) => {
    return await prisma.maintenanceNotification.updateMany({
        where: {
            isActive: true,
            endDate: { lt: now }
        },
        data: { isActive: false }
    })
}

export const getActiveMaintenanceNotifications = async (now: Date) => {
    return await prisma.maintenanceNotification.findMany({
        where: {
            isActive: true,
            startDate: { lte: now },
            endDate: { gte: now }
        },
        orderBy: { createdAt: "desc" }
    })
}

export const updateMaintenanceNotification = async (
    id: string,
    data: Partial<MaintenanceNotificationData>
) => {
    return await prisma.maintenanceNotification.update({
        where: { id },
        data
    })
}

export const deleteMaintenanceNotification = async (id: string) => {
    return await prisma.maintenanceNotification.delete({
        where: { id }
    })
}
