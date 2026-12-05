-- CreateTable
CREATE TABLE "UserShopProgress" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "shopId" INTEGER NOT NULL,
    "purchaseCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserShopProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserShopProgress_userId_shopId_key" ON "UserShopProgress"("userId", "shopId");

-- AddForeignKey
ALTER TABLE "UserShopProgress" ADD CONSTRAINT "UserShopProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserShopProgress" ADD CONSTRAINT "UserShopProgress_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
