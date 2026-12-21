import rateLimit from "express-rate-limit"

// Лимитер для входа: 5 неудачных попыток за 15 минут
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 5, // максимум 5 попыток
    skipSuccessfulRequests: true, // успешные входы не считаются
    message: {
        error: "Слишком много попыток входа. Попробуйте через 15 минут.",
    },
    standardHeaders: true,
    legacyHeaders: false,
})

// Лимитер для регистрации: 5 попыток за 1 час
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 час
    max: 5,
    message: { error: "Слишком много попыток регистрации. Попробуйте позже." },
    standardHeaders: true,
    legacyHeaders: false,
})

// Общий лимитер для API: 100 запросов за 15 минут
export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: "Слишком много запросов. Попробуйте позже." },
    standardHeaders: true,
    legacyHeaders: false,
})
