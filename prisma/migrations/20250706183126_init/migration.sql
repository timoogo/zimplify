-- CreateTable
CREATE TABLE "TypeEntry" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "codeBlock" TEXT NOT NULL,
    "options" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TypeEntry_pkey" PRIMARY KEY ("id")
);
