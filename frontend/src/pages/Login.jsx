import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../store/authSlice";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";

export default function Login() {
    const [form, setForm] = useState({ username: "", password: "" });
    const { user, loading, error } = useSelector((s) => s.auth);
    const dispatch = useDispatch();
    const nav = useNavigate();

    useEffect(() => { if (user) nav("/dashboard"); }, [user]);

    const submit = async (e) => {
        e.preventDefault();
        await dispatch(login(form));
    };

    return (
        <div className="col-md-6 mx-auto">
            <div className="card p-4">
                <h2 className="mb-3">Вход</h2>
                {error && <div className="alert alert-danger">{JSON.stringify(error)}</div>}
                <form onSubmit={submit}>
                    <input className="form-control mb-2" placeholder="Логин" value={form.username} onChange={(e)=>setForm({...form, username:e.target.value})} />
                    <input type="password" className="form-control mb-3" placeholder="Пароль" value={form.password} onChange={(e)=>setForm({...form, password:e.target.value})} />
                    <button className="btn btn-primary w-100" disabled={loading}>Войти</button>
                </form>
                {loading && <Spinner />}
            </div>
        </div>
    );
}