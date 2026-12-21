import dotenv from "dotenv"
dotenv.config()

import express, { json } from "express"
import { Telegraf } from "telegraf"
import pkg from "@prisma/client"
const { PrismaClient } = pkg
import { PrismaPg } from "@prisma/adapter-pg"
import pkgPg from "pg"
const { Pool } = pkgPg
import Redis from "ioredis"
import cors from "cors"
import authRoutes from "./api/routes/auth.js"
import { authenticate } from "./lib/auth.js"
import shopRoutes from "./api/routes/shop.js"
import userRoutes from "./api/routes/user.js"
import purchaseRoutes from "./api/routes/purchase.js"
import bonusRoutes from "./api/routes/bonus.js"
import adminRoutes from "./api/routes/admin.js"
// import { apiLimiter } from "./middleware/rateLimiter.js"

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })
const redis = new Redis(process.env.REDIS_URL)
const bot = new Telegraf(process.env.BOT_TOKEN)
const app = express()
app.set("trust proxy", 1)

app.use(json())

app.get("/ping", (req, res) => {
    res.json({ pong: true, time: new Date() })
})

app.use(
    cors({
        origin: "*",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    }),
) // разрешаем запросы с любых источников (в продакшене ограничить)
app.use(express.json())
app.use("/api/auth", authRoutes)
app.use("/api/shops", shopRoutes)
app.use("/api/users", userRoutes)
app.use("/api/purchases", purchaseRoutes)
app.use("/api/bonuses", bonusRoutes)
app.use("/api/admin", adminRoutes)
// app.use("/api", apiLimiter)

app.get("/api/me", authenticate, (req, res) => {
    res.json({ userId: req.userId, role: req.userRole })
})

app.get("/api/whoami", (req, res) => {
    res.json({
        ip: req.ip,
        ips: req.ips,
        xForwardedFor: req.headers["x-forwarded-for"] || null,
        xRealIp: req.headers["x-real-ip"] || null,
    })
})

// bot.start(async (ctx) => {
//     await ctx.reply("Привет! Бот работает. Жди полную версию.")
// })

// bot.launch()
//     .then(() => console.log("✅ Бот запущен (polling)"))
//     .catch((err) => console.error("❌ Ошибка запуска бота:", err))

// // Корректная остановка бота по Ctrl+C
// process.once("SIGINT", () => bot.stop("SIGINT"))
// process.once("SIGTERM", () => bot.stop("SIGTERM"))

// Запуск API-сервера
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`✅ API сервер запущен на порту ${PORT}`)
})
