
export default function Header() {
    return (
        <header className="header">
            <div className="container header-content">
                <a className="logo" href="#">
                    BARBER HOUSE
                </a>

                <nav className="navigation">
                    <a href="#">Главная</a>
                    <a href="#">Услуги</a>
                    <a href="#">Мастера</a>

                    <a href="#" className="button button-primary">
                        Записаться
                    </a>
                </nav>
            </div>
        </header>
    );
}
