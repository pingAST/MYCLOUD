import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { validateUserForm, submitRegistrationForm } from "../utils/userValidationAndSubmit";

export default function Register() {
    const [form, setForm] = useState({ username: "", full_name: "", email: "", password: "" });
    const [errs, setErrs] = useState({});
    const [server, setServer] = useState(null);
    const nav = useNavigate();

    const validate = () => {
        const errors = validateUserForm(form);
        setErrs(errors);
        return Object.keys(errors).length === 0;
    };

    const submit = async (e) => {
        e.preventDefault();
        setServer(null);
        if (!validate()) return;
        try {

            await submitRegistrationForm(form);
            nav("/login");
        } catch (err) {
            console.error("Ошибка регистрации (Register.jsx):", err);
            setServer(err.response?.data || { detail: "Ошибка регистрации" });
        }
    };

    const handleChange = (key) => (ev) => setForm({ ...form, [key]: ev.target.value });

    return (
        <div className="col-md-6 mx-auto">
            <div className="card p-4">
                <h2 className="mb-3">Регистрация</h2>
                {server && <div className="alert alert-danger">{JSON.stringify(server)}</div>}
                <form onSubmit={submit}>
                    <input
                        className={`form-control mb-2 ${errs.username ? "is-invalid" : ""}`}
                        placeholder="Логин *"
                        value={form.username}
                        onChange={handleChange("username")}
                        required
                    />
                    {errs.username && <div className="invalid-feedback">{errs.username}</div>}
                    <input
                        className="form-control mb-2"
                        placeholder="Полное имя"
                        value={form.full_name}
                        onChange={handleChange("full_name")}
                    />
                    <input
                        type="email"
                        className={`form-control mb-2 ${errs.email ? "is-invalid" : ""}`}
                        placeholder="Email *"
                        value={form.email}
                        onChange={handleChange("email")}
                        required
                    />
                    {errs.email && <div className="invalid-feedback">{errs.email}</div>}
                    <input
                        type="password"
                        className={`form-control mb-3 ${errs.password ? "is-invalid" : ""}`}
                        placeholder="Пароль *"
                        value={form.password}
                        onChange={handleChange("password")}
                        required
                    />
                    {errs.password && <div className="invalid-feedback">{errs.password}</div>}
                    <button className="btn btn-success w-100">Зарегистрироваться</button>
                </form>
            </div>
        </div>
    );
}