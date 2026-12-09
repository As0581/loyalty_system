import express from "express"
import { authenticate } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"
import QRCode from "qrcode"

const router = express.Router()

// Вспомогательная функция: проверка на роль partner или admin
const requirePartnerOrAdmin = (req, res, next) => {
    if (req.userRole !== "partner" && req.userRole !== "admin") {
        return res
            .status(403)
            .json({ error: "Доступ только для партнёров и администраторов" })
    }
    next()
}

// POST /api/shops — создание магазина
router.post(
    "/",
    authenticate,
    requirePartnerOrAdmin,
    async (req, res, next) => {
        const {
            name,
            address,
            phone,
            bonusThreshold,
            bonusRewardText,
            bonusRewardValue,
        } = req.body
        if (!name || !address) {
            return res
                .status(400)
                .json({ error: "Название и адрес обязательны" })
        }

        const qrCodeStatic = `shop_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`

        const shop = await prisma.shop.create({
            data: {
                name,
                address,
                phone,
                qrCodeStatic,
                partnerId: req.userId,
                bonusThreshold: bonusThreshold ? parseInt(bonusThreshold) : 3,
                bonusRewardText: bonusRewardText || "Скидка 100 ₽",
                bonusRewardValue: bonusRewardValue
                    ? parseInt(bonusRewardValue)
                    : 100,
            },
        })

        const qrUrl = `${process.env.FRONTEND_URL}/shop/${shop.id}?from=qr`
        const qrDataUrl = await QRCode.toDataURL(qrUrl)
        res.status(201).json({ shop, qrDataUrl })
    },
)

// GET /api/shops — получение списка магазинов с фильтрацией по роли
router.get("/", authenticate, async (req, res) => {
    const { userRole, userId } = req

    let shops = []

    if (userRole === "admin") {
        shops = await prisma.shop.findMany({
            include: { partner: { select: { username: true, email: true } } },
        })
    } else if (userRole === "partner") {
        shops = await prisma.shop.findMany({
            where: { partnerId: userId },
            include: { partner: { select: { username: true, email: true } } },
        })
    } else if (userRole === "seller") {
        // Продавец видит только магазины, к которым привязан
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { sellerInShops: true },
        })
        const shopIds = user.sellerInShops.map((s) => s.id)
        shops = await prisma.shop.findMany({
            where: { id: { in: shopIds } },
            include: { partner: { select: { username: true, email: true } } },
        })
    } else {
        // Покупатель (customer) видит все магазины
        shops = await prisma.shop.findMany({
            include: { partner: { select: { username: true, email: true } } },
        })
    }

    res.json(shops)
})

// GET /api/shops/:id — детали одного магазина (доступно всем аутентифицированным)
router.get("/:id", async (req, res) => {
    const shopId = parseInt(req.params.id)
    const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        include: { partner: { select: { username: true, email: true } } },
    })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })
    res.json(shop)
})

// PUT /api/shops/:id — обновление магазина (только владелец или админ)
router.put("/:id", authenticate, async (req, res, next) => {
    const shopId = parseInt(req.params.id)
    const {
        name,
        address,
        phone,
        bonusThreshold,
        bonusRewardText,
        bonusRewardValue,
    } = req.body

    if (!name || !address) {
        return res.status(400).json({ error: "Название и адрес обязательны" })
    }

    const shop = await prisma.shop.findUnique({ where: { id: shopId } })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })
    if (req.userRole !== "admin" && shop.partnerId !== req.userId) {
        return res.status(403).json({ error: "Нет прав" })
    }

    const updated = await prisma.shop.update({
        where: { id: shopId },
        data: {
            name,
            address,
            phone: phone || null,
            bonusThreshold: bonusThreshold ? parseInt(bonusThreshold) : 3,
            bonusRewardText: bonusRewardText || "Скидка 100 ₽",
            bonusRewardValue: bonusRewardValue
                ? parseInt(bonusRewardValue)
                : 100,
        },
    })
    res.json(updated)
})

// GET /api/shops/:id/qr — получить QR-код магазина (только владелец или привязанный продавец)
router.get("/:id/qr", authenticate, async (req, res) => {
    const shopId = parseInt(req.params.id)
    const shop = await prisma.shop.findUnique({ where: { id: shopId } })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })

    // Проверка прав: владелец, админ, или продавец, привязанный к этому магазину
    let allowed = false
    if (req.userRole === "admin") allowed = true
    else if (req.userRole === "partner" && shop.partnerId === req.userId)
        allowed = true
    else if (req.userRole === "seller") {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            include: { sellerInShops: true },
        })
        allowed = user.sellerInShops.some((s) => s.id === shopId)
    }
    if (!allowed) {
        return res
            .status(403)
            .json({ error: "Нет доступа к QR-коду этого магазина" })
    }

    const qrUrl = `${process.env.FRONTEND_URL}/shop/${shop.id}?from=qr`
    const qrDataUrl = await QRCode.toDataURL(qrUrl)
    res.json({ qrDataUrl })
})

// POST /api/shops/:shopId/sellers - привязать продавца к магазину (только владелец или админ)
router.post("/:shopId/sellers", authenticate, async (req, res) => {
    const shopId = parseInt(req.params.shopId)
    const { sellerId } = req.body
    const sellerIdInt = parseInt(sellerId)
    if (isNaN(shopId) || isNaN(sellerIdInt)) {
        return res.status(400).json({ error: "Некорректные идентификаторы" })
    }

    const shop = await prisma.shop.findUnique({ where: { id: shopId } })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })

    if (req.userRole !== "admin" && shop.partnerId !== req.userId) {
        return res.status(403).json({ error: "Нет прав" })
    }

    const seller = await prisma.user.findUnique({ where: { id: sellerIdInt } })
    if (!seller) return res.status(404).json({ error: "Продавец не найден" })
    if (seller.role !== "seller") {
        return res
            .status(400)
            .json({ error: "Пользователь не является продавцом" })
    }

    // Проверка, не привязан ли уже
    const alreadyHas = await prisma.shop.findFirst({
        where: { id: shopId, sellers: { some: { id: sellerIdInt } } },
    })
    if (alreadyHas) {
        return res.status(400).json({ error: "Продавец уже привязан" })
    }

    await prisma.shop.update({
        where: { id: shopId },
        data: { sellers: { connect: { id: sellerIdInt } } },
    })

    res.json({ message: "Продавец привязан" })
})

// GET /api/shops/:shopId/sellers - список продавцов магазина
router.get("/:shopId/sellers", authenticate, async (req, res) => {
    const shopId = parseInt(req.params.shopId)
    const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        include: {
            sellers: { select: { id: true, username: true, email: true } },
        }, // <-- ЗДЕСЬ ИСПРАВЛЕНО
    })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })
    // Проверка прав: владелец, админ или продавец, работающий в этом магазине
    let allowed = false
    if (req.userRole === "admin") allowed = true
    else if (req.userRole === "partner" && shop.partnerId === req.userId)
        allowed = true
    else if (req.userRole === "seller") {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            include: { sellerInShops: true },
        })
        allowed = user.sellerInShops.some((s) => s.id === shopId)
    }
    if (!allowed) return res.status(403).json({ error: "Нет прав" })
    res.json(shop.sellers)
})

// DELETE /api/shops/:shopId/sellers/:sellerId — отвязать продавца от магазина
router.delete("/:shopId/sellers/:sellerId", authenticate, async (req, res) => {
    const shopId = parseInt(req.params.shopId)
    const sellerId = parseInt(req.params.sellerId)
    if (isNaN(shopId) || isNaN(sellerId)) {
        return res.status(400).json({ error: "Некорректные идентификаторы" })
    }

    const shop = await prisma.shop.findUnique({ where: { id: shopId } })
    if (!shop) return res.status(404).json({ error: "Магазин не найден" })

    // Проверка прав: только владелец магазина или админ
    if (req.userRole !== "admin" && shop.partnerId !== req.userId) {
        return res.status(403).json({ error: "Нет прав" })
    }

    // Проверяем, что продавец действительно привязан
    const seller = await prisma.user.findUnique({ where: { id: sellerId } })
    if (!seller) return res.status(404).json({ error: "Продавец не найден" })

    await prisma.shop.update({
        where: { id: shopId },
        data: { sellers: { disconnect: { id: sellerId } } },
    })

    res.json({ message: "Продавец отвязан" })
})

// DELETE /api/shops/:id — удалить магазин (только владелец или админ)
router.delete("/:id", authenticate, async (req, res, next) => {
    const shopId = parseInt(req.params.id)
    try {
        const shop = await prisma.shop.findUnique({ where: { id: shopId } })
        if (!shop) return res.status(404).json({ error: "Магазин не найден" })

        // Проверка прав: админ или владелец магазина
        if (req.userRole !== "admin" && shop.partnerId !== req.userId) {
            return res
                .status(403)
                .json({ error: "Нет прав на удаление этого магазина" })
        }

        await prisma.shop.delete({ where: { id: shopId } })
        res.json({ message: "Магазин успешно удален" })
    } catch (err) {
        console.error("Ошибка при удалении магазина:", err)
        // Если в базе не настроен каскад, выдаст ошибку связей
        res.status(500).json({
            error: "Ошибка при удалении. Возможно, есть связанные покупки.",
        })
    }
})

export default router
