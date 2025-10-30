/*
  Warnings:

  - The values [KILOGRAM,METER] on the enum `UnitType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `quantityOrdered` on the `Order` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "UnitType_new" AS ENUM ('COUNT', 'KG');
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" DROP DEFAULT;
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" TYPE "UnitType_new" USING ("unitType"::text::"UnitType_new");
ALTER TYPE "UnitType" RENAME TO "UnitType_old";
ALTER TYPE "UnitType_new" RENAME TO "UnitType";
DROP TYPE "UnitType_old";
ALTER TABLE "SurpriseBag" ALTER COLUMN "unitType" SET DEFAULT 'COUNT';
COMMIT;

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "quantityOrdered";

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");

-- CreateIndex
CREATE INDEX "Notification_read_idx" ON "Notification"("read");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "Order_userId_idx" ON "Order"("userId");

-- CreateIndex
CREATE INDEX "Order_surpriseBagId_idx" ON "Order"("surpriseBagId");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_expiresAt_idx" ON "Order"("expiresAt");

-- CreateIndex
CREATE INDEX "Order_isSettled_idx" ON "Order"("isSettled");

-- CreateIndex
CREATE INDEX "Order_payoutId_idx" ON "Order"("payoutId");

-- CreateIndex
CREATE INDEX "Rating_userId_idx" ON "Rating"("userId");

-- CreateIndex
CREATE INDEX "Rating_storeId_idx" ON "Rating"("storeId");

-- CreateIndex
CREATE INDEX "Rating_score_idx" ON "Rating"("score");

-- CreateIndex
CREATE INDEX "Store_province_city_idx" ON "Store"("province", "city");

-- CreateIndex
CREATE INDEX "Store_categoryId_idx" ON "Store"("categoryId");

-- CreateIndex
CREATE INDEX "Store_bankInfoVerified_idx" ON "Store"("bankInfoVerified");

-- CreateIndex
CREATE INDEX "Store_name_idx" ON "Store"("name");

-- CreateIndex
CREATE INDEX "SurpriseBag_storeId_idx" ON "SurpriseBag"("storeId");

-- CreateIndex
CREATE INDEX "SurpriseBag_pickupStartTime_pickupEndTime_idx" ON "SurpriseBag"("pickupStartTime", "pickupEndTime");

-- CreateIndex
CREATE INDEX "SurpriseBag_unitType_idx" ON "SurpriseBag"("unitType");

-- CreateIndex
CREATE INDEX "SurpriseBag_availableUnits_idx" ON "SurpriseBag"("availableUnits");

-- CreateIndex
CREATE INDEX "Ticket_userId_idx" ON "Ticket"("userId");

-- CreateIndex
CREATE INDEX "Ticket_assignedToId_idx" ON "Ticket"("assignedToId");

-- CreateIndex
CREATE INDEX "Ticket_status_idx" ON "Ticket"("status");

-- CreateIndex
CREATE INDEX "Ticket_priority_idx" ON "Ticket"("priority");

-- CreateIndex
CREATE INDEX "Ticket_createdAt_updatedAt_idx" ON "Ticket"("createdAt", "updatedAt");

-- CreateIndex
CREATE INDEX "TicketMessage_ticketId_idx" ON "TicketMessage"("ticketId");

-- CreateIndex
CREATE INDEX "TicketMessage_senderId_idx" ON "TicketMessage"("senderId");

-- CreateIndex
CREATE INDEX "TicketMessage_createdAt_idx" ON "TicketMessage"("createdAt");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");
