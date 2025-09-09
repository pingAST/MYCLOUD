import axios from "axios";
import { getCSRFToken, ensureCSRFCookie } from "./csrf";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/",
    withCredentials: true,
});

api.interceptors.request.use(async (config) => {
    const method = (config.method || "get").toLowerCase();
    const unsafe = ["post", "put", "patch", "delete"].includes(method);
    if (unsafe) {
        await ensureCSRFCookie(api);
        const csrftoken = getCSRFToken();
        if (csrftoken) {
            config.headers["X-CSRFToken"] = csrftoken;
        } else {
            console.warn("CSRF token is missing!");
        }
    }
    return config;
});


export default api;