/*
  Warnings:

  - Added the required column `shopId` to the `Bonus` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Bonus" ADD COLUMN     "shopId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Bonus" ADD CONSTRAINT "Bonus_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
