import Button  from "../Button";
import MapBox  from "../MapBox";
import { IcPhone, IcPin } from "../Icons";

export default function AcceptedModal({ job, onNavigate, onClose }) {
  const customer = job.customer;
  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-md z-[100] flex items-center justify-center p-5" onClick={onClose}>
      <div className="bg-modal-dark border border-white/[0.13] rounded-2xl p-7 w-full max-w-md shadow-2xl animate-slide-up" onClick={e=>e.stopPropagation()}>
        <h2 className="text-lg font-extrabold text-white text-center mb-5">🎉 Job Accepted!</h2>
        <p className="text-[15px] text-white/80 mb-3">
          Customer: <strong className="text-white">{customer?.name || job.customer}</strong>
        </p>
        <p className="flex items-center gap-2 text-white/65 text-[13px] mb-2">
          <IcPhone size={14}/> {customer?.phone || "—"}
        </p>
        <p className="flex items-center gap-2 text-white/65 text-[13px] mb-1">
          <IcPin size={14}/> {job.location?.address}
        </p>
        <MapBox label="Tap to open Google Maps" onClick={()=>onNavigate(job.location?.address)}/>
        <Button full variant="orange" className="mb-2" onClick={()=>onNavigate(job.location?.address)}>
          🧭 Start Navigation
        </Button>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-white/[0.12] text-white/70 font-semibold text-sm cursor-pointer border-none font-jakarta hover:bg-white/20 transition-colors">
          Close
        </button>
      </div>
    </div>
  );
}
