import "dotenv/config"
import prisma from "./lib/prisma.js"

async function test() {
    try {
        await prisma.$connect()
        console.log("✅ Подключение к БД успешно")
        const count = await prisma.user.count()
        console.log(`📊 В базе ${count} пользователей`)
    } catch (e) {
        console.error("❌ Ошибка:", e)
    } finally {
        await prisma.$disconnect()
    }
}
test()
