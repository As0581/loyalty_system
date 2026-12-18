import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"

export default function Navbar({ user, onLogout }) {
    const [isOpen, setIsOpen] = useState(false)
    const navigate = useNavigate()

    if (!user) return null
    const role = user.role

    // Функция для закрытия меню при клике на ссылку
    const closeMenu = () => setIsOpen(false)

    const handleLogout = () => {
        onLogout() // Очищаем токен и стейт в App.jsx
        closeMenu() // Закрываем бургер-меню (если открыто)
        navigate("/login") // Принудительно кидаем на страницу входа!
    }

    return (
        <nav className="navbar">
            <div className="nav-logo">
                <Link to="/" onClick={closeMenu}>
                    <img className="logo-pic" src="/logo.jpg" alt="" />
                </Link>
            </div>

            {/* Кнопка бургер (видна только на мобилках благодаря CSS) */}
            <button className="burger-btn" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? "✕" : "☰"}
            </button>

            {/* Само меню */}
            <div className={`nav-links ${isOpen ? "open" : ""}`}>
                {role === "customer" && (
                    <>
                        <Link to="/bonuses" onClick={closeMenu}>
                            Бонусы
                        </Link>
                        {/* <Link to="/shops" onClick={closeMenu}>
                            Заведения города
                        </Link> */}
                    </>
                )}

                {role === "seller" && (
                    <Link to="/seller" onClick={closeMenu}>
                        Продавцу
                    </Link>
                )}

                {(role === "partner" || role === "admin") && (
                    <Link to="/partner/shops" onClick={closeMenu}>
                        Мои магазины
                    </Link>
                )}
                {role === "admin" && (
                    <Link
                        to="/admin"
                        onClick={closeMenu}
                        style={{ color: "var(--accent)" }}
                    >
                        👑 Админка
                    </Link>
                )}

                <Link to="/profile" onClick={closeMenu}>
                    Профиль
                </Link>

                <div className="nav-user">
                    <span>👋 {user.username}</span>
                    <button
                        onClick={() => {
                            handleLogout()
                        }}
                    >
                        Выйти
                    </button>
                </div>
            </div>
        </nav>
    )
}
