import { useState, useEffect } from "react";
import { formatFileSize, formatDate } from "../utils/fileUtils";

export default function FileRow({ file, actions, currentUser }) {
    const [editMode, setEditMode] = useState(false);
    const [editedName, setEditedName] = useState(file.display_name);
    const [editedComment, setEditedComment] = useState(file.comment || "");

    useEffect(() => {
        setEditedName(file.display_name);
        setEditedComment(file.comment || "");
    }, [file]);

    if (editMode) {
        return (
            <tr>
                <td>
                    <input
                        className="form-control"
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                    />
                </td>
                <td>{formatFileSize(file.size)}</td>
                <td>{formatDate(file.uploaded_at)}</td>
                <td>{formatDate(file.last_download_at)}</td>
                <td>
                    <input
                        className="form-control"
                        value={editedComment}
                        onChange={(e) => setEditedComment(e.target.value)}
                    />
                </td>
                <td>
                    <div className="btn-group btn-group-sm">
                        <button
                            className="btn btn-success"
                            onClick={() => {
                                actions.updateFile(file.id, editedName, editedComment);
                                setEditMode(false);
                            }}
                        >
                            Сохранить
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setEditMode(false)}
                        >
                            Отмена
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    return (
        <tr>
            <td>
                <span className="fw-semibold">{file.display_name}</span>
            </td>
            <td>{formatFileSize(file.size)}</td>
            <td>{formatDate(file.uploaded_at)}</td>
            <td>{formatDate(file.last_download_at)}</td>
            <td>{file.comment || "—"}</td>
            <td>
                <div className="btn-group btn-group-sm" role="group">
                    <button
                        className="btn btn-primary"
                        onClick={() => actions.downloadFile(file.id, file.display_name)}
                    >
                        Скачать
                    </button>
                    <button
                        className="btn btn-info"
                        onClick={() => setEditMode(true)}
                    >
                        Редактировать
                    </button>
                    {file.public_url ? (
                        <>
                            <button
                                className="btn btn-outline-info"
                                onClick={() => actions.copyLink(file.public_url)}
                            >
                                Копировать ссылку
                            </button>
                            <button
                                className="btn btn-warning"
                                onClick={() => actions.revoke(file.id)}
                            >
                                Отозвать
                            </button>
                        </>
                    ) : (
                        <button
                            className="btn btn-success"
                            onClick={() => actions.publish(file.id)}
                        >
                            Опубликовать
                        </button>
                    )}
                    <button
                        className="btn btn-danger"
                        onClick={() => actions.remove(file.id)}
                    >
                        Удалить
                    </button>
                </div>
            </td>
        </tr>
    );
}