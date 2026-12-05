import { useEffect, useState } from "react"
import api from "../services/api"

export default function SellerDashboard() {
    const [pendingPurchases, setPendingPurchases] = useState([])
    const [bonusCode, setBonusCode] = useState("")
    const [message, setMessage] = useState("")

    // Загружаем ожидающие покупки
    const loadPending = async () => {
        try {
            const res = await api.get("/purchases/pending")
            setPendingPurchases(res.data)
        } catch (err) {
            console.error("Ошибка загрузки покупок", err)
        }
    }

    useEffect(() => {
        loadPending()
        // Автообновление каждые 5 секунд (чтобы не перезагружать страницу вручную)
        const interval = setInterval(loadPending, 5000)
        return () => clearInterval(interval)
    }, [])

    // Подтверждение покупки
    const confirmPurchase = async (purchaseId) => {
        try {
            await api.put(`/purchases/${purchaseId}/confirm`)
            // Обновляем список после подтверждения
            loadPending()
            setMessage("Покупка подтверждена, бонусы начислены")
            setTimeout(() => setMessage(""), 3000)
        } catch (err) {
            alert("Ошибка подтверждения")
        }
    }

    const rejectPurchase = async (id) => {
        if (!window.confirm("Отклонить эту заявку?")) return
        try {
            await api.put(`/purchases/${id}/reject`)
            loadPending() // обновляем список
        } catch (err) {
            alert("Ошибка при отклонении")
        }
    }

    // Активация бонуса по коду (токену) из QR
    const activateBonus = async (e) => {
        e.preventDefault()
        if (!bonusCode.trim()) {
            alert("Введите код из QR")
            return
        }
        try {
            await api.get(`/bonuses/use?token=${bonusCode}`)
            setMessage("Бонус успешно активирован!")
            setBonusCode("")
            setTimeout(() => setMessage(""), 3000)
        } catch (err) {
            alert("Неверный или просроченный код")
        }
    }

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "1rem" }}>
            <h1>Панель продавца</h1>
            {message && (
                <div
                    style={{
                        backgroundColor: "#0650a5",
                        padding: "0.5rem",
                        marginBottom: "1rem",
                    }}
                >
                    {message}
                </div>
            )}

            {/* Секция 1: подтверждение покупок */}
            <section style={{ marginBottom: "2rem" }}>
                <h2>Ожидают подтверждения</h2>
                {pendingPurchases.length === 0 ? (
                    <p>Нет ожидающих покупок</p>
                ) : (
                    <ul style={{ listStyle: "none", padding: 0 }}>
                        {pendingPurchases.map((p) => (
                            <li
                                key={p.id}
                                style={{
                                    border: "1px solid #ccc",
                                    marginBottom: "0.5rem",
                                    padding: "0.5rem",
                                }}
                            >
                                <div>
                                    <strong>Магазин:</strong> {p.shop.name}
                                    <br />
                                    <strong>Покупатель:</strong>{" "}
                                    {p.user?.username || p.user?.email}
                                    <br />
                                    <strong>Сумма чека:</strong>{" "}
                                    {p.amount ? `${p.amount} ₽` : "не указана"}
                                </div>
                                <button
                                    onClick={() => confirmPurchase(p.id)}
                                    style={{ marginTop: "0.5rem" }}
                                >
                                    Подтвердить покупку
                                </button>
                                <button
                                    onClick={() => rejectPurchase(p.id)}
                                    style={{
                                        backgroundColor: "transparent",
                                        border: "1px solid var(--accent)",
                                        color: "var(--accent)",
                                    }}
                                >
                                    Отклонить
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {/* Секция 2: активация бонуса по коду (продавец вводит токен из QR) */}
            <section>
                <h2>Активировать бонус покупателя</h2>
                <form className="bonus-activate__form" onSubmit={activateBonus}>
                    <input
                        type="text"
                        placeholder="Введите код из QR-кода покупателя"
                        value={bonusCode}
                        onChange={(e) => setBonusCode(e.target.value)}
                        style={{
                            width: "300px",
                            marginRight: "0.5rem",
                            padding: "0.3rem",
                        }}
                    />
                    <button type="submit">Активировать</button>
                </form>
                {/* <p
                    style={{
                        fontSize: "0.9rem",
                        color: "#555",
                        marginTop: "0.5rem",
                    }}
                >
                    Покупатель показывает QR-код. Вы можете отсканировать его
                    камерой (если добавить сканер) или вручную ввести код,
                    который отображается под QR.
                </p> */}
            </section>
        </div>
    )
}
