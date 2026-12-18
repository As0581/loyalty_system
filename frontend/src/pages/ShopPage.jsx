import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import BackButton from "../components/BackButton"
import api from "../services/api"

export default function ShopPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [shop, setShop] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const token = localStorage.getItem("token")
    const fallback = token ? "/bonuses" : "/login"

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

    const handlePurchase = async () => {
        // Проверяем, авторизован ли пользователь
        const token = localStorage.getItem("token")
        if (!token) {
            // Если не авторизован – перенаправляем на логин с редиректом
            navigate(`/login?redirect=/shop/${id}`)
            return
        }
        try {
            await api.post("/purchases", { shopId: parseInt(id) })
            alert("Запрос отправлен продавцу. Ожидайте подтверждения.")
        } catch (err) {
            alert("Ошибка: " + (err.response?.data?.error || ""))
        }
    }

    if (loading) return <div>Загрузка...</div>
    if (error) return <div>{error}</div>
    if (!shop) return <div>Магазин не найден</div>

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
            <button
                onClick={handlePurchase}
                style={{ padding: "0.5rem 1rem", fontSize: "1.2rem" }}
            >
                Я здесь, получить бонус
            </button>
        </div>
    )
}
