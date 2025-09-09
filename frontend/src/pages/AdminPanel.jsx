import { useEffect, useState } from "react";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import { useSelector } from "react-redux";
import UserRow from "../components/UserRow";
import CreateUserModal from "../components/CreateUserModal";
export default function AdminPanel() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const me = useSelector(s => s.auth.user);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const loadUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get("users/");
            if (res.data && Array.isArray(res.data.results)) {
                setUsers(res.data.results);
            } else if (Array.isArray(res.data)) {
                setUsers(res.data);
            } else {
                console.error("API did not return an array for users:", res.data);
                setUsers([]);
                setError("Получены некорректные данные от сервера");
            }
        } catch (err) {
            console.error("Error loading users:", err);
            setUsers([]);
            if (err.response?.status === 403 || err.response?.status === 401) {
                setError("Доступ запрещен. Проверьте права пользователя или авторизуйтесь снова.");
            } else {
                setError(err.response?.data?.detail || "Ошибка загрузки пользователей");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const deleteUser = async (id) => {
        if (me?.id === id) {
            console.warn("Невозможно удалить самого себя через UI.");
            return;
        }
        try {
            await api.delete(`users/${id}/`);
            loadUsers();
        } catch (err) {
            console.error("Error deleting user:", err);
            alert("Ошибка удаления пользователя: " + (err.response?.data?.detail || "Неизвестная ошибка"));
        }
    };

    const toggleAdminStatus = async (id) => {
        if (me?.id === id) {
            console.warn("Невозможно изменить свои собственные админские права через UI.");
            loadUsers();
            return;
        }
        try {
            await api.post(`users/${id}/toggle_admin/`);
            loadUsers();
        } catch (err) {
            console.error("Error toggling admin status:", err);
            alert("Ошибка изменения статуса администратора: " + (err.response?.data?.detail || "Неизвестная ошибка"));
            loadUsers();
        }
    };

    return (
        <div className="card p-3">

            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Пользователи</h3>
                <button className="btn btn-success" onClick={() => setShowCreateModal(true)}>
                    Создать пользователя
                </button>
            </div>

            {loading ? (
                <Spinner />
            ) : error ? (
                <div className="alert alert-danger">{error}</div>
            ) : (
                <div className="table-responsive">
                    <table className="table align-middle">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Логин</th>
                            <th>Имя</th>
                            <th>Email</th>
                            <th>Админ</th>
                            <th>Файлы</th>
                            <th>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {Array.isArray(users) && users.length > 0 ? (
                            users.map((user) => (
                                <UserRow
                                    key={user.id}
                                    user={user}
                                    currentUser={me}
                                    onDelete={deleteUser}
                                    onToggleAdmin={toggleAdminStatus}
                                />
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="text-center text-secondary">
                                    {Array.isArray(users) ? "Пользователи не найдены" : "Некорректные данные"}
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}

            <CreateUserModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onUserCreated={loadUsers}
            />

        </div>
    );
}