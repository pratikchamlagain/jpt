import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { MessageCircle, MapPin, Phone } from 'lucide-react';
import ReassignTechnicianModal from '../../components/admin/common/ReassignTechnicianModal';

const AllJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showReassignModal, setShowReassignModal] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError('');
      try {
        const params = filter !== 'all' ? { status: filter } : {};
        const response = await adminAPI.getAllBookings(params);

        if (response.data.success) {
          const bookingsPayload = response.data?.data?.bookings ?? response.data?.data ?? [];
          setJobs(Array.isArray(bookingsPayload) ? bookingsPayload : []);
        } else {
          setJobs([]);
          setError(response.data?.message || 'Failed to fetch jobs.');
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        setJobs([]);
        setError(error.response?.data?.message || 'Unable to load jobs right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [filter]);

  const getStatusProgress = (status) => {
    const statuses = {
      pending: 25,
      accepted: 50,
      'in-progress': 75,
      completed: 100,
    };
    return statuses[status] || 0;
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">All Jobs</h1>
          <p className="text-white/70">Manage and track all service bookings</p>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2">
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

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-white/50 text-lg">No jobs found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="glass-card p-6 hover:bg-white/15 transition-all">
              <div className="flex items-start justify-between mb-4">
                {/* Job Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-white">
                      {job.service?.name || 'Service'}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      job.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                      job.status === 'in-progress' ? 'bg-blue-500/20 text-blue-400' :
                      job.status === 'accepted' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {job.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-white/70">
                    <div>
                      <p className="mb-1">
                        <strong className="text-white">Customer:</strong> {job.customer?.name}
                      </p>
                      <p className="mb-1">
                        <strong className="text-white">Technician:</strong>{' '}
                        {job.technician?.name || 'Not assigned'}
                      </p>
                    </div>
                    <div>
                      <p className="mb-1 flex items-center gap-2">
                        <Phone size={14} />
                        {job.customer?.phone}
                      </p>
                      <p className="mb-1 flex items-center gap-2">
                        <MapPin size={14} />
                        {job.location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setShowReassignModal(true);
                    }}
                    className="bg-white/10 hover:bg-white/20 text-white text-sm px-4 py-2 rounded-lg"
                  >
                    Assign Technician
                  </button>
                  <button className="btn-primary text-sm px-4 py-2 flex items-center gap-2">
                    <MessageCircle size={16} />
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
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-500"
                    style={{ width: `${getStatusProgress(job.status)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-white/50">
                  <span className={job.status === 'pending' ? 'text-orange-500 font-medium' : ''}>
                    Pending
                  </span>
                  <span className={job.status === 'accepted' ? 'text-orange-500 font-medium' : ''}>
                    Accepted
                  </span>
                  <span className={job.status === 'in-progress' ? 'text-orange-500 font-medium' : ''}>
                    In Progress
                  </span>
                  <span className={job.status === 'completed' ? 'text-green-500 font-medium' : ''}>
                    Completed
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReassignTechnicianModal
        job={selectedJob}
        isOpen={showReassignModal}
        onClose={() => {
          setShowReassignModal(false);
          setSelectedJob(null);
        }}
        onSuccess={async () => {
          const params = filter !== 'all' ? { status: filter } : {};
          const response = await adminAPI.getAllBookings(params);
          if (response.data.success) {
            setJobs(response.data.data.bookings || []);
          }
        }}
      />
    </div>
  );
};

export default AllJobs;