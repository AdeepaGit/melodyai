-- CreateEnum
CREATE TYPE "GenerationType" AS ENUM ('LYRICS', 'MUSIC_PROMPT');

-- CreateTable
CREATE TABLE "generations" (
    "id" TEXT NOT NULL,
    "type" "GenerationType" NOT NULL,
    "title" TEXT NOT NULL,
    "inputData" JSONB NOT NULL,
    "generatedContent" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "generations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "generations_type_createdAt_idx" ON "generations"("type", "createdAt");
