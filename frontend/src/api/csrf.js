import Cookies from "js-cookie";
export const getCSRFToken = () => Cookies.get("csrftoken");

export const ensureCSRFCookie = async (api) => {
    if (!getCSRFToken()) {
        try { await api.get("schema/"); } catch (_) { /* игнор */ }
    }
};
