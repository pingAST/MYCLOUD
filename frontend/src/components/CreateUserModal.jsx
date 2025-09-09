import { useState } from "react";
import { validateUserForm, submitRegistrationForm } from "../utils/userValidationAndSubmit";

export default function CreateUserModal({ show, onClose, onUserCreated }) {
    const [form, setForm] = useState({ username: "", full_name: "", email: "", password: "" });
    const [errs, setErrs] = useState({});
    const [serverError, setServerError] = useState(null);
    const [loading, setLoading] = useState(false);

    if (!show) return null;

    const validate = () => {
        const errors = validateUserForm(form);
        setErrs(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError(null);
        if (!validate()) return;
        setLoading(true);
        try {

            await submitRegistrationForm(form);
            setForm({ username: "", full_name: "", email: "", password: "" });
            setErrs({});
            onUserCreated();
            onClose();
        } catch (err) {
            console.error("Ошибка создания пользователя (CreateUserModal.jsx):", err);
            setServerError(err.response?.data || { detail: "Ошибка создания пользователя" });
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (key) => (ev) => setForm({ ...form, [key]: ev.target.value });

    return (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Создать нового пользователя</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            {serverError && <div className="alert alert-danger">{JSON.stringify(serverError)}</div>}
                            <div className="mb-3">
                                <input
                                    className={`form-control ${errs.username ? "is-invalid" : ""}`}
                                    placeholder="Логин *"
                                    value={form.username}
                                    onChange={handleChange("username")}
                                    required
                                />
                                {errs.username && <div className="invalid-feedback">{errs.username}</div>}
                            </div>
                            <div className="mb-3">
                                <input
                                    className="form-control"
                                    placeholder="Полное имя"
                                    value={form.full_name}
                                    onChange={handleChange("full_name")}
                                />
                            </div>
                            <div className="mb-3">
                                <input
                                    type="email"
                                    className={`form-control ${errs.email ? "is-invalid" : ""}`}
                                    placeholder="Email *"
                                    value={form.email}
                                    onChange={handleChange("email")}
                                    required
                                />
                                {errs.email && <div className="invalid-feedback">{errs.email}</div>}
                            </div>
                            <div className="mb-3">
                                <input
                                    type="password"
                                    className={`form-control ${errs.password ? "is-invalid" : ""}`}
                                    placeholder="Пароль *"
                                    value={form.password}
                                    onChange={handleChange("password")}
                                    required
                                />
                                {errs.password && <div className="invalid-feedback">{errs.password}</div>}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                                Отмена
                            </button>
                            <button type="submit" className="btn btn-success" disabled={loading}>
                                {loading ? "Создание..." : "Создать"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}