import express from "express"
import { authenticate } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"

const router = express.Router()

// GET /api/users/sellers – только для партнёров и админов
router.get("/sellers", authenticate, async (req, res) => {
    if (req.userRole !== "partner" && req.userRole !== "admin") {
        return res.status(403).json({ error: "Доступ запрещён" })
    }
    const sellers = await prisma.user.findMany({
        where: { role: "seller" },
        select: { id: true, username: true, email: true },
    })
    res.json(sellers)
})

// GET /api/users/me/bonuses - получить бонусы текущего пользователя
router.get("/me/bonuses", authenticate, async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.userId },
        include: { bonuses: true },
    })
    if (!user) return res.status(404).json({ error: "Пользователь не найден" })
    // Возвращаем только неиспользованные бонусы (или все)
    res.json(user.bonuses)
})

// GET /api/users/me/progress — прогресс до следующего бонуса
router.get("/me/progress", authenticate, async (req, res, next) => {
    try {
        const progress = await prisma.userShopProgress.findMany({
            where: { userId: req.userId },
            include: {
                shop: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        bonusThreshold: true,
                        bonusRewardText: true,
                    },
                },
            },
        })

        const result = progress.map((p) => {
            const threshold = p.shop.bonusThreshold || 3
            const purchased = p.purchaseCount % threshold
            return {
                shopId: p.shopId,
                shopName: p.shop.name,
                shopAddress: p.shop.address,
                purchased: purchased,
                remaining: threshold - purchased,
                total: p.purchaseCount,
                threshold: threshold,
                rewardText: p.shop.bonusRewardText || "Бонус",
            }
        })

        res.json(result)
    } catch (err) {
        next(err)
    }
})

// PUT /api/users/me/username — изменить свой username
router.put("/me/username", authenticate, async (req, res) => {
    const userId = req.userId
    const { username } = req.body

    // Валидация
    if (!username || username.length < 3) {
        return res.status(400).json({ error: "Username минимум 3 символа" })
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return res.status(400).json({ error: "Только латиница, цифры и _" })
    }

    // Проверяем, не занят ли ник
    const existing = await prisma.user.findUnique({ where: { username } })
    if (existing && existing.id !== userId) {
        return res.status(400).json({ error: "Этот username уже занят" })
    }

    try {
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { username },
            select: { id: true, username: true, email: true, role: true }, // Отдаем без пароля
        })
        res.json(updatedUser)
    } catch (err) {
        res.status(500).json({ error: "Ошибка при обновлении username" })
    }
})

export default router
