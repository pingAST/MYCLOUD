import { useEffect, useState } from "react";
export default function Toast({ text = "", show = false, onClose = () => {} }) {
    const [visible, setVisible] = useState(show);
    useEffect(() => setVisible(show), [show]);
    if (!visible) return null;
    return (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 1080 }}>
            <div className="toast show bg-dark text-light border-0">
                <div className="toast-body d-flex align-items-center">
                    <span className="me-3">{text}</span>
                    <button className="btn btn-sm btn-outline-light ms-auto" onClick={() => { setVisible(false); onClose(); }}>OK</button>
                </div>
            </div>
        </div>
    );
}