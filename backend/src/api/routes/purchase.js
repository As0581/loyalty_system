import express from "express"
import { authenticate } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"

const router = express.Router()

// POST /api/purchases — создание покупки
router.post("/", authenticate, async (req, res) => {
    const { shopId, amount } = req.body
    if (!shopId) return res.status(400).json({ error: "shopId обязателен" })
    const shopIdInt = parseInt(shopId)
    const amountInt = amount ? parseInt(amount) : 0

    const shop = await prisma.shop.findUnique({ where: { id: shopIdInt } })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)

    // Находим все pending-покупки этого пользователя в этом магазине
    const existingPending = await prisma.purchase.findMany({
        where: {
            userId: req.userId,
            shopId: shopIdInt,
            status: "pending",
        },
    })

    // Если есть свежая (моложе 10 минут) — блокируем создание новой
    const freshPending = existingPending.find(
        (p) => p.createdAt > tenMinutesAgo,
    )
    if (freshPending) {
        return res.status(400).json({
            error: "У вас уже есть активный запрос в этом магазине. Дождитесь подтверждения или подождите 10 минут.",
        })
    }

    // Старые pending (старше 10 минут) автоматически отменяем
    const oldPendingIds = existingPending
        .filter((p) => p.createdAt <= tenMinutesAgo)
        .map((p) => p.id)

    if (oldPendingIds.length > 0) {
        await prisma.purchase.updateMany({
            where: { id: { in: oldPendingIds } },
            data: { status: "cancelled" },
        })
    }

    const purchase = await prisma.purchase.create({
        data: {
            userId: req.userId,
            shopId: shopIdInt,
            amount: amountInt || null,
            bonusAward: 0,
            status: "pending",
        },
    })
    res.status(201).json(purchase)
})

// GET /api/purchases/pending — список ожидающих для продавца/партнёра
router.get("/pending", authenticate, async (req, res) => {
    const { userRole, userId } = req
    let shopIds = []

    if (userRole === "admin") {
        const shops = await prisma.shop.findMany({ select: { id: true } })
        shopIds = shops.map((s) => s.id)
    } else if (userRole === "partner") {
        const shops = await prisma.shop.findMany({
            where: { partnerId: userId },
            select: { id: true },
        })
        shopIds = shops.map((s) => s.id)
    } else if (userRole === "seller") {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { sellerInShops: true },
        })
        shopIds = user.sellerInShops.map((s) => s.id)
    } else {
        return res.status(403).json({ error: "Нет прав" })
    }

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)

    const purchases = await prisma.purchase.findMany({
        where: {
            shopId: { in: shopIds },
            status: "pending",
            createdAt: { gt: tenMinutesAgo }, // <-- ДОБАВЛЯЕМ ВОТ ЭТО
        },
        include: {
            user: { select: { username: true, email: true } },
            shop: true,
        },
    })
    res.json(purchases)
})

// PUT /api/purchases/:id/confirm - подтверждение покупки
router.put("/:id/confirm", authenticate, async (req, res) => {
    const purchaseId = parseInt(req.params.id)
    try {
        // 1. Находим покупку
        const purchase = await prisma.purchase.findUnique({
            where: { id: purchaseId },
            include: { shop: true },
        })
        if (!purchase)
            return res.status(404).json({ error: "Покупка не найдена" })
        if (purchase.status !== "pending")
            return res.status(400).json({ error: "Уже обработана" })

        // 2. Проверка прав (оставляем как есть)
        let allowed = false
        if (req.userRole === "admin") allowed = true
        else if (
            req.userRole === "partner" &&
            purchase.shop.partnerId === req.userId
        )
            allowed = true
        else if (req.userRole === "seller") {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                include: { sellerInShops: true },
            })
            allowed = user.sellerInShops.some((s) => s.id === purchase.shopId)
        }
        if (!allowed) return res.status(403).json({ error: "Нет прав" })

        // 3. Обновляем статус покупки
        const bonusAward = Math.floor(
            purchase.amount ? purchase.amount * 0.1 : 10,
        )
        await prisma.purchase.update({
            where: { id: purchaseId },
            data: { status: "confirmed", confirmedAt: new Date(), bonusAward },
        })

        // 4. Логика прогресса и бонуса

        const THRESHOLD = purchase.shop.bonusThreshold
        const bonusValue = purchase.shop.bonusRewardValue

        try {
            // Пытаемся обновить прогресс
            const progress = await prisma.userShopProgress.upsert({
                where: {
                    userId_shopId: {
                        userId: purchase.userId,
                        shopId: purchase.shopId,
                    },
                },
                update: { purchaseCount: { increment: 1 } },
                create: {
                    userId: purchase.userId,
                    shopId: purchase.shopId,
                    purchaseCount: 1,
                },
            })

            if (progress.purchaseCount % THRESHOLD === 0) {
                await prisma.bonus.create({
                    data: {
                        userId: purchase.userId,
                        shopId: purchase.shopId,
                        value: bonusValue,
                        rewardText: purchase.shop.bonusRewardText || "Бонус",
                        used: false,
                    },
                })
            }
        } catch (progressError) {
            console.error("Ошибка в прогресс-логике:", progressError)
        }

        res.json({ message: "Покупка подтверждена" })
    } catch (err) {
        console.error("❌ Ошибка подтверждения покупки:", err)
        res.status(500).json({ error: err.message })
    }
})

// PUT /api/purchases/:id/reject — отклонить покупку
router.put("/:id/reject", authenticate, async (req, res, next) => {
    const purchaseId = parseInt(req.params.id)
    try {
        const purchase = await prisma.purchase.findUnique({
            where: { id: purchaseId },
            include: { shop: true },
        })
        if (!purchase)
            return res.status(404).json({ error: "Покупка не найдена" })
        if (purchase.status !== "pending")
            return res.status(400).json({ error: "Уже обработана" })

        // Проверка прав (точно такая же, как при подтверждении)
        let allowed = false
        if (req.userRole === "admin") allowed = true
        else if (
            req.userRole === "partner" &&
            purchase.shop.partnerId === req.userId
        )
            allowed = true
        else if (req.userRole === "seller") {
            const user = await prisma.user.findUnique({
                where: { id: req.userId },
                include: { sellerInShops: true },
            })
            allowed = user.sellerInShops.some((s) => s.id === purchase.shopId)
        }
        if (!allowed) return res.status(403).json({ error: "Нет прав" })

        // Меняем статус на "cancelled" (отменено)
        await prisma.purchase.update({
            where: { id: purchaseId },
            data: { status: "cancelled" }, // В твоей схеме этот статус уже есть!
        })

        res.json({ message: "Покупка отклонена" })
    } catch (err) {
        next(err) // Передаем в глобальный обработчик
    }
})

export default router
