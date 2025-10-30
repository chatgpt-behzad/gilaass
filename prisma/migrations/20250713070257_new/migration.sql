/*
  Warnings:

  - The values [KG] on the enum `UnitType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UnitType_new" AS ENUM ('COUNT', 'KILOGRAM', 'METER');
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" DROP DEFAULT;
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" TYPE "UnitType_new" USING ("unitType"::text::"UnitType_new");
ALTER TYPE "UnitType" RENAME TO "UnitType_old";
ALTER TYPE "UnitType_new" RENAME TO "UnitType";
DROP TYPE "UnitType_old";
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" SET DEFAULT 'COUNT';
COMMIT;

-- DropIndex
DROP INDEX "Notification_createdAt_idx";

-- DropIndex
DROP INDEX "Notification_read_idx";

-- DropIndex
DROP INDEX "Notification_userId_idx";

-- DropIndex
DROP INDEX "Order_createdAt_idx";

-- DropIndex
DROP INDEX "Order_expiresAt_idx";

-- DropIndex
DROP INDEX "Order_isSettled_idx";

-- DropIndex
DROP INDEX "Order_paymentStatus_idx";

-- DropIndex
DROP INDEX "Order_payoutId_idx";

-- DropIndex
DROP INDEX "Order_status_idx";

-- DropIndex
DROP INDEX "Order_surpriseBagId_idx";

-- DropIndex
DROP INDEX "Order_userId_idx";

-- DropIndex
DROP INDEX "Rating_score_idx";

-- DropIndex
DROP INDEX "Rating_storeId_idx";

-- DropIndex
DROP INDEX "Rating_userId_idx";

-- DropIndex
DROP INDEX "Store_bankInfoVerified_idx";

-- DropIndex
DROP INDEX "Store_categoryId_idx";

-- DropIndex
DROP INDEX "Store_name_idx";

-- DropIndex
DROP INDEX "Store_province_city_idx";

-- DropIndex
DROP INDEX "SurpriseBag_availableUnits_idx";

-- DropIndex
DROP INDEX "SurpriseBag_pickupStartTime_pickupEndTime_idx";

-- DropIndex
DROP INDEX "SurpriseBag_storeId_idx";

-- DropIndex
DROP INDEX "SurpriseBag_unitType_idx";

-- DropIndex
DROP INDEX "Ticket_assignedToId_idx";

-- DropIndex
DROP INDEX "Ticket_createdAt_updatedAt_idx";

-- DropIndex
DROP INDEX "Ticket_priority_idx";

-- DropIndex
DROP INDEX "Ticket_status_idx";

-- DropIndex
DROP INDEX "Ticket_userId_idx";

-- DropIndex
DROP INDEX "TicketMessage_createdAt_idx";

-- DropIndex
DROP INDEX "TicketMessage_senderId_idx";

-- DropIndex
DROP INDEX "TicketMessage_ticketId_idx";

-- DropIndex
DROP INDEX "User_createdAt_idx";

-- DropIndex
DROP INDEX "User_role_idx";

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "quantityOrdered" DECIMAL(65,30) NOT NULL DEFAULT 1;
