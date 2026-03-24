import { useEffect, useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, Clock3, LogOut, MapPin, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { technicianAPI } from '../../services/api';

const TechnicianDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({
    availableJobs: 0,
    activeJobs: 0,
    completedJobs: 0,
    pendingPayout: 0,
  });
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dashRes, availableRes, myRes] = await Promise.all([
        technicianAPI.getDashboard(),
        technicianAPI.getAvailableJobs(),
        technicianAPI.getMyJobs(),
      ]);
      setDashboard(dashRes.data?.data || dashboard);
      setAvailableJobs(availableRes.data?.data || []);
      setMyJobs(myRes.data?.data || []);
    } catch (error) {
      console.error('Technician dashboard load error:', error);
      toast.error(error.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (bookingId) => {
    try {
      await technicianAPI.acceptJob(bookingId);
      toast.success('Job accepted');
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept job');
    }
  };

  const handleStart = async (bookingId) => {
    try {
      await technicianAPI.startJob(bookingId);
      toast.success('Job started');
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start job');
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      await technicianAPI.completeJob(bookingId);
      toast.success('Job completed');
      await loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete job');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Technician Dashboard</h1>
            <p className="text-sm text-gray-600">Welcome {user?.name || 'Technician'}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-black"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<Briefcase size={18} />} label="Available Jobs" value={dashboard.availableJobs} />
          <StatCard icon={<Clock3 size={18} />} label="Active Jobs" value={dashboard.activeJobs} />
          <StatCard icon={<CheckCircle2 size={18} />} label="Completed" value={dashboard.completedJobs} />
          <StatCard icon={<User size={18} />} label="Pending Payout" value={`Rs ${Number(dashboard.pendingPayout || 0).toFixed(2)}`} />
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Available Jobs</h2>
            {loading ? <p className="text-gray-600">Loading...</p> : null}
            {!loading && availableJobs.length === 0 ? (
              <p className="text-gray-600">No jobs available right now.</p>
            ) : null}
            <div className="space-y-3">
              {availableJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  actionLabel="Accept"
                  onAction={() => handleAccept(job.id)}
                />
              ))}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">My Active Jobs</h2>
            {loading ? <p className="text-gray-600">Loading...</p> : null}
            {!loading && myJobs.length === 0 ? (
              <p className="text-gray-600">No active jobs assigned to you.</p>
            ) : null}
            <div className="space-y-3">
              {myJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  actionLabel={job.status === 'accepted' ? 'Start' : 'Complete'}
                  onAction={() => (job.status === 'accepted' ? handleStart(job.id) : handleComplete(job.id))}
                />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const StatCard = ({ icon, label, value }) => (
  <article className="bg-white border border-gray-200 rounded-xl p-4">
    <div className="flex items-center gap-2 text-gray-600 mb-1">
      {icon}
      <span className="text-sm">{label}</span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </article>
);

const JobCard = ({ job, actionLabel, onAction }) => (
  <article className="border border-gray-200 rounded-lg p-3">
    <p className="font-semibold text-gray-900">{job.service?.name || 'Service'}</p>
    <p className="text-sm text-gray-600 mt-1">{job.customer?.name || 'Customer'}</p>
    <p className="text-sm text-gray-600 mt-1 inline-flex items-center gap-1">
      <MapPin size={14} />
      {job.location}
    </p>
    <p className="text-sm text-gray-500 mt-1">{job.booking_date} at {job.booking_time}</p>
    <button
      type="button"
      onClick={onAction}
      className="mt-3 px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
    >
      {actionLabel}
    </button>
  </article>
);

export default TechnicianDashboard;
