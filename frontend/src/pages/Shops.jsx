import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../services/api"

export default function Home() {
    const navigate = useNavigate()
    const [shops, setShops] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get("/shops")
            .then((res) => {
                setShops(res.data)
                setLoading(false)
            })
            .catch((err) => {
                console.error("Ошибка загрузки заведений:", err)
                setLoading(false)
            })
    }, [])

    const handlePurchase = async (e, shopId) => {
        e.stopPropagation() // предотвращаем переход на страницу магазина
        try {
            await api.post("/purchases", { shopId })
            alert("Запрос отправлен продавцу. Ожидайте подтверждения.")
        } catch (err) {
            alert("Ошибка: " + (err.response?.data?.error || ""))
        }
    }

    if (loading) return <div>Загрузка...</div>

    return (
        <div className="shops__container">
            <h1>Заведения</h1>
            {shops.length === 0 ? (
                <p>Пока нет заведений</p>
            ) : (
                <ul style={{ listStyle: "none", padding: 0 }}>
                    {shops.map((shop) => (
                        <li
                            key={shop.id}
                            onClick={() => navigate(`/shop/${shop.id}`)}
                            style={{
                                border: "1px solid #ccc",
                                padding: "1rem",
                                margin: "20px auto",
                                borderRadius: "8px",
                                cursor: "pointer",
                                transition: "background-color 0.2s",
                                maxWidth: "400px",
                            }}
                            onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                    "#334155")
                            }
                            onMouseLeave={(e) =>
                                (e.currentTarget.style.backgroundColor =
                                    "transparent")
                            }
                        >
                            <div>
                                <h3 style={{ margin: "0 0 0.25rem 0" }}>
                                    Заведение: {shop.name}
                                </h3>
                                <p style={{ margin: "0.25rem 0" }}>
                                    Адрес: {shop.address}
                                </p>
                                {shop.phone && (
                                    <p style={{ margin: "0.25rem 0" }}>
                                        Номер телефона: {shop.phone}
                                    </p>
                                )}
                            </div>
                            {/* <button
                                onClick={(e) => handlePurchase(e, shop.id)}
                                style={{ marginTop: "0.5rem" }}
                            >
                                Я здесь, получить бонус
                            </button> */}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
