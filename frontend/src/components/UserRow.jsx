import { useNavigate } from "react-router-dom";
export default function UserRow({ user, currentUser, onDelete, onToggleAdmin }) {
    const navigate = useNavigate();
    const isCurrentUser = currentUser?.id === user.id;

    return (
        <tr>
            <td>{user.id}</td>
            <td>{user.username}</td>
            <td>{user.full_name || "—"}</td>
            <td>{user.email || "—"}</td>
            <td>
                <input
                    type="checkbox"
                    checked={user.is_staff}
                    onChange={() => onToggleAdmin(user.id)}
                    disabled={isCurrentUser}
                />
            </td>
            <td>{user.files_count || 0} шт, {Math.floor((user.total_size || 0) / 1024)} KB</td>
            <td className="text-end">
                {!isCurrentUser && (
                    <div className="btn-group btn-group-sm">
                        <button
                            className="btn btn-info"
                            onClick={() => navigate(`/dashboard?owner=${user.id}`)}
                        >
                            Хранилище
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={() => onDelete(user.id)}
                        >
                            Удалить
                        </button>
                    </div>
                )}
                {isCurrentUser && (
                    <span className="text-muted">Вы Администратор</span>
                )}
            </td>
        </tr>
    );
}