import Button from "../Button";
import { useAuth } from "../../context/AuthContext";

export default function LogoutModal({ onClose }) {
  const { logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-md z-[100] flex items-center justify-center p-5" onClick={onClose}>
      <div className="bg-modal-dark border border-white/[0.13] rounded-2xl p-7 w-full max-w-sm shadow-2xl animate-slide-up text-center" onClick={e=>e.stopPropagation()}>
        <h2 className="text-lg font-extrabold text-white mb-2">Log Out?</h2>
        <p className="text-[14px] text-white/60 mb-6">
          Are you sure you want to log out of your account?
        </p>
        <div className="flex gap-3">
          <Button full variant="ghost" onClick={onClose}>Cancel</Button>
          <Button full variant="danger" onClick={handleLogout}>Log Out</Button>
        </div>
      </div>
    </div>
  );
}
