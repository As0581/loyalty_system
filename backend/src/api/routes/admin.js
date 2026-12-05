import express from "express"
import { authenticate } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"

const router = express.Router()

// Вспомогательная функция: проверка на роль admin
const requireAdmin = (req, res, next) => {
    if (req.userRole !== "admin") {
        return res
            .status(403)
            .json({ error: "Доступ только для администратора" })
    }
    next()
}

// GET /api/admin/users — получить всех пользователей
router.get("/users", authenticate, requireAdmin, async (req, res) => {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
            createdAt: true,
        },
        orderBy: { id: "asc" },
    })
    res.json(users)
})

// PUT /api/admin/users/:id/role — изменить роль пользователя
router.put("/users/:id/role", authenticate, requireAdmin, async (req, res) => {
    const userId = parseInt(req.params.id)
    const { role } = req.body

    if (!["customer", "seller", "partner", "admin"].includes(role)) {
        return res.status(400).json({ error: "Недопустимая роль" })
    }

    const user = await prisma.user.update({
        where: { id: userId },
        data: { role },
        select: { id: true, username: true, role: true },
    })

    res.json(user)
})

// DELETE /api/admin/users/:id — удалить пользователя
router.delete("/users/:id", authenticate, requireAdmin, async (req, res) => {
    const userId = parseInt(req.params.id)

    // Защита: админ не может удалить сам себя
    if (userId === req.userId) {
        return res
            .status(400)
            .json({ error: "Вы не можете удалить свой собственный аккаунт" })
    }

    try {
        await prisma.user.delete({
            where: { id: userId },
        })
        res.json({ message: "Пользователь успешно удален" })
    } catch (err) {
        res.status(500).json({
            error: "Ошибка при удалении пользователя. Возможно, он владеет магазином.",
        })
    }
})

export default router
