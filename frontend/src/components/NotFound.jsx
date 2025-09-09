export default function NotFound() {
    return (
        <div className="text-center py-5">
            <h1 className="display-1">404</h1>
            <h2>Страница не найдена</h2>
            <p className="lead">Извините, запрашиваемая вами страница не существует.</p>
            <a href="/" className="btn btn-primary">Вернуться на главную</a>
        </div>
    );
}