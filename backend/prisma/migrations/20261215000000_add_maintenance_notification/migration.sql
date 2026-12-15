-- CreateTable
CREATE TABLE "MaintenanceNotification" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT 'Maintenance Website',
    "message" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceNotification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MaintenanceNotification_isActive_startDate_endDate_idx" ON "MaintenanceNotification"("isActive", "startDate", "endDate");
