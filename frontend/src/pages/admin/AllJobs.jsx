import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { MessageCircle, MapPin, Phone, UserCheck, UserPlus } from 'lucide-react';
import ReassignTechnicianModal from '../../components/admin/common/ReassignTechnicianModal';

const AllJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showReassignModal, setShowReassignModal] = useState(false);

  const fetchJobs = async (currentFilter) => {
    setLoading(true);
    setError('');
    try {
      const params = currentFilter !== 'all' ? { status: currentFilter } : {};
      const response = await adminAPI.getAllBookings(params);
      if (response.data.success) {
        const payload = response.data?.data?.bookings ?? response.data?.data ?? [];
        setJobs(Array.isArray(payload) ? payload : []);
      } else {
        setJobs([]);
        setError(response.data?.message || 'Failed to fetch jobs.');
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setJobs([]);
      setError(err.response?.data?.message || 'Unable to load jobs right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(filter);
  }, [filter]);

  const getStatusProgress = (status) => {
    const map = { pending: 25, accepted: 50, 'in-progress': 75, completed: 100 };
    return map[status] || 0;
  };

  const getStatusColor = (status) => {
    const map = {
      completed: 'bg-green-500/20 text-green-400',
      'in-progress': 'bg-blue-500/20 text-blue-400',
      accepted: 'bg-purple-500/20 text-purple-400',
      cancelled: 'bg-red-500/20 text-red-400',
      pending: 'bg-yellow-500/20 text-yellow-400',
    };
    return map[status] || 'bg-gray-500/20 text-gray-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white text-xl">Loading jobs...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">All Jobs</h1>
          <p className="text-white/70">Manage and track all service bookings</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'accepted', 'in-progress', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === status
                  ? 'bg-orange-500 text-white'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="glass-card border border-red-400/30 p-4">
          <p className="text-red-300 text-sm">{error}</p>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-white/50 text-lg">No jobs found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const hasTechnician = Boolean(job.technician);
            const isClosedStatus = ['completed', 'cancelled'].includes(job.status);

            return (
              <div key={job.id} className="glass-card p-6 hover:bg-white/15 transition-all">
                <div className="flex items-start justify-between mb-4 gap-4">
                  {/* Job Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-xl font-semibold text-white">
                        {job.service?.icon} {job.service?.name || 'Service'}
                      </h3>
                      <span className="text-white/40 text-sm">#{job.id}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                        {job.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-white/70">
                      <div>
                        <p className="mb-1">
                          <strong className="text-white">Customer:</strong> {job.customer?.name || '—'}
                        </p>
                        <p className="mb-1">
                          <strong className="text-white">Technician:</strong>{' '}
                          {hasTechnician
                            ? <span className="text-green-400">{job.technician.name}</span>
                            : <span className="text-yellow-400/80">Not assigned</span>
                          }
                        </p>
                      </div>
                      <div>
                        <p className="mb-1 flex items-center gap-2">
                          <Phone size={13} className="flex-shrink-0" />
                          {job.customer?.phone || '—'}
                        </p>
                        <p className="mb-1 flex items-center gap-2">
                          <MapPin size={13} className="flex-shrink-0" />
                          <span className="truncate">{job.location || '—'}</span>
                        </p>
                      </div>
                    </div>

                    {job.description && (
                      <p className="text-white/50 text-xs mt-1 truncate">
                        📝 {job.description}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {/* Assign / Reassign button — hidden for completed/cancelled */}
                    {!isClosedStatus && (
                      <button
                        onClick={() => {
                          setSelectedJob(job);
                          setShowReassignModal(true);
                        }}
                        className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition font-medium ${
                          hasTechnician
                            ? 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 border border-orange-500/30'
                            : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {hasTechnician
                          ? <><UserCheck size={15} /> Reassign</>
                          : <><UserPlus size={15} /> Assign Technician</>
                        }
                      </button>
                    )}

                    <button className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
                      <MessageCircle size={15} />
                      Chat
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Progress</span>
                    <span className="text-white font-medium">{getStatusProgress(job.status)}%</span>
                  </div>
                  <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`absolute top-0 left-0 h-full transition-all duration-500 ${
                        job.status === 'completed'
                          ? 'bg-gradient-to-r from-green-500 to-green-400'
                          : job.status === 'cancelled'
                          ? 'bg-gradient-to-r from-red-500 to-red-400'
                          : 'bg-gradient-to-r from-orange-500 to-orange-400'
                      }`}
                      style={{ width: `${getStatusProgress(job.status)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-white/40">
                    {['pending', 'accepted', 'in-progress', 'completed'].map((s) => (
                      <span
                        key={s}
                        className={
                          job.status === s
                            ? s === 'completed' ? 'text-green-400 font-semibold' : 'text-orange-400 font-semibold'
                            : ''
                        }
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReassignTechnicianModal
        job={selectedJob}
        isOpen={showReassignModal}
        onClose={() => {
          setShowReassignModal(false);
          setSelectedJob(null);
        }}
        onSuccess={() => fetchJobs(filter)}
      />
    </div>
  );
};

export default AllJobs;