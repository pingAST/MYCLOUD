import api from "../api/axios";

export const USERNAME_RE = /^[A-Za-z][A-Za-z0-9]{3,19}$/;
export const PASSWORD_RE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;

export const validateUserForm = (form) => {
    const errors = {};
    if (!USERNAME_RE.test(form.username)) errors.username = "Логин: латиница+цифры, с буквы, 4–20";
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = "Невалидный email";
    if (!PASSWORD_RE.test(form.password)) errors.password = "Пароль ≥6, 1 заглавная, 1 цифра, 1 спецсимвол";
    return errors;
};


export const submitRegistrationForm = async (formData) => {
    const response = await api.post("auth/register/", formData);
    return response.data;
};