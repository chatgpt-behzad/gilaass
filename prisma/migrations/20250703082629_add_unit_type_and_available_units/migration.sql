/*
  Warnings:

  - You are about to drop the column `quantity` on the `SurpriseBag` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "UnitType" AS ENUM ('COUNT', 'KILOGRAM', 'METER');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "quantityOrdered" DECIMAL(65,30) NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "SurpriseBag" DROP COLUMN "quantity",
ADD COLUMN     "availableUnits" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "unitType" "UnitType" NOT NULL DEFAULT 'COUNT';
