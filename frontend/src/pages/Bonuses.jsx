import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../services/api"

export default function Bonuses() {
    const [bonuses, setBonuses] = useState([])
    const [progressList, setProgressList] = useState([])
    const [generatedBonusId, setGeneratedBonusId] = useState(null)
    const navigate = useNavigate()

    //логика с qr кодами на будущее
    // const [qrCode, setQrCode] = useState(null)
    // const [tokenText, setTokenText] = useState("")

    const [generatedCode, setGeneratedCode] = useState(null)
    const [loading, setLoading] = useState(true)

    // 1. Тихое обновление данных (без показа экрана "Загрузка...")
    const refreshDataSilently = async () => {
        try {
            await Promise.all([loadBonuses(), loadProgress()])
        } catch (err) {
            console.error("Ошибка фонового обновления", err)
        }
    }

    // 2. Первая загрузка + запуск таймера
    useEffect(() => {
        const initFetch = async () => {
            setLoading(true)
            await refreshDataSilently()
            setLoading(false)
        }
        initFetch()

        // Запускаем автообновление каждые 5 секунд
        const interval = setInterval(() => {
            refreshDataSilently()
        }, 5000)

        // Очищаем таймер, когда уходим со страницы
        return () => clearInterval(interval)
    }, [])

    const loadBonuses = async () => {
        try {
            const res = await api.get("/users/me/bonuses")
            setBonuses(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            console.error("Ошибка загрузки бонусов", err)
            setBonuses([])
        }
    }

    const loadProgress = async () => {
        try {
            const res = await api.get("/users/me/progress")
            setProgressList(Array.isArray(res.data) ? res.data : [])
        } catch (err) {
            console.error("Ошибка загрузки прогресса", err)
            setProgressList([])
        }
    }
    // логика с qr
    // const generateQr = async (bonusId) => {
    //     try {
    //         const res = await api.post(`/bonuses/${bonusId}/generate-qr`)
    //         setQrCode(res.data.qrDataUrl)
    //         setTokenText(res.data.token)
    //     } catch (err) {
    //         alert("Ошибка генерации QR")
    //     }
    // }

    const generateCode = async (bonusId) => {
        try {
            const res = await api.post(`/bonuses/${bonusId}/generate-code`)
            setGeneratedCode(res.data.code)
            setGeneratedBonusId(bonusId) // Запоминаем, для какого бонуса код

            // Автоматически скрываем код и разблокируем кнопку через 5 минут
            setTimeout(
                () => {
                    setGeneratedCode(null)
                    setGeneratedBonusId(null)
                },
                5 * 60 * 1000,
            )
        } catch (err) {
            alert("Ошибка генерации кода")
        }
    }

    if (loading) return <div>Загрузка...</div>

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "1rem" }}>
            <h1>Мои бонусы</h1>

            {/* Прогресс по магазинам */}
            <section style={{ marginBottom: "2rem" }}>
                <h2>Прогресс по заведениям</h2>
                {progressList.length === 0 && (
                    <p>Вы ещё не совершали покупок ни в одном заведении.</p>
                )}
                {progressList.map((p) => (
                    <div
                        key={p.shopId}
                        onClick={() => navigate(`/shop/${p.shopId}`)}
                        style={{
                            marginBottom: "1rem",
                            padding: "1rem",
                            border: "1px solid #e0e0e0",
                            borderRadius: "8px",
                        }}
                    >
                        <h4 style={{ margin: "0 0 0.5rem 0" }}>{p.shopName}</h4>
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                fontSize: "0.9rem",
                            }}
                        >
                            <span>
                                Покупок: {p.purchased} из {p.threshold}
                            </span>
                            <span>Осталось: {p.remaining}</span>
                        </div>
                        <div
                            style={{
                                width: "100%",
                                height: "20px",
                                backgroundColor: "#eee",
                                borderRadius: "10px",
                                overflow: "hidden",
                                margin: "0.25rem 0",
                            }}
                        >
                            <div
                                style={{
                                    width: `${(p.purchased / p.threshold) * 100}%`,
                                    height: "100%",
                                    backgroundColor: "#4caf50",
                                    transition: "width 0.3s",
                                }}
                            />
                        </div>
                        <p
                            style={{
                                margin: "0.25rem 0 0 0",
                                fontSize: "0.85rem",
                                color: "#555",
                            }}
                        >
                            {p.remaining === 0
                                ? `🎉 Бонус получен: ${p.rewardText}! Активируйте его ниже.`
                                : `Осталось ${p.remaining} покупок до бонуса: ${p.rewardText}`}
                        </p>
                    </div>
                ))}
            </section>

            {/* Список бонусов */}
            <section>
                <h2>Доступные бонусы</h2>
                {bonuses.filter((b) => !b.used).length === 0 && (
                    <p>Нет активных бонусов</p>
                )}
                {generatedCode && (
                    <div
                        style={{
                            marginTop: "2rem",
                            textAlign: "center",
                            padding: "1rem",
                            border: "1px solid #4caf50",
                            borderRadius: "8px",
                        }}
                    >
                        <h3>Код для активации бонуса</h3>
                        <p
                            style={{
                                fontSize: "3rem",
                                letterSpacing: "0.5rem",
                                fontFamily: "monospace",
                                fontWeight: "bold",
                            }}
                        >
                            {generatedCode}
                        </p>
                        <p>
                            Покажите этот код продавцу. Код действителен 5
                            минут.
                        </p>
                        <button
                            onClick={() => {
                                setGeneratedCode(null)
                                setGeneratedBonusId(null) // <--- ДОБАВЬ ВОТ ЭТУ СТРОКУ
                            }}
                        >
                            Закрыть
                        </button>
                    </div>
                )}
                {bonuses
                    .filter((b) => !b.used)
                    .map((b) => (
                        <div
                            key={b.id}
                            className="card"
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <div>
                                <strong
                                    className="terminal-text"
                                    style={{
                                        fontSize: "1.5rem",
                                        color: "var(--neon-green)",
                                    }}
                                >
                                    {b.rewardText || `${b.value} БАЛЛОВ`}
                                </strong>
                                {b.shop && (
                                    <span
                                        style={{
                                            marginLeft: "0.5rem",
                                            color: "var(--text-muted)",
                                            fontSize: "0.9rem",
                                        }}
                                    >
                                        — {b.shop.name}
                                    </span>
                                )}
                            </div>

                            {/* ВОТ ТУТ МАГИЯ: Показываем кнопку, только если код для этого бонуса еще не сгенерирован */}
                            {generatedBonusId !== b.id && (
                                <button onClick={() => generateCode(b.id)}>
                                    АКТИВИРОВАТЬ
                                </button>
                            )}

                            {/* Опционально: можно показать текст вместо кнопки, чтобы было понятно, что происходит */}
                            {generatedBonusId === b.id && (
                                <span
                                    style={{
                                        color: "var(--neon-pink)",
                                        fontSize: "0.9rem",
                                    }}
                                >
                                    КОД АКТИВЕН
                                </span>
                            )}
                        </div>
                    ))}
            </section>

            {/* Отображение QR */}
            {/* {qrCode && (
                <div style={{ marginTop: "2rem", textAlign: "center" }}>
                    <h3>QR-код для активации</h3>
                    <img
                        src={qrCode}
                        alt="QR"
                        style={{ width: 200, height: 200 }}
                    />
                    <p>
                        Покажите продавцу QR-код или скажите код:{" "}
                        <strong style={{ fontFamily: "monospace" }}>
                            {tokenText}
                        </strong>
                    </p>
                    <button
                        onClick={() => {
                            setQrCode(null)
                            setTokenText("")
                            loadData() // обновим данные после активации
                        }}
                    >
                        Закрыть
                    </button>
                </div>
            )} */}
        </div>
    )
}
