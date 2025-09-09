import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import NotFound from "./components/NotFound.jsx";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminPanel from "./pages/AdminPanel";
import { RequireAuth, RequireAdmin } from "./components/Protected";

export default function App() {
    return (
        <>
            <Navbar />
            <div className="container py-4">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
                    <Route path="/admin" element={<RequireAdmin><AdminPanel /></RequireAdmin>} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </div>
        </>
    );
}