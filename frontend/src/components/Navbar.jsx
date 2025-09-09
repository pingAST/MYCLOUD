import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import Logo from '../assets/MyCloud.svg';

export default function Navbar() {
    const { user } = useSelector((s) => s.auth);
    const dispatch = useDispatch();
    const nav = useNavigate();

    return (
        <nav className="navbar navbar-expand-lg navbar-dark" style={{background:"#0f1420", borderBottom:"1px solid #23283b"}}>
            <div className="container">
                <Link className="navbar-brand d-flex align-items-center" to="/">
                    <img src={Logo} alt="Logo" width="32" height="32" className="me-2" />
                    <span>MY cloud</span>
                </Link>
                <div className="d-flex gap-2">
                    {user ? (
                        <>
                            <Link className="btn btn-outline-light" to="/dashboard">Мои файлы</Link>
                            {user.is_admin && <Link className="btn btn-warning" to="/admin">Админка</Link>}
                            <button className="btn btn-danger" onClick={async () => { await dispatch(logout()); nav("/"); }}>Выйти</button>
                        </>
                    ) : (
                        <>
                            <Link className="btn btn-outline-light" to="/login">Вход</Link>
                            <Link className="btn btn-success" to="/register">Регистрация</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}