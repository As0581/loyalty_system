import Redis from "ioredis"

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
    // Если соединение потеряно, пытаться переподключиться бесконечно
    retryStrategy(times) {
        const delay = Math.min(times * 50, 2000)
        return delay
    },
    // Не падать, если Redis временно недоступен
    maxRetriesPerRequest: null,
})

// ГЛАВНОЕ: перехватываем ошибки, чтобы Node.js не сходил с ума
redis.on("error", (err) => {
    console.error("⚠️ Ошибка Redis (соединение потеряно):", err.message)
})

redis.on("connect", () => {
    console.log("✅ Подключение к Redis успешно установлено")
})

export default redis
