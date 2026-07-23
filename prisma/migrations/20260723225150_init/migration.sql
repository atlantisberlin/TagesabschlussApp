-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Mitarbeiter" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Mitarbeiter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyClosing" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "kon" TEXT,
    "sent" BOOLEAN NOT NULL DEFAULT false,
    "sentAt" TIMESTAMP(3),
    "belegNr" TEXT,
    "asanaTaskId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyClosing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KasseEntry" (
    "id" TEXT NOT NULL,
    "dailyClosingId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "counts" INTEGER[],
    "anfang" DECIMAL(10,2) NOT NULL,
    "mit" TEXT,
    "einBar" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "einEC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "einVisa" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "einMC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ausBar" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ausEC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ausVisa" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ausMC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ecGiro" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ecMC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ecVisa" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "ecSonst" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "bank" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "KasseEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Mitarbeiter_name_key" ON "Mitarbeiter"("name");

-- CreateIndex
CREATE UNIQUE INDEX "DailyClosing_date_key" ON "DailyClosing"("date");

-- CreateIndex
CREATE INDEX "DailyClosing_date_idx" ON "DailyClosing"("date");

-- CreateIndex
CREATE UNIQUE INDEX "KasseEntry_dailyClosingId_index_key" ON "KasseEntry"("dailyClosingId", "index");

-- AddForeignKey
ALTER TABLE "KasseEntry" ADD CONSTRAINT "KasseEntry_dailyClosingId_fkey" FOREIGN KEY ("dailyClosingId") REFERENCES "DailyClosing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

