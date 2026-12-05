import { Navigate } from "react-router-dom"

export default function RoleBasedRoute({ children, allowedRoles }) {
    const token = localStorage.getItem("token")
    const userStr = localStorage.getItem("user")
    const user = userStr ? JSON.parse(userStr) : null
    const role = user?.role

    if (!token) {
        return <Navigate to="/login" />
    }

    if (!allowedRoles.includes(role)) {
        // Если роль не подходит — редиректим на правильную страницу
        if (role === "customer") return <Navigate to="/bonuses" />
        if (role === "seller") return <Navigate to="/seller" />
        if (role === "partner" || role === "admin")
            return <Navigate to="/partner/shops" />

        return <Navigate to="/login" /> // На всякий случай
    }

    return children
}
