import Button  from "../Button";
import QRCode  from "../QRCode";
import { useAuth } from "../../context/AuthContext";

export default function QRModal({ onClose }) {
  const { user } = useAuth();
  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-md z-[100] flex items-center justify-center p-5" onClick={onClose}>
      <div className="bg-modal-dark border border-white/[0.13] rounded-2xl p-7 w-full max-w-xs shadow-2xl animate-slide-up" onClick={e=>e.stopPropagation()}>
        <h2 className="text-lg font-extrabold text-white text-center mb-1">Company QR Code</h2>
        <p className="text-white/50 text-xs text-center mb-4">{user?.name}</p>
        <div className="bg-white rounded-xl p-5 flex items-center justify-center mb-4">
          <QRCode size={160} color="#1e1540"/>
        </div>
        <Button full variant="orange" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}
