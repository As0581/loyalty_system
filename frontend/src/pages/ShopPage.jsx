import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "../services/api"
import BackButton from "../components/BackButton"

export default function ShopPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [shop, setShop] = useState(null)
    const [progress, setProgress] = useState(null) // прогресс текущего пользователя по этому магазину
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    useEffect(() => {
        const loadShop = async () => {
            try {
                const res = await api.get(`/shops/${id}`)
                setShop(res.data)
            } catch (err) {
                setError("Магазин не найден")
            } finally {
                setLoading(false)
            }
        }
        loadShop()
    }, [id])

    // Подгружаем прогресс пользователя (только если авторизован)
    useEffect(() => {
        const token = localStorage.getItem("token")
        if (!token) return

        const loadProgress = async () => {
            try {
                const res = await api.get("/users/me/progress")
                const found = res.data.find((p) => p.shopId === parseInt(id))
                if (found) setProgress(found)
            } catch (err) {
                // если ошибка — просто не показываем прогресс
            }
        }
        loadProgress()
    }, [id])

    const handlePurchase = async () => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate(`/login?redirect=/shop/${id}`)
            return
        }
        setMessage("")
        try {
            await api.post("/purchases", { shopId: parseInt(id) })
            setMessage("Запрос отправлен продавцу. Ожидайте подтверждения.")
        } catch (err) {
            setMessage(err.response?.data?.error || "Ошибка, попробуйте позже")
        }
    }

    if (loading) return <div>Загрузка...</div>
    if (error) return <div>{error}</div>
    if (!shop) return <div>Магазин не найден</div>

    const token = localStorage.getItem("token")
    const fallback = token ? "/bonuses" : "/login"

    // Сколько покупок осталось (если прогресс есть)
    const remaining = progress ? progress.remaining : null

    return (
        <div
            style={{ maxWidth: "600px", margin: "2rem auto", padding: "1rem" }}
        >
            <BackButton fallback={fallback} />

            <h1>{shop.name}</h1>
            <p>
                <strong>Адрес:</strong> {shop.address}
            </p>
            {shop.phone && (
                <p>
                    <strong>Телефон:</strong> {shop.phone}
                </p>
            )}

            {/* Блок бонусной программы */}
            <div className="card" style={{ marginTop: "1.5rem" }}>
                <h2 style={{ marginTop: 0 }}>Программа лояльности</h2>
                <p style={{ fontSize: "1.05rem", marginBottom: "0.5rem" }}>
                    <strong>Каждая {shop.bonusThreshold}-я покупка</strong> —{" "}
                    <strong style={{ color: "var(--accent)" }}>
                        {shop.bonusRewardText || "бонус"}
                    </strong>
                </p>

                {/* Прогресс, если пользователь авторизован и уже покупал */}
                {progress && (
                    <div style={{ marginTop: "1rem" }}>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "0.9rem",
                            }}
                        >
                            <span>
                                Ваши покупки: {progress.purchased} из{" "}
                                {progress.threshold}
                            </span>
                            <span>Осталось: {progress.remaining}</span>
                        </div>
                        <div
                            style={{
                                width: "100%",
                                height: "12px",
                                backgroundColor: "var(--bg-main)",
                                border: "1px solid var(--border)",
                                borderRadius: "6px",
                                overflow: "hidden",
                                marginTop: "0.25rem",
                            }}
                        >
                            <div
                                style={{
                                    width: `${(progress.purchased / progress.threshold) * 100}%`,
                                    height: "100%",
                                    backgroundColor: "var(--accent)",
                                    transition: "width 0.3s",
                                }}
                            />
                        </div>
                        {remaining === 0 && (
                            <p
                                style={{
                                    color: "var(--accent)",
                                    marginTop: "0.5rem",
                                    fontSize: "0.9rem",
                                }}
                            >
                                🎉 Вы накопили бонус! Активируйте его в разделе
                                «Бонусы».
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Кнопка "Я здесь" */}
            <button
                onClick={handlePurchase}
                className="btn-primary"
                style={{
                    marginTop: "1.5rem",
                    padding: "0.75rem 1.5rem",
                    fontSize: "1.1rem",
                    width: "100%",
                }}
            >
                Я здесь, получить бонус
            </button>

            {message && (
                <p
                    style={{
                        marginTop: "1rem",
                        color: "var(--text-muted)",
                        textAlign: "center",
                    }}
                >
                    {message}
                </p>
            )}
        </div>
    )
}
