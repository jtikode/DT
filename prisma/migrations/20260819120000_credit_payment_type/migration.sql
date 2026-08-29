-- AlterEnum
ALTER TYPE "PaymentType" ADD VALUE 'CREDIT';

-- AlterTable
ALTER TABLE "PaymentEntry" ADD COLUMN     "creditSettledAt" TIMESTAMP(3),
ADD COLUMN     "creditSettledType" "PaymentType";
