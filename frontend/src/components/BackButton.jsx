import { useNavigate, useLocation } from "react-router-dom"

export default function BackButton({ fallback = "/" }) {
    const navigate = useNavigate()
    const location = useLocation()

    const handleBack = () => {
        // Если это первая запись в истории (например, пришли по QR),
        // идём на fallback. Иначе — обычный "назад".
        const isFirstEntry = location.key === "default"
        if (isFirstEntry) {
            navigate(fallback)
        } else {
            navigate(-1)
        }
    }

    return (
        <button onClick={handleBack} className="back-btn">
            ← Назад
        </button>
    )
}
