import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useState, useEffect } from "react"
import Navbar from "./components/NavBar"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Home from "./pages/Home"
import Bonuses from "./pages/Bonuses"
import Profile from "./pages/Profile"
import SellerDashboard from "./pages/SellerDashboard"
import PartnerShops from "./pages/PartnerShops"
import AdminPanel from "./pages/AdminPanel"
import PrivateRoute from "./components/PrivateRoute"
import Shops from "./pages/Shops"
import RoleBasedRoute from "./components/RoleBasedRoute"
import ShopPage from "./pages/ShopPage"
import OpenInBrowser from "./components/OpenInBrowser"
import AddToHomeScreen from "./components/AddToHomeScreen"
import Privacy from "./pages/Privacy"
import Terms from "./pages/Terms"
import Offer from "./pages/Offer"
import Footer from "./components/Footer"

function App() {
    const [token, setToken] = useState(localStorage.getItem("token"))
    const [user, setUser] = useState(() => {
        const u = localStorage.getItem("user")
        return u ? JSON.parse(u) : null
    })

    const handleAuth = (newToken, newUser) => {
        localStorage.setItem("token", newToken)
        localStorage.setItem("user", JSON.stringify(newUser))
        setToken(newToken)
        setUser(newUser)
    }

    const handleUpdateUser = (updatedUser) => {
        localStorage.setItem("user", JSON.stringify(updatedUser))
        setUser(updatedUser)
    }

    const handleLogout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        setToken(null)
        setUser(null)
    }

    // Для синхронизации между вкладками (опционально)
    useEffect(() => {
        const sync = () => {
            setToken(localStorage.getItem("token"))
            const u = localStorage.getItem("user")
            setUser(u ? JSON.parse(u) : null)
        }
        window.addEventListener("storage", sync)
        return () => window.removeEventListener("storage", sync)
    }, [])

    const isAuth = !!token

    return (
        <BrowserRouter>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: "100vh",
                }}
            >
                <AddToHomeScreen />
                {isAuth && <Navbar user={user} onLogout={handleLogout} />}
                <main style={{ flex: 1 }}>
                    <Routes>
                        <Route
                            path="/login"
                            element={<Login onAuth={handleAuth} />}
                        />
                        <Route
                            path="/register"
                            element={<Register onAuth={handleAuth} />}
                        />

                        {/* Главная (Бонусы) - только для покупателей */}
                        <Route
                            path="/"
                            element={
                                <RoleBasedRoute allowedRoles={["customer"]}>
                                    <Bonuses />
                                </RoleBasedRoute>
                            }
                        />

                        {/* Бонусы - только для покупателей */}
                        <Route
                            path="/bonuses"
                            element={
                                <RoleBasedRoute allowedRoles={["customer"]}>
                                    <Bonuses />
                                </RoleBasedRoute>
                            }
                        />

                        {/* Профиль - доступен всем авторизованным */}
                        <Route
                            path="/profile"
                            element={
                                <PrivateRoute>
                                    <Profile onUpdateUser={handleUpdateUser} />
                                </PrivateRoute>
                            }
                        />

                        {/* Продавец */}
                        <Route
                            path="/seller"
                            element={
                                <RoleBasedRoute allowedRoles={["seller"]}>
                                    <SellerDashboard />
                                </RoleBasedRoute>
                            }
                        />

                        {/* Партнёр / Админ */}
                        <Route
                            path="/partner/shops"
                            element={
                                <RoleBasedRoute
                                    allowedRoles={["partner", "admin"]}
                                >
                                    <PartnerShops />
                                </RoleBasedRoute>
                            }
                        />

                        {/* Карта заведений - только для покупателей (по твоей просьбе) */}
                        <Route
                            path="/shops"
                            element={
                                <RoleBasedRoute allowedRoles={["admin"]}>
                                    <Shops />
                                </RoleBasedRoute>
                            }
                        />

                        {/* Публичная страница магазина (для QR-кодов) */}
                        <Route path="/shop/:id" element={<ShopPage />} />
                        <Route
                            path="/admin"
                            element={
                                <RoleBasedRoute allowedRoles={["admin"]}>
                                    <AdminPanel />
                                </RoleBasedRoute>
                            }
                        />
                        <Route path="/privacy" element={<Privacy />} />
                        <Route path="/terms" element={<Terms />} />
                        <Route path="/offer" element={<Offer />} />
                    </Routes>
                </main>
                <Footer />
            </div>
        </BrowserRouter>
    )
}

export default App
