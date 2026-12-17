-- AlterTable
ALTER TABLE "generations" ADD COLUMN     "userId" UUID;

-- CreateIndex
CREATE INDEX "generations_userId_createdAt_idx" ON "generations"("userId", "createdAt");
