import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function Home() {
    const user = useSelector((s) => s.auth.user);

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-8 text-center">
                <h1 className="display-4 mb-4">Добро пожаловать в MY cloud</h1>
                <p className="lead">
                    Простое и удобное хранилище для ваших файлов.<br/>
                    Загружайте, храните и делитесь файлами без лишних сложностей.
                </p>
                <div className="mt-5">
                    <h2>Возможности приложения</h2>
                    <div className="row mt-4">
                        <div className="col-md-4 mb-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h5 className="card-title">Загружайте файлы</h5>
                                    <p className="card-text">Храните любые файлы в одном месте</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h5 className="card-title">Доступ откуда угодно</h5>
                                    <p className="card-text">Ваши файлы всегда под рукой</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-4 mb-4">
                            <div className="card h-100">
                                <div className="card-body">
                                    <h5 className="card-title">Делитесь легко</h5>
                                    <p className="card-text">Отправляйте файлы друзьям и коллегам</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="mt-5">
                    <a href="/register" className="btn btn-success btn-lg me-3">Начать</a>
                    <a href="/login" className="btn btn-outline-secondary btn-lg me-3">Войти</a>
                </div>
            </div>
        </div>
    );
}
