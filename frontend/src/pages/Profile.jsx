import { useState } from "react"
import { useNavigate } from "react-router-dom"
import BackButton from "../components/BackButton"
import api from "../services/api"

export default function Profile({ onUpdateUser }) {
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const [newUsername, setNewUsername] = useState(user.username || "")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const navigate = useNavigate()

    const handleUpdateUsername = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")

        if (newUsername === user.username) return

        try {
            const res = await api.put("/users/me/username", {
                username: newUsername,
            })

            // Обновляем данные в App.jsx (и в localStorage)
            onUpdateUser(res.data)

            setSuccess("Ник успешно изменен!")
        } catch (err) {
            setError(err.response?.data?.error || "Ошибка при смене ника")
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        navigate("/login")
        window.location.reload()
    }

    return (
        <div
            style={{ maxWidth: "600px", margin: "2rem auto", padding: "1rem" }}
        >
            <BackButton fallback="/bonuses" />
            <h1>Мой профиль</h1>

            <div className="card" style={{ marginTop: "2rem" }}>
                <h3>Личные данные</h3>
                <p>
                    <strong>Текущий ник:</strong> {user.username}
                </p>
                {/* <p>
                    <strong>Роль:</strong> {user.role}
                </p> */}
                {user.email && (
                    <p>
                        <strong>Email:</strong> {user.email}
                    </p>
                )}
            </div>

            <div className="card" style={{ marginTop: "1rem" }}>
                <h3>Сменить никнейм</h3>
                {error && (
                    <div
                        style={{ color: "var(--accent)", marginBottom: "1rem" }}
                    >
                        {error}
                    </div>
                )}
                {success && (
                    <div style={{ color: "#10b981", marginBottom: "1rem" }}>
                        {success}
                    </div>
                )}

                <form
                    onSubmit={handleUpdateUsername}
                    style={{ padding: 0, margin: 0, maxWidth: "100%" }}
                >
                    <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="Новый ник"
                        minLength={3}
                        required
                    />
                    <button
                        type="submit"
                        className="btn-primary"
                        style={{ width: "100%" }}
                    >
                        Сохранить
                    </button>
                </form>
            </div>

            <div style={{ marginTop: "2rem", textAlign: "center" }}>
                <button
                    onClick={handleLogout}
                    style={{
                        backgroundColor: "transparent",
                        border: "1px solid var(--accent)",
                        color: "var(--accent)",
                    }}
                >
                    Выйти из аккаунта
                </button>
            </div>
        </div>
    )
}
