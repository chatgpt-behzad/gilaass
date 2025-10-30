-- CreateEnum
CREATE TYPE "public"."ShippingMethod" AS ENUM ('IN_PERSON', 'TIPAX');

-- AlterTable
ALTER TABLE "public"."Order" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "postalCode" TEXT,
ADD COLUMN     "province" TEXT,
ADD COLUMN     "recipientMobile" TEXT,
ADD COLUMN     "shippingMethod" "public"."ShippingMethod";
