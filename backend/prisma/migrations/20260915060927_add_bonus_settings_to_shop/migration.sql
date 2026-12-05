-- AlterTable
ALTER TABLE "Shop" ADD COLUMN     "bonusRewardText" TEXT NOT NULL DEFAULT 'Скидка 100 ₽',
ADD COLUMN     "bonusRewardValue" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "bonusThreshold" INTEGER NOT NULL DEFAULT 3;
