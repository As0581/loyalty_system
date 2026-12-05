import { useEffect, useState } from "react"

export default function AddToHomeScreen() {
    const [show, setShow] = useState(false)
    const [platform, setPlatform] = useState("") // 'ios' | 'android' | 'yandex'
    const [expanded, setExpanded] = useState(false)

    useEffect(() => {
        const ua = navigator.userAgent || ""
        const isIOS = /iPhone|iPad|iPod/i.test(ua)
        const isAndroid = /Android/i.test(ua)
        const isYandex = /YaBrowser/i.test(ua)

        // Проверяем, не запущено ли уже как PWA (standalone)
        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            window.navigator.standalone === true

        // Проверяем, не закрыл ли пользователь инструкцию ранее
        const dismissed = localStorage.getItem("hideAddToHomeScreen") === "true"

        if ((isIOS || isAndroid) && !isStandalone && !dismissed) {
            if (isIOS) setPlatform("ios")
            else if (isAndroid && isYandex) setPlatform("yandex")
            else setPlatform("android")
            setShow(true)
        }
    }, [])

    const handleDismiss = () => {
        localStorage.setItem("hideAddToHomeScreen", "true")
        setShow(false)
    }

    if (!show) return null

    return (
        <div
            style={{
                position: "fixed",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "#1a1a1a",
                color: "white",
                padding: "1rem",
                zIndex: 9998,
                boxShadow: "0 -2px 10px rgba(0,0,0,0.3)",
                fontSize: "0.9rem",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                }}
            >
                <div style={{ flex: 1 }}>
                    <strong>📱 Установите приложение</strong>
                    <p
                        style={{
                            margin: "0.25rem 0 0 0",
                            fontSize: "0.85rem",
                            color: "#ccc",
                        }}
                    >
                        Добавьте сайт на главный экран — быстрее и удобнее
                    </p>
                </div>
                <button
                    onClick={() => setExpanded(!expanded)}
                    style={{
                        padding: "0.4rem 0.8rem",
                        backgroundColor: "#4caf50",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        whiteSpace: "nowrap",
                    }}
                >
                    {expanded ? "Скрыть" : "Как?"}
                </button>
                <button
                    onClick={handleDismiss}
                    style={{
                        padding: "0.4rem 0.6rem",
                        backgroundColor: "transparent",
                        color: "#ccc",
                        border: "1px solid #555",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                    }}
                >
                    ✕
                </button>
            </div>

            {expanded && (
                <div
                    style={{
                        marginTop: "1rem",
                        padding: "0.75rem",
                        backgroundColor: "#2a2a2a",
                        borderRadius: "8px",
                        lineHeight: "1.6",
                    }}
                >
                    {platform === "ios" && (
                        <>
                            <strong>На iPhone (Safari):</strong>
                            <ol
                                style={{
                                    margin: "0.5rem 0 0 1.25rem",
                                    padding: 0,
                                }}
                            >
                                <li>
                                    Нажмите <strong>⤴ Поделиться</strong> внизу
                                    экрана
                                </li>
                                <li>
                                    Прокрутите и выберите{" "}
                                    <strong>«На экран "Домой"»</strong>
                                </li>
                                <li>
                                    Нажмите <strong>«Добавить»</strong>
                                </li>
                            </ol>
                        </>
                    )}

                    {platform === "android" && (
                        <>
                            <strong>На Android (Chrome):</strong>
                            <ol
                                style={{
                                    margin: "0.5rem 0 0 1.25rem",
                                    padding: 0,
                                }}
                            >
                                <li>
                                    Нажмите <strong>⋮ (меню)</strong> в правом
                                    верхнем углу
                                </li>
                                <li>
                                    Выберите{" "}
                                    <strong>«Установить приложение»</strong> или{" "}
                                    <strong>«Добавить на главный экран»</strong>
                                </li>
                                <li>Подтвердите</li>
                            </ol>
                        </>
                    )}

                    {platform === "yandex" && (
                        <>
                            <strong>На Android (Яндекс.Браузер):</strong>
                            <ol
                                style={{
                                    margin: "0.5rem 0 0 1.25rem",
                                    padding: 0,
                                }}
                            >
                                <li>
                                    Нажмите <strong>⋮ (меню)</strong> снизу
                                    справа
                                </li>
                                <li>
                                    Выберите{" "}
                                    <strong>
                                        «Добавить на главный экран»\«Добавить
                                        ярлык на рабочий стол»
                                    </strong>
                                </li>
                                <li>
                                    Подтвердите название и нажмите{" "}
                                    <strong>«Добавить»</strong>
                                </li>
                            </ol>
                        </>
                    )}
                </div>
            )}
        </div>
    )
}
