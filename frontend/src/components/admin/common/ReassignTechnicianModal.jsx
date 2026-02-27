import { useState, useEffect } from 'react';
import { X, UserCheck } from 'lucide-react';
import { adminAPI } from '../../../services/api';

const ReassignTechnicianModal = ({ job, isOpen, onClose, onSuccess }) => {
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchTechnicians();
    }
  }, [isOpen]);

  const fetchTechnicians = async () => {
    try {
      const response = await adminAPI.getAllTechnicians();
      if (response.data.success) {
        // Filter active technicians
        const activeTechs = response.data.data.filter(tech => tech.is_active);
        setTechnicians(activeTechs);
      }
    } catch (err) {
      console.error('Error fetching technicians:', err);
    }
  };

  const handleReassign = async () => {
    if (!selectedTechnician) {
      setError('Please select a technician');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Update booking with new technician
      const response = await adminAPI.updateBooking(job.id, {
        technician_id: parseInt(selectedTechnician)
      });

      if (response.data.success) {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reassign technician');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="glass-card w-full max-w-md p-6 relative">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Reassign Technician</h2>
            <p className="text-white/70 text-sm">
              Job #{job?.id} - {job?.service?.name}
            </p>
            {job?.technician && (
              <p className="text-white/50 text-xs mt-1">
                Current: {job.technician.name}
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* Technician Selection */}
          <div className="mb-6">
            <label className="block text-white text-sm font-medium mb-3">
              Select New Technician
            </label>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {technicians.length === 0 ? (
                <p className="text-white/50 text-sm text-center py-4">
                  No available technicians
                </p>
              ) : (
                technicians.map((tech) => (
                  <label
                    key={tech.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedTechnician === tech.id.toString()
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <input
                      type="radio"
                      name="technician"
                      value={tech.id}
                      checked={selectedTechnician === tech.id.toString()}
                      onChange={(e) => setSelectedTechnician(e.target.value)}
                      className="w-4 h-4 text-orange-500"
                    />
                    
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {tech.name.charAt(0)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium">{tech.name}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {tech.services?.map((service) => (
                          <span 
                            key={service.id}
                            className="text-xs text-orange-400"
                          >
                            {service.name}
                          </span>
                        )) || <span className="text-white/50 text-xs">No services</span>}
                      </div>
                      <div className="flex gap-3 mt-1 text-xs text-white/50">
                        <span>{tech.total_jobs || 0} jobs</span>
                        <span>★ {tech.rating || '0.0'}</span>
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleReassign}
              disabled={loading || !selectedTechnician}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                'Reassigning...'
              ) : (
                <>
                  <UserCheck size={18} />
                  Reassign
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ReassignTechnicianModal;