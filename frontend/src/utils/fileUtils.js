/** Форматирует размер файла в человекочитаемый вид (B, KB, MB, GB)**/
export function formatFileSize(bytes) {
    if (bytes == null) return "—";
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    let i = Math.floor(Math.log(bytes) / Math.log(k));
    i = Math.min(i, sizes.length - 1);
    return (bytes / Math.pow(k, i)).toFixed(1) + " " + sizes[i];
}

/** Преобразует дату в локализованную строку **/
export function formatDate(dateString) {
    if (!dateString) return "—";
    try {
        return new Date(dateString).toLocaleString();
    } catch (e) {
        console.error("Ошибка форматирования даты:", e);
        return "—";
    }
}