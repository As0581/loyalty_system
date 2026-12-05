import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import api from "../services/api"

// Вынесем функцию наверх, чтобы она не пересоздавалась при каждом рендере
const getDefaultRedirect = (role) => {
    if (role === "customer") return "/bonuses"
    if (role === "seller") return "/seller"
    if (role === "partner" || role === "admin") return "/partner/shops"
    return "/"
}

export default function Login({ onAuth }) {
    const navigate = useNavigate()
    const location = useLocation()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")

    const params = new URLSearchParams(location.search)
    const redirect = params.get("redirect") || "/"

    useEffect(() => {
        const token = localStorage.getItem("token")
        const userStr = localStorage.getItem("user")

        if (token && userStr) {
            const user = JSON.parse(userStr)
            const targetPath =
                redirect && redirect !== "/"
                    ? redirect
                    : getDefaultRedirect(user.role)
            navigate(targetPath)
        }
    }, [navigate, redirect])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        try {
            const res = await api.post("/auth/login", { username, password })
            localStorage.setItem("token", res.data.token)
            localStorage.setItem("user", JSON.stringify(res.data.user))

            if (onAuth) onAuth(res.data.token, res.data.user)

            // --- ВОТ ТУТ ИСПРАВЛЕНИЕ ---
            const role = res.data.user.role
            const targetPath =
                redirect && redirect !== "/"
                    ? redirect
                    : getDefaultRedirect(role)
            navigate(targetPath)
        } catch (err) {
            setError(err.response?.data?.error || "Ошибка входа")
        }
    }

    return (
        <form className="auth__form" onSubmit={handleSubmit}>
            <h2>Вход</h2>
            {error && <div style={{ color: "red" }}>{error}</div>}
            <label>Логин</label>
            <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
            />
            <label>Пароль</label>
            <input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <button type="submit">Войти</button>
            <p>
                Нет аккаунта?{" "}
                <Link
                    className="auth__link"
                    to={`/register?redirect=${encodeURIComponent(redirect)}`}
                >
                    Зарегистрироваться
                </Link>
            </p>
        </form>
    )
}
