import axios from "axios"

const api = axios.create({
    baseURL: "https://khbfv8hf-3000.eun1.devtunnels.ms/api", // URL твоего бэкенда (может быть изменён позже)
})
// const api = axios.create({
//     baseURL: "http://localhost:3000/api",
// })

// Добавляем токен авторизации в каждый запрос, если он есть
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthRequest =
            error.config?.url?.includes("/auth/login") ||
            error.config?.url?.includes("/auth/register")

        if (error.response?.status === 401 && !isAuthRequest) {
            // Токен истёк или невалиден
            localStorage.removeItem("token")
            localStorage.removeItem("user")
            window.location.href = "/login"
        }
        return Promise.reject(error)
    },
)

export default api
