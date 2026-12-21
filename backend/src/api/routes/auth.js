import express from "express"
import bcrypt from "bcrypt"
import { generateToken } from "../../lib/auth.js"
import prisma from "../../lib/prisma.js"
import { loginLimiter, registerLimiter } from "../../middleware/rateLimiter.js"

const router = express.Router()

// POST /api/auth/register
router.post("/register", registerLimiter, async (req, res, next) => {
    try {
        const { username, password, email } = req.body // Убрали name

        if (!username || !password) {
            return res
                .status(400)
                .json({ error: "Username и пароль обязательны" })
        }
        if (username.length < 3) {
            return res.status(400).json({ error: "Username минимум 3 символа" })
        }
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return res
                .status(400)
                .json({ error: "Username: только латиница, цифры и _" })
        }
        if (password.length < 6) {
            return res.status(400).json({ error: "Пароль минимум 6 символов" })
        }

        const existing = await prisma.user.findUnique({ where: { username } })
        if (existing) {
            return res.status(400).json({ error: "Этот username уже занят" })
        }

        let emailToSave = null
        if (email && email.trim() !== "") {
            const existingEmail = await prisma.user.findUnique({
                where: { email: email.trim() },
            })
            if (existingEmail) {
                return res
                    .status(400)
                    .json({ error: "Этот email уже используется" })
            }
            emailToSave = email.trim()
        }

        const passwordHash = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: {
                username,
                email: emailToSave,
                passwordHash,
                role: "customer",
            }, // Убрали name
        })

        const token = generateToken(user.id, user.role)
        res.status(201).json({
            token,
            user: { id: user.id, username, email: user.email, role: user.role },
        })
    } catch (err) {
        next(err)
    }
})

// POST /api/auth/login
router.post("/login", loginLimiter, async (req, res, next) => {
    try {
        const { username, password } = req.body

        if (!username || !password) {
            return res
                .status(400)
                .json({ error: "Username и пароль обязательны" })
        }

        const user = await prisma.user.findUnique({ where: { username } })
        if (!user) {
            return res
                .status(401)
                .json({ error: "Неверный username или пароль" })
        }

        const isValid = await bcrypt.compare(password, user.passwordHash)
        if (!isValid) {
            return res
                .status(401)
                .json({ error: "Неверный username или пароль" })
        }

        const token = generateToken(user.id, user.role)
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
        })
    } catch (err) {
        next(err)
    }
})

export default router
