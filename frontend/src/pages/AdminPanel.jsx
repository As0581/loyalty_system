import { useEffect, useState } from "react"
import api from "../services/api"

export default function AdminPanel() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        loadUsers()
    }, [])

    const loadUsers = async () => {
        try {
            const res = await api.get("/admin/users")
            setUsers(res.data)
        } catch (err) {
            setError("Ошибка загрузки пользователей. У вас есть права админа?")
        } finally {
            setLoading(false)
        }
    }

    const changeRole = async (userId, newRole) => {
        try {
            await api.put(`/admin/users/${userId}/role`, { role: newRole })
            // Обновляем локальный стейт, чтобы не делать лишний запрос
            setUsers(
                users.map((u) =>
                    u.id === userId ? { ...u, role: newRole } : u,
                ),
            )
        } catch (err) {
            alert("Ошибка при смене роли")
        }
    }

    const deleteUser = async (userId) => {
        // Обязательное окно подтверждения!
        const confirmDelete = window.confirm(
            "Вы уверены, что хотите удалить этого пользователя? Все его бонусы и история покупок будут стерты навсегда.",
        )
        if (!confirmDelete) return

        try {
            await api.delete(`/admin/users/${userId}`)
            // Убираем юзера из списка на экране
            setUsers(users.filter((u) => u.id !== userId))
        } catch (err) {
            alert(err.response?.data?.error || "Ошибка при удалении")
        }
    }

    if (loading) return <div>Загрузка...</div>
    if (error)
        return (
            <div style={{ color: "var(--accent)", textAlign: "center" }}>
                {error}
            </div>
        )

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "1rem" }}>
            <h1>Панель администратора</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
                Управление ролями пользователей
            </p>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                }}
            >
                {users.map((user) => (
                    <div
                        key={user.id}
                        className="card"
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "1rem",
                        }}
                    >
                        <div>
                            <strong style={{ fontSize: "1.1rem" }}>
                                {user.username}
                            </strong>
                            <div
                                style={{
                                    fontSize: "0.85rem",
                                    color: "var(--text-muted)",
                                }}
                            >
                                {user.email || "Без email"} | ID: {user.id}
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "1rem",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                }}
                            >
                                <label style={{ margin: 0 }}>Роль:</label>
                                <select
                                    value={user.role}
                                    onChange={(e) =>
                                        changeRole(user.id, e.target.value)
                                    }
                                    style={{
                                        width: "130px",
                                        marginBottom: 0,
                                        padding: "8px",
                                    }}
                                >
                                    <option value="customer">Покупатель</option>
                                    <option value="seller">Продавец</option>
                                    <option value="partner">Партнёр</option>
                                    <option value="admin">Админ</option>
                                </select>
                            </div>

                            {/* Кнопка удаления */}
                            <button
                                onClick={() => deleteUser(user.id)}
                                style={{
                                    backgroundColor: "var(--accent)",
                                    color: "white",
                                    border: "none",
                                    padding: "8px 12px",
                                    borderRadius: "4px",
                                    cursor: "pointer",
                                    fontSize: "0.85rem",
                                }}
                            >
                                Удалить
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
