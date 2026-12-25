/*
  Warnings:

  - You are about to drop the column `status` on the `notification` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "notification_status_scheduledFor_idx";

-- DropIndex
DROP INDEX "notification_userId_status_idx";

-- AlterTable
ALTER TABLE "notification" DROP COLUMN "status";

-- DropEnum
DROP TYPE "NotificationStatus";

-- CreateIndex
CREATE INDEX "notification_userId_createdAt_idx" ON "notification"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "notification_scheduledFor_idx" ON "notification"("scheduledFor");
