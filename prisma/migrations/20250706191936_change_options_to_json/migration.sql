/*
  Warnings:

  - Changed the type of `options` on the `TypeEntry` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "TypeEntry" DROP COLUMN "options",
ADD COLUMN     "options" JSONB NOT NULL;
