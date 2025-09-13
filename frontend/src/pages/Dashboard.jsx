import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Toast from "../components/Toast";
import Spinner from "../components/Spinner";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import FileRow from "../components/FileRow";

export default function Dashboard() {
    const me = useSelector(s => s.auth.user);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [upload, setUpload] = useState(null);
    const [comment, setComment] = useState("");
    const [toast, setToast] = useState(null);
    const [searchParams] = useSearchParams();
    const owner = searchParams.get("owner") || "";
    const [ownerInfo, setOwnerInfo] = useState(null);
    const [showOnlyMyFiles, setShowOnlyMyFiles] = useState(true);

    const fallbackCopy = (text) => {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";  // Скрыть от глаз
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            const successful = document.execCommand("copy");
            if (successful) {
                setToast("Ссылка скопирована");
            } else {
                setToast("Не удалось скопировать ссылку");
            }
        } catch (err) {
            setToast("Ошибка копирования: " + err.message);
        }
        document.body.removeChild(textArea);
    };

    const loadFiles = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = "files/";
            if (owner) {
                url += `?owner=${owner}`;
            } else if (me?.is_admin && showOnlyMyFiles) {
                url += `?owner=${me.id}`;
            }
            const res = await api.get(url);
            if (res.data && Array.isArray(res.data.results)) {
                setFiles(res.data.results);
            } else if (Array.isArray(res.data)) {
                setFiles(res.data);
            } else {
                console.error("API did not return an array for files:", res.data);
                setFiles([]);
                setError("Получены некорректные данные от сервера");
            }
        } catch (err) {
            console.error("Error loading files:", err);
            setFiles([]);
            if (err.response?.status === 404) {
                setError("Файлы не найдены");
            } else {
                setError(err.response?.data?.detail || "Ошибка загрузки файлов");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadFiles();
        if (owner) {
            setShowOnlyMyFiles(false);
        }
    }, [owner, showOnlyMyFiles, me?.id]);

    useEffect(() => {
        if (owner) {
            api.get(`users/${owner}/`)
                .then(res => setOwnerInfo(res.data))
                .catch(() => setOwnerInfo(null));
        } else {
            setOwnerInfo(null);
        }
    }, [owner]);


    const submitUpload = async (e) => {
        e.preventDefault();
        if (!upload) return;
        const fd = new FormData();
        fd.append("file", upload);
        if (comment) fd.append("comment", comment);

        if (owner && ownerInfo && me?.id !== ownerInfo.id) {
            fd.append("owner", ownerInfo.id);
        }

        try {
            await api.post("files/", fd, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setUpload(null);
            setComment("");
            await loadFiles();
            setToast("Файл загружен");
        } catch (err) {
            setToast("Ошибка загрузки файла: " +
                (err.response?.data?.detail || "Неизвестная ошибка"));
        }
    };

    const fileActions = {
        async updateFile(id, display_name, comment) {
            try {
                await api.patch(`files/${id}/`, { display_name, comment });
                await loadFiles();
                setToast("Файл обновлен");
            } catch (err) {
                setToast("Ошибка обновления: " + (err.response?.data?.detail || "Неизвестная ошибка"));
            }
        },
        async remove(id) {
            try {
                await api.delete(`files/${id}/`);
                await loadFiles();
                setToast("Удалено");
            } catch (err) {
                setToast("Ошибка удаления: " + (err.response?.data?.detail || "Неизвестная ошибка"));
            }
        },
        async publish(id) {
            try {
                const r = await api.post(`files/${id}/publish/`);
                await loadFiles();

                const url = r.data.public_url;
                if (navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(url)
                        .then(() => setToast("Публичная ссылка скопирована"))
                        .catch(() => fallbackCopy(url));
                } else {
                    fallbackCopy(url);
                }
            } catch (err) {
                setToast("Ошибка публикации: " + (err.response?.data?.detail || "Неизвестная ошибка"));
            }
        },
        async revoke(id) {
            try {
                await api.post(`files/${id}/revoke/`);
                await loadFiles();
                setToast("Ссылка отозвана");
            } catch (err) {
                setToast("Ошибка отзыва ссылки: " + (err.response?.data?.detail || "Неизвестная ошибка"));
            }
        },
        async downloadFile(id, filename) {
            try {
                const response = await api.get(`files/${id}/download/`, {
                    responseType: 'blob'
                });
                await api.patch(`files/${id}/`, { last_download_at: new Date().toISOString() });
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(url);
                setTimeout(() => loadFiles(), 500);
            } catch (err) {
                if (err.response?.status === 404) {
                    setToast("Файл не найден (404)");
                    loadFiles();
                } else {
                    setToast("Ошибка скачивания: " + (err.response?.data?.detail || "Неизвестная ошибка"));
                }
            }
        },
        copyLink(url) {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(url)
                    .then(() => setToast("Ссылка скопирована"))
                    .catch(() => {
                        fallbackCopy(url);
                    });
            } else {
                fallbackCopy(url);
            }
        }
    };

    const showMyFilesButton = useMemo(() => {
        if (me?.is_admin && !owner && !showOnlyMyFiles) {
            return (
                <button
                    className="btn btn-outline-primary ms-3"
                    onClick={() => setShowOnlyMyFiles(true)}
                >
                    Показать свои файлы
                </button>
            );
        } else if (me?.is_admin && !owner && showOnlyMyFiles) {
            return (
                <button
                    className="btn btn-outline-primary ms-3"
                    onClick={() => setShowOnlyMyFiles(false)}
                >
                    Показать все файлы пользователей
                </button>
            );
        }
        return null;
    }, [me, owner, showOnlyMyFiles]);

    return (
        <div className="row g-3">
            <div className="col-12">
                {ownerInfo && (
                    <div className="alert alert-info">
                        Просмотр и загрузка файлов в хранилище пользователя: <strong>{ownerInfo.username}</strong>
                    </div>
                )}
                <div className="card p-3 mb-3">
                    <h4 className="mb-3">Загрузка файла</h4>
                    <form onSubmit={submitUpload} className="d-flex gap-2 flex-wrap">
                        <input type="file" className="form-control" onChange={(e) => setUpload(e.target.files?.[0] || null)} />
                        <input className="form-control" placeholder="Комментарий (необязательно)" value={comment} onChange={(e) => setComment(e.target.value)} />
                        <button className="btn btn-success">Загрузить</button>
                    </form>
                </div>
                <div className="card p-3">
                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                        <h4 className="mb-0">
                            {ownerInfo
                                ? `Файлы пользователя: ${ownerInfo.username}`
                                : me?.is_admin && showOnlyMyFiles
                                    ? "Мои файлы"
                                    : "Все файлы пользователей"}
                        </h4>
                        {showMyFilesButton}
                    </div>
                    {loading ? <Spinner /> : (
                        error ? (
                            <div className="alert alert-danger">{error}</div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead>
                                    <tr>
                                        <th>Имя</th>
                                        <th>Размер</th>
                                        <th>Загружен</th>
                                        <th>Последнее скачивание</th>
                                        <th>Комментарий</th>
                                        <th style={{ width: 300 }}>Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {Array.isArray(files) && files.length > 0 ? (
                                        files.map(f => (
                                            <FileRow
                                                key={f.id}
                                                file={f}
                                                actions={fileActions}
                                                currentUser={me}
                                            />
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center text-secondary">
                                                {Array.isArray(files) ? "Нет файлов" : "Некорректные данные"}
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )
                    )}
                </div>
            </div>
            <Toast text={toast || ""} show={!!toast} onClose={() => setToast(null)} />
        </div>
    );
}