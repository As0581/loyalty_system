📋 Сводка проекта «Система лояльности для малого бизнеса»
Состояние: разработка MVP, готово к локальному тестированию.
Основная цель: предоставить заведениям инструмент для начисления и списания бонусов покупателям через QR/коды.

🧱 Стек технологий
Часть Технологии
Бэкенд Node.js (ESM), Express, Prisma (ORM), PostgreSQL, Redis
Фронтенд React, Vite, React Router
Авторизация JWT (1 час), bcrypt, вход по телефону/email
Инфраструктура Docker (Postgres, Redis), dev‑туннели, PM2 (планируется)

🗄️ Модели данных (Prisma)

prisma
model User {
id Int @id @default(autoincrement())
phone String @unique
email String? @unique
passwordHash String
name String?
role String @default("customer") // customer | seller | partner | admin
purchaseCount Int @default(0) // глобальный (пока используется)
bonusBalance Int @default(0)
createdAt DateTime @default(now())
shops Shop[] // если владелец
sellerInShops Shop[] @relation("SellerShops")
purchases Purchase[]
bonuses Bonus[]
shopsProgress UserShopProgress[]
}

model Shop {
id Int @id @default(autoincrement())
name String
address String
phone String?
qrCodeStatic String @unique
partnerId Int
partner User @relation(fields: [partnerId], references: [id])
sellers User[] @relation("SellerShops")
purchases Purchase[]
createdAt DateTime @default(now())
}

model Purchase {
id Int @id @default(autoincrement())
userId Int
shopId Int
amount Int?
bonusAward Int @default(0)
status String @default("pending") // pending | confirmed | cancelled
createdAt DateTime @default(now())
confirmedAt DateTime?
user User @relation(fields: [userId], references: [id])
shop Shop @relation(fields: [shopId], references: [id])
}

model Bonus {
id Int @id @default(autoincrement())
userId Int
shopId Int
value Int
used Boolean @default(false)
usedAt DateTime?
expiresAt DateTime?
createdAt DateTime @default(now())
user User @relation(fields: [userId], references: [id])
shop Shop @relation(fields: [shopId], references: [id])
}

model UserShopProgress {
id Int @id @default(autoincrement())
userId Int
shopId Int
purchaseCount Int @default(0)
user User @relation(fields: [userId], references: [id])
shop Shop @relation(fields: [shopId], references: [id])
@@unique([userId, shopId])
}
📡 Основные эндпоинты (REST API)
Метод Путь Описание Доступ
Auth
POST /api/auth/register Регистрация по телефону (email опционально) public
POST /api/auth/login Вход по телефону или email public
Shops
GET /api/shops Список магазинов (фильтрация по роли) все авторизованные
GET /api/shops/:id Детали магазина (публичный) public
POST /api/shops Создание магазина partner, admin
PUT /api/shops/:id Обновление магазина владелец, admin
GET /api/shops/:id/qr Получить QR‑код магазина (PNG) владелец, продавец, admin
POST /api/shops/:shopId/sellers Привязать продавца (по id) владелец, admin
DELETE /api/shops/:shopId/sellers/:sellerId Отвязать продавца владелец, admin
Purchases
POST /api/purchases Создать покупку (покупатель) customer
GET /api/purchases/pending Список ожидающих подтверждения seller, partner, admin
PUT /api/purchases/:id/confirm Подтвердить покупку → начислить бонус seller, partner, admin
Bonuses
POST /api/bonuses/:id/generate-code Сгенерировать 6‑значный код для бонуса customer
GET /api/bonuses/use?token=... Активировать бонус по коду seller, partner, admin
Users
GET /api/users/me/bonuses Список бонусов текущего пользователя customer
GET /api/users/me/progress Прогресс по каждому магазину customer
GET /api/users/sellers Список всех продавцов (для выбора) partner, admin
🧮 Логика бонусов
За каждую подтверждённую покупку в магазине увеличивается purchaseCount для пары (userId, shopId) (таблица UserShopProgress).

Порог = 3 покупки (пока жёстко, позже можно сделать настраиваемым).

При достижении порога создаётся Bonus со значением 100 (рублей или баллов), привязанный к этому магазину.

Бонус можно активировать (списать) через 6‑значный код (генерируется на 5 минут, хранится в Redis). Ввод кода выполняет продавец (вручную на странице /seller).

После активации бонус помечается used: true.

🧪 Текущее состояние (готово/в работе)
Компонент Статус
Регистрация / логин (телефон + email) ✅ Готово
Роли (customer, seller, partner, admin) ✅ Готово
Создание и редактирование магазинов ✅ Готово
Привязка/отвязка продавцов (ручной поиск) ✅ Готово
Публичная страница магазина (/shop/:id) ✅ Готово
Создание покупки («Я здесь») ✅ Готово
Подтверждение покупки продавцом ✅ Готово
Начисление бонуса по порогу (3 покупки) ✅ Готово
Генерация 6‑значного кода для бонуса ✅ Готово
Активация бонуса по коду (вручную) ✅ Готово
Прогресс‑бар по каждому магазину ✅ Готово
Глобальный обработчик ошибок (production/development) ✅ Готово
Автоматический редирект на логин при 401 (перехватчик axios) ✅ Готово
Админ‑панель (управление ролями, просмотр всех данных) ⏳ Отложено
Аналитика для партнёра ⏳ Отложено
Деплой (VPS, домен, SSL) ⏳ Планируется
Тестирование на телефоне (адаптив, сканер QR) ⏳ Планируется
🧪 План тестирования (чек-лист)
Регистрация с телефоном (и без email) → успех.

Регистрация с телефоном + email → успех.

Вход по телефону → успех.

Вход по email → успех.

Неверный пароль → ошибка без перезагрузки.

Создание магазина партнёром → QR‑код генерируется.

Привязка продавца (по id/email) → отображается в списке.

Покупатель нажимает «Я здесь» → покупка pending.

Продавец видит запрос в /seller → подтверждает.

После 3 подтверждений создаётся бонус.

Прогресс‑бар показывает 2/3, затем 3/3 и бонус.

Покупатель генерирует код → получает 6 цифр (или QR, если включён).

Продавец вводит код → бонус активируется (пометка used).

Страница магазина по QR‑ссылке открывается без логина.

Нажатие «Я здесь» без логина → редирект на логин с сохранением redirect.

После логина возврат на страницу магазина.

📌 Известные решения и оговорки
Телефон — обязательный уникальный идентификатор; email — опциональный, уникальный (если указан).

Номера телефонов принимаются в свободном формате (минимальная валидация по длине).

Бонусы пока жёстко: 3 покупки → бонус 100 руб. (в будущем настраиваемо по магазину).

QR‑коды для магазинов — статичные, ведут на /shop/:id. QR для активации бонуса заменён на 6‑значный код (можно вернуть при необходимости).

Продавцы привязываются только вручную через панель партнёра (старый способ). Новый способ по ссылке отложен.

Админ‑панель пока не реализована; управление ролями через базу или скрипты.

🚀 Ближайшие планы
Деплой на VPS (выбор сервера, настройка PostgreSQL, Redis, nginx, SSL).

Тестирование на реальных устройствах (телефон, планшет).

Настройка мониторинга (UptimeRobot, логирование ошибок).

Создание админ‑панели (управление пользователями, магазинами, просмотр логов).

Аналитика для партнёра (количество покупок, бонусов, активаций).
