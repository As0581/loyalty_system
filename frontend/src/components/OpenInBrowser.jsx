import { useEffect, useState } from "react"

export default function OpenInBrowser() {
    const [show, setShow] = useState(false)

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const fromQr = params.get("from") === "qr"
        const ua = navigator.userAgent || ""
        const isIOS = /iPhone|iPad|iPod/i.test(ua)

        if (fromQr && isIOS) {
            setShow(true)
        }
    }, [])

    if (!show) return null

    return (
        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                backgroundColor: "#fffbe6",
                borderBottom: "1px solid #ffe58f",
                padding: "0.75rem 1rem",
                textAlign: "center",
                fontSize: "0.9rem",
                zIndex: 9999,
                color: "#333",
                lineHeight: "1.5",
            }}
        >
            📱 Чтобы данные сохранялись, нажмите <strong>⤴ (Поделиться)</strong>{" "}
            внизу экрана → <strong>«Открыть в Safari»</strong>
            <br />
            ИЛИ нажмите на значок 🧭 Safari
            <button
                onClick={() => setShow(false)}
                style={{
                    marginLeft: "0.75rem",
                    padding: "0.2rem 0.5rem",
                    fontSize: "0.85rem",
                    backgroundColor: "transparent",
                    color: "#666",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                    cursor: "pointer",
                }}
            >
                ✕
            </button>
        </div>
    )
}
