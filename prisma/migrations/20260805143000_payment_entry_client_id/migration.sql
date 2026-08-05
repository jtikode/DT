-- AlterTable
ALTER TABLE "PaymentEntry" ADD COLUMN     "clientId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "PaymentEntry_clientId_key" ON "PaymentEntry"("clientId");
