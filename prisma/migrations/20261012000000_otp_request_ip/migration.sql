-- AlterTable
ALTER TABLE "OtpCode" ADD COLUMN     "requestIp" TEXT;

-- CreateIndex
CREATE INDEX "OtpCode_requestIp_createdAt_idx" ON "OtpCode"("requestIp", "createdAt");

