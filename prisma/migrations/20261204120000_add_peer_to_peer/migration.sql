-- CreateEnum
CREATE TYPE "PeerVisibility" AS ENUM ('SAME_SEMESTER', 'SENIOR_STUDENTS', 'COLLEGE_WIDE');

-- CreateEnum
CREATE TYPE "PeerDoubtStatus" AS ENUM ('OPEN', 'IN_SESSION', 'SOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PeerOfferStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');

-- CreateEnum
CREATE TYPE "PeerLocation" AS ENUM ('LIBRARY', 'CLASSROOM', 'LAB', 'OTHER');

-- CreateEnum
CREATE TYPE "PeerXpReason" AS ENUM ('HELP_GIVEN', 'DOUBT_SOLVED', 'POSITIVE_FEEDBACK');

-- CreateTable
CREATE TABLE "PeerDoubt" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "visibility" "PeerVisibility" NOT NULL DEFAULT 'COLLEGE_WIDE',
    "status" "PeerDoubtStatus" NOT NULL DEFAULT 'OPEN',
    "authorId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PeerDoubt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PeerOffer" (
    "id" SERIAL NOT NULL,
    "availableTime" TEXT NOT NULL,
    "location" "PeerLocation" NOT NULL,
    "status" "PeerOfferStatus" NOT NULL DEFAULT 'PENDING',
    "doubtId" INTEGER NOT NULL,
    "helperId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PeerOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PeerFeedback" (
    "id" SERIAL NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "doubtId" INTEGER NOT NULL,
    "helperId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PeerFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PeerXpEvent" (
    "id" SERIAL NOT NULL,
    "reason" "PeerXpReason" NOT NULL,
    "points" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "doubtId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PeerXpEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PeerDoubt_authorId_idx" ON "PeerDoubt"("authorId");

-- CreateIndex
CREATE INDEX "PeerDoubt_status_idx" ON "PeerDoubt"("status");

-- CreateIndex
CREATE INDEX "PeerOffer_helperId_idx" ON "PeerOffer"("helperId");

-- CreateIndex
CREATE UNIQUE INDEX "PeerOffer_doubtId_helperId_key" ON "PeerOffer"("doubtId", "helperId");

-- CreateIndex
CREATE UNIQUE INDEX "PeerFeedback_doubtId_key" ON "PeerFeedback"("doubtId");

-- CreateIndex
CREATE INDEX "PeerFeedback_helperId_idx" ON "PeerFeedback"("helperId");

-- CreateIndex
CREATE UNIQUE INDEX "PeerXpEvent_userId_doubtId_reason_key" ON "PeerXpEvent"("userId", "doubtId", "reason");

-- CreateIndex
CREATE INDEX "PeerXpEvent_userId_createdAt_idx" ON "PeerXpEvent"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "PeerDoubt" ADD CONSTRAINT "PeerDoubt_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerOffer" ADD CONSTRAINT "PeerOffer_doubtId_fkey" FOREIGN KEY ("doubtId") REFERENCES "PeerDoubt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerOffer" ADD CONSTRAINT "PeerOffer_helperId_fkey" FOREIGN KEY ("helperId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerFeedback" ADD CONSTRAINT "PeerFeedback_doubtId_fkey" FOREIGN KEY ("doubtId") REFERENCES "PeerDoubt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerFeedback" ADD CONSTRAINT "PeerFeedback_helperId_fkey" FOREIGN KEY ("helperId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerXpEvent" ADD CONSTRAINT "PeerXpEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerXpEvent" ADD CONSTRAINT "PeerXpEvent_doubtId_fkey" FOREIGN KEY ("doubtId") REFERENCES "PeerDoubt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
