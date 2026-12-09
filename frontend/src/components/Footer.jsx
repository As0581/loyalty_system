import { Link } from "react-router-dom"

export default function Footer() {
    return (
        <footer className="footer">
            <div className="footer-links">
                <Link to="/privacy">Политика конфиденциальности</Link>
                <Link to="/terms">Пользовательское соглашение</Link>
            </div>
            <p>
                © {new Date().getFullYear()} Сервис «Бонус». Все права защищены.
            </p>
            <p>ИП Загиров Аслан Русланович</p>
        </footer>
    )
}
