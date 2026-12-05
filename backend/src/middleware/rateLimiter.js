import rateLimit from "express-rate-limit"

// Лимитер для входа (строгий)
export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 10, // максимум 10 попыток с одного IP
    message: { error: "Слишком много попыток входа. Попробуйте позже." },
    standardHeaders: true, // Возвращать заголовки с информацией о лимите
    legacyHeaders: false, // Отключить устаревшие заголовки
})

// Лимитер для регистрации (чуть мягче, но тоже строгий)
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 час
    max: 5, // максимум 5 регистраций с одного IP
    message: { error: "Слишком много попыток регистрации. Попробуйте позже." },
    standardHeaders: true,
    legacyHeaders: false,
})
