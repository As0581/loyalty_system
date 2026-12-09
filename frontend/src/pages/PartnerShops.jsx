import { useEffect, useState } from "react"
import api from "../services/api"

export default function PartnerShops() {
    const [shops, setShops] = useState([])
    const [allSellers, setAllSellers] = useState([])
    const [sellersByShop, setSellersByShop] = useState({})
    const [selectedSellerId, setSelectedSellerId] = useState({})
    const [editingShop, setEditingShop] = useState(null)
    const [showQrShopId, setShowQrShopId] = useState(null)
    const [qrImage, setQrImage] = useState("")
    const [form, setForm] = useState({
        name: "",
        address: "",
        phone: "",
        bonusThreshold: 3,
        bonusRewardText: "Скидка 100 ₽",
        bonusRewardValue: 100,
    })
    const [newShopForm, setNewShopForm] = useState({
        name: "",
        address: "",
        phone: "",
        bonusThreshold: 3,
        bonusRewardText: "Скидка 100 ₽",
        bonusRewardValue: 100,
    })
    const [loading, setLoading] = useState(false)

    // Загрузка магазинов партнёра
    const loadShops = async () => {
        try {
            const res = await api.get("/shops")
            setShops(res.data)
        } catch (err) {
            console.error("Ошибка загрузки магазинов", err)
        }
    }

    // Загрузка всех продавцов
    const loadAllSellers = async () => {
        try {
            const res = await api.get("/users/sellers")
            setAllSellers(res.data)
        } catch (err) {
            console.error("Ошибка загрузки продавцов", err)
        }
    }

    // Загрузка продавцов для конкретного магазина
    const loadSellersForShop = async (shopId) => {
        try {
            const res = await api.get(`/shops/${shopId}/sellers`)
            setSellersByShop((prev) => ({ ...prev, [shopId]: res.data }))
        } catch (err) {
            console.error("Ошибка загрузки продавцов магазина", err)
        }
    }

    useEffect(() => {
        loadShops()
        loadAllSellers()
    }, [])

    useEffect(() => {
        shops.forEach((shop) => loadSellersForShop(shop.id))
    }, [shops])

    // Привязка продавца
    const attachSeller = async (shopId) => {
        const sellerId = selectedSellerId[shopId]
        if (!sellerId) {
            alert("Выберите продавца из списка")
            return
        }
        try {
            await api.post(`/shops/${shopId}/sellers`, { sellerId })
            alert("Продавец привязан")
            loadSellersForShop(shopId)
            setSelectedSellerId((prev) => ({ ...prev, [shopId]: "" }))
        } catch (err) {
            alert(err.response?.data?.error || "Ошибка привязки")
        }
    }

    const detachSeller = async (shopId, sellerId) => {
        if (!confirm("Отвязать продавца от магазина?")) return
        try {
            await api.delete(`/shops/${shopId}/sellers/${sellerId}`)
            loadSellersForShop(shopId)
        } catch (err) {
            alert(err.response?.data?.error || "Ошибка отвязки")
        }
    }

    // Редактирование
    const handleEdit = (shop) => {
        setEditingShop(shop)
        setForm({
            name: shop.name,
            address: shop.address,
            phone: shop.phone || "",
            bonusThreshold: shop.bonusThreshold || 3,
            bonusRewardText: shop.bonusRewardText || "Скидка 100 ₽",
            bonusRewardValue: shop.bonusRewardValue || 100,
        })
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        try {
            const res = await api.put(`/shops/${editingShop.id}`, form)
            setShops(shops.map((s) => (s.id === editingShop.id ? res.data : s)))
            setEditingShop(null)
        } catch (err) {
            alert("Ошибка обновления: " + (err.response?.data?.error || ""))
        }
    }

    const handleDelete = async (shopId, shopName) => {
        // Окно подтверждения
        const confirmDelete = window.confirm(
            `Вы уверены, что хотите удалить магазин "${shopName}"? Все его бонусы и история покупок будут стёрты навсегда.`,
        )
        if (!confirmDelete) return

        try {
            await api.delete(`/shops/${shopId}`)
            // Обновляем список магазинов, убирая удаленный
            setShops(shops.filter((s) => s.id !== shopId))
        } catch (err) {
            alert(err.response?.data?.error || "Ошибка при удалении")
        }
    }

    // Показать/скрыть QR
    const handleShowQr = async (shopId) => {
        if (showQrShopId === shopId) {
            setShowQrShopId(null)
            setQrImage("")
        } else {
            try {
                const res = await api.get(`/shops/${shopId}/qr`)
                setQrImage(res.data.qrDataUrl)
                setShowQrShopId(shopId)
            } catch (err) {
                alert("Не удалось загрузить QR-код")
            }
        }
    }

    // Создание нового магазина
    const handleCreate = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await api.post("/shops", newShopForm)
            setShops([...shops, res.data.shop])
            setNewShopForm({
                name: "",
                address: "",
                phone: "",
                bonusThreshold: 3,
                bonusRewardText: "Скидка 100 ₽",
                bonusRewardValue: 100,
            })
        } catch (err) {
            alert(err.response?.data?.error || "Ошибка создания")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "1rem" }}>
            <h1>Мои магазины</h1>
            {shops.length === 0 ? (
                <p>У вас пока нет магазинов. Создайте первый!</p>
            ) : (
                <ul style={{ listStyle: "none", padding: 0 }}>
                    {shops.map((shop) => (
                        <li
                            key={shop.id}
                            style={{
                                border: "1px solid #ccc",
                                marginBottom: "60px",
                                padding: "1rem",
                            }}
                        >
                            <div>
                                <strong>{shop.name}</strong> — {shop.address}{" "}
                                {shop.phone && `, тел. ${shop.phone}`}
                            </div>

                            {/* Настройки бонуса магазина */}
                            <div
                                style={{
                                    fontSize: "0.9rem",
                                    color: "#555",
                                    marginTop: "0.25rem",
                                }}
                            >
                                🎁 {shop.bonusThreshold} покупок →{" "}
                                {shop.bonusRewardText}
                            </div>

                            <div style={{ marginTop: "0.5rem" }}>
                                <div style={{ marginTop: "0.5rem" }}>
                                    <button onClick={() => handleEdit(shop)}>
                                        Редактировать
                                    </button>
                                    <button
                                        onClick={() => handleShowQr(shop.id)}
                                        style={{ marginLeft: "0.5rem" }}
                                    >
                                        {showQrShopId === shop.id
                                            ? "Скрыть QR"
                                            : "Показать QR"}
                                    </button>
                                    {/* Новая кнопка удаления */}
                                    <button
                                        onClick={() =>
                                            handleDelete(shop.id, shop.name)
                                        }
                                        style={{
                                            marginLeft: "0.5rem",
                                            backgroundColor: "var(--accent)",
                                            color: "white",
                                            border: "none",
                                        }}
                                    >
                                        Удалить
                                    </button>
                                </div>
                            </div>

                            {showQrShopId === shop.id && qrImage && (
                                <div style={{ marginTop: "0.5rem" }}>
                                    <img
                                        src={qrImage}
                                        alt="QR-код магазина"
                                        style={{ width: 150, height: 150 }}
                                    />
                                </div>
                            )}

                            {editingShop?.id === shop.id && (
                                <form
                                    onSubmit={handleUpdate}
                                    style={{ marginTop: "0.5rem" }}
                                >
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                name: e.target.value,
                                            })
                                        }
                                        placeholder="Название"
                                        required
                                    />
                                    <input
                                        type="text"
                                        value={form.address}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                address: e.target.value,
                                            })
                                        }
                                        placeholder="Адрес"
                                        required
                                    />
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                phone: e.target.value,
                                            })
                                        }
                                        placeholder="Телефон"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Покупок до бонуса"
                                        value={form.bonusThreshold}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                bonusThreshold:
                                                    parseInt(e.target.value) ||
                                                    3,
                                            })
                                        }
                                        min={1}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Что даётся (например, Бесплатный кофе)"
                                        value={form.bonusRewardText || ""}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                bonusRewardText: e.target.value,
                                            })
                                        }
                                    />
                                    <input
                                        type="number"
                                        placeholder="Стоимость бонуса (руб)"
                                        value={form.bonusRewardValue || 100}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                bonusRewardValue:
                                                    parseInt(e.target.value) ||
                                                    100,
                                            })
                                        }
                                        min={0}
                                    />
                                    <button type="submit">Сохранить</button>
                                    <button
                                        type="button"
                                        onClick={() => setEditingShop(null)}
                                    >
                                        Отмена
                                    </button>
                                </form>
                            )}

                            {/* Блок управления продавцами */}
                            <div
                                style={{
                                    marginTop: "1rem",
                                    borderTop: "1px solid #eee",
                                    paddingTop: "0.5rem",
                                }}
                            >
                                <h4>Продавцы в этом магазине:</h4>
                                {sellersByShop[shop.id]?.length > 0 ? (
                                    <ul>
                                        {sellersByShop[shop.id].map((s) => (
                                            <li key={s.id}>
                                                {s.name || s.username} (
                                                {s.username})
                                                <button
                                                    onClick={() =>
                                                        detachSeller(
                                                            shop.id,
                                                            s.id,
                                                        )
                                                    }
                                                    style={{
                                                        marginLeft: "0.5rem",
                                                    }}
                                                >
                                                    Отвязать
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <em>Нет привязанных продавцов</em>
                                )}

                                <div
                                    style={{
                                        marginTop: "0.5rem",
                                        display: "flex",
                                        gap: "0.5rem",
                                        alignItems: "center",
                                    }}
                                >
                                    <select
                                        value={selectedSellerId[shop.id] || ""}
                                        onChange={(e) =>
                                            setSelectedSellerId((prev) => ({
                                                ...prev,
                                                [shop.id]: e.target.value,
                                            }))
                                        }
                                    >
                                        <option value="">
                                            -- Выберите продавца --
                                        </option>
                                        {allSellers.map((seller) => (
                                            <option
                                                key={seller.id}
                                                value={seller.id}
                                            >
                                                {seller.username}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={() => attachSeller(shop.id)}
                                    >
                                        Привязать продавца
                                    </button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <hr />
            <h2>Создать новый магазин</h2>
            <form onSubmit={handleCreate}>
                <input
                    type="text"
                    placeholder="Название"
                    value={newShopForm.name}
                    onChange={(e) =>
                        setNewShopForm({ ...newShopForm, name: e.target.value })
                    }
                    required
                />
                <input
                    type="text"
                    placeholder="Адрес"
                    value={newShopForm.address}
                    onChange={(e) =>
                        setNewShopForm({
                            ...newShopForm,
                            address: e.target.value,
                        })
                    }
                    required
                />
                <input
                    type="tel"
                    placeholder="Телефон"
                    value={newShopForm.phone}
                    onChange={(e) =>
                        setNewShopForm({
                            ...newShopForm,
                            phone: e.target.value,
                        })
                    }
                />
                <input
                    type="number"
                    placeholder="Покупок до бонуса"
                    value={newShopForm.bonusThreshold}
                    onChange={(e) =>
                        setNewShopForm({
                            ...newShopForm,
                            bonusThreshold: parseInt(e.target.value) || 3,
                        })
                    }
                    min={1}
                />
                <input
                    type="text"
                    placeholder="Что даётся (например, Бесплатный кофе)"
                    value={newShopForm.bonusRewardText}
                    onChange={(e) =>
                        setNewShopForm({
                            ...newShopForm,
                            bonusRewardText: e.target.value,
                        })
                    }
                />
                <input
                    type="number"
                    placeholder="Стоимость бонуса (руб)"
                    value={newShopForm.bonusRewardValue}
                    onChange={(e) =>
                        setNewShopForm({
                            ...newShopForm,
                            bonusRewardValue: parseInt(e.target.value) || 100,
                        })
                    }
                    min={0}
                />
                <button type="submit" disabled={loading}>
                    {loading ? "Создание..." : "Создать"}
                </button>
            </form>
        </div>
    )
}
