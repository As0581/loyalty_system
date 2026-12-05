import express from "express"
import { authenticate } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"
import QRCode from "qrcode"
import redis from "../../lib/redis.js"
import crypto from "crypto"

const router = express.Router()

// POST /api/bonuses/:id/generate-qr
// router.post("/:id/generate-qr", authenticate, async (req, res) => {
//     const bonusId = parseInt(req.params.id)
//     const userId = req.userId

//     const bonus = await prisma.bonus.findFirst({
//         where: { id: bonusId, userId, used: false },
//     })
//     if (!bonus) {
//         return res
//             .status(404)
//             .json({ error: "Бонус не найден или уже использован" })
//     }

//     const token = crypto.randomBytes(32).toString("hex")
//     await redis.setex(`bonus:${token}`, 300, bonusId.toString()) // 5 минут

//     const qrUrl = `${process.env.API_URL}/api/bonuses/use?token=${token}`
//     const qrDataUrl = await QRCode.toDataURL(qrUrl)

//     res.json({ qrDataUrl, token })
// })

// POST /api/bonuses/:id/generate-code
router.post("/:id/generate-code", authenticate, async (req, res) => {
    const bonusId = parseInt(req.params.id)
    const userId = req.userId

    const bonus = await prisma.bonus.findFirst({
        where: { id: bonusId, userId, used: false },
    })
    if (!bonus) {
        return res
            .status(404)
            .json({ error: "Бонус не найден или уже использован" })
    }

    // 1. Удаляем старый код, если он существует
    const oldCodeKey = `bonus_code_current:${bonusId}`
    const oldCode = await redis.get(oldCodeKey)
    if (oldCode) {
        await redis.del(`bonus:${oldCode}`)
        await redis.del(oldCodeKey)
    }

    // 2. Генерируем новый 6-значный код
    const newCode = Math.floor(100000 + Math.random() * 900000).toString()

    // 3. Сохраняем код в Redis (связь код → bonusId)
    await redis.setex(`bonus:${newCode}`, 300, bonusId.toString())
    // 4. Сохраняем текущий код для бонуса (чтобы знать, какой код активен)
    await redis.setex(oldCodeKey, 300, newCode)

    res.json({ code: newCode })
})

// GET /api/bonuses/use (доступно всем, т.к. продавец может не быть авторизован? Но лучше защитить)
router.get("/use", async (req, res) => {
    const { token } = req.query
    if (!token) return res.status(400).send("Отсутствует код")

    const bonusId = await redis.get(`bonus:${token}`)
    if (!bonusId)
        return res.status(404).send("Недействительный или просроченный код")

    // Активируем бонус в БД
    await prisma.bonus.update({
        where: { id: parseInt(bonusId) },
        data: { used: true, usedAt: new Date() },
    })

    // Удаляем ключи (и код, и связку с бонусом)
    await redis.del(`bonus:${token}`)
    await redis.del(`bonus_code_current:${parseInt(bonusId)}`)

    res.send("Бонус активирован!")
})

export default router
