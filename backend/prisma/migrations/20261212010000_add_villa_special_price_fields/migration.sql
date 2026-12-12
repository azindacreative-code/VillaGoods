-- AlterTable
ALTER TABLE "VillaSpesialPrice" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "date" DATE NOT NULL,
ADD COLUMN     "label" TEXT,
ADD COLUMN     "price" INTEGER NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "villaId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "VillaSpesialPrice_villaId_date_idx" ON "VillaSpesialPrice"("villaId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "VillaSpesialPrice_villaId_date_key" ON "VillaSpesialPrice"("villaId", "date");

-- AddForeignKey
ALTER TABLE "VillaSpesialPrice" ADD CONSTRAINT "VillaSpesialPrice_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES "Villa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

