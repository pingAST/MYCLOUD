import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axios";

const USER_STORAGE_KEY = "mycloud_user";

const saveUserToLocalStorage = (user) => {
    try {
        if (user) {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        } else {
            localStorage.removeItem(USER_STORAGE_KEY);
        }
    } catch (e) {
        console.error("Failed to save user to localStorage:", e);
    }
};

const loadUserFromLocalStorage = () => {
    try {
        const userStr = localStorage.getItem(USER_STORAGE_KEY);
        return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
        console.error("Failed to load user from localStorage:", e);
        return null;
    }
};


const initialState = {
    user: loadUserFromLocalStorage(),
    loading: false,
    error: null
};

export const login = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
    try {
        const res = await api.post("auth/login/", data);
        return res.data; // {id, username, is_admin}
    } catch (e) {
        return rejectWithValue(e.response?.data || { detail: "Ошибка входа" });
    }
});

export const logout = createAsyncThunk("auth/logout", async () => {
    await api.post("auth/logout/");
});

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        clearAuthState(state) {
            state.user = null;
            state.loading = false;
            state.error = null;
            saveUserToLocalStorage(null);
        }
    },
    extraReducers: (b) => {
        b.addCase(login.pending, (s) => {
            s.loading = true;
            s.error = null;
        })
            .addCase(login.fulfilled, (s, a) => {
                s.loading = false;
                s.user = a.payload;
                saveUserToLocalStorage(a.payload); // Сохраняем в localStorage
            })
            .addCase(login.rejected, (s, a) => {
                s.loading = false;
                s.error = a.payload;
                s.user = null;
                saveUserToLocalStorage(null); // Удаляем из localStorage при ошибке
            })
            .addCase(logout.fulfilled, (s) => {
                s.user = null;
                saveUserToLocalStorage(null); // Удаляем из localStorage при выходе
            })
            .addCase(logout.rejected, (s) => {
                // Даже если запрос logout завершился ошибкой,
                s.user = null;
                saveUserToLocalStorage(null); // Удаляем из localStorage
            });
    }
});

export const { clearAuthState } = authSlice.actions;
export default authSlice.reducer;