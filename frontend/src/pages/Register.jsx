import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import api from "../services/api"

// Выносим функцию, чтобы она была доступна и в useEffect, и в handleSubmit
const getDefaultRedirect = (role) => {
    if (role === "customer") return "/bonuses"
    if (role === "seller") return "/seller"
    if (role === "partner" || role === "admin") return "/partner/shops"
    return "/"
}

export default function Register({ onAuth }) {
    const navigate = useNavigate()
    const location = useLocation()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [email, setEmail] = useState("")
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
            const res = await api.post("/auth/register", {
                username,
                password,
                email,
            })
            localStorage.setItem("token", res.data.token)
            localStorage.setItem("user", JSON.stringify(res.data.user))

            if (onAuth) onAuth(res.data.token, res.data.user)

            // Умный редирект после регистрации
            const role = res.data.user.role
            const targetPath =
                redirect && redirect !== "/"
                    ? redirect
                    : getDefaultRedirect(role)
            navigate(targetPath)
        } catch (err) {
            setError(err.response?.data?.error || "Ошибка регистрации")
        }
    }

    return (
        <form class="auth__form" onSubmit={handleSubmit}>
            <h2>Регистрация</h2>
            {error && <div style={{ color: "red" }}>{error}</div>}
            <label>Логин</label>
            <input
                type="text"
                placeholder="Username (латиница, цифры)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                minLength={3}
            />
            <label>Пароль</label>
            <input
                type="password"
                placeholder="Пароль (минимум 6 символов)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
            />
            <label>Почту, если хотите</label>
            <input
                type="email"
                placeholder="Email (необязательно)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">Зарегистрироваться</button>
            <p
                style={{
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                    textAlign: "center",
                    marginTop: "1rem",
                    lineHeight: "1.4",
                }}
            >
                Нажимая «Зарегистрироваться», вы соглашаетесь с{" "}
                <a
                    href="/terms"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--accent)" }}
                >
                    Пользовательским соглашением
                </a>{" "}
                и{" "}
                <a
                    href="/privacy"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--accent)" }}
                >
                    Политикой конфиденциальности
                </a>
            </p>
            <p>
                Уже есть аккаунт?{" "}
                <Link
                    className="auth__link"
                    to={`/login?redirect=${encodeURIComponent(redirect)}`}
                >
                    Войти
                </Link>
            </p>
        </form>
    )
}
