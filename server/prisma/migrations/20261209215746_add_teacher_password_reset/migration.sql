/*
  Warnings:

  - A unique constraint covering the columns `[passwordResetToken]` on the table `teacher` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "teacher" ADD COLUMN     "passwordResetExpires" TIMESTAMP(3),
ADD COLUMN     "passwordResetToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "teacher_passwordResetToken_key" ON "teacher"("passwordResetToken");
