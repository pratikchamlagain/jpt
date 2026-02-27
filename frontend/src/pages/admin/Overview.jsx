import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import StatsCard from '../../components/admin/dashboard/StatsCard';
import { Briefcase, Users, DollarSign, Clock } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const Overview = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeTechnicians: 0,
    monthlyRevenue: 0,
    pendingJobs: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, jobsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllBookings({ limit: 5 }),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      if (jobsRes.data.success) {
        setRecentJobs(jobsRes.data.data.bookings || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'pending': 'bg-yellow-500/20 text-yellow-400',
      'accepted': 'bg-blue-500/20 text-blue-400',
      'in-progress': 'bg-purple-500/20 text-purple-400',
      'completed': 'bg-green-500/20 text-green-400',
      'cancelled': 'bg-red-500/20 text-red-400',
    };
    return styles[status] || 'bg-gray-500/20 text-gray-400';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h1>
        <p className="text-white/70">Track your platform's performance and metrics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Jobs"
          value={stats.totalJobs}
          icon={Briefcase}
          color="orange"
        />
        <StatsCard
          title="Active Techs"
          value={stats.activeTechnicians}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={DollarSign}
          color="green"
        />
        <StatsCard
          title="Pending"
          value={stats.pendingJobs}
          icon={Clock}
          color="purple"
        />
      </div>

      {/* Revenue Trend Chart */}
      <div className="glass-card p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Revenue Trend</h2>
        
        {/* Simple Chart Placeholder */}
        <div className="h-64 flex items-end justify-around gap-2 px-4">
          {['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((month) => {
            const height = Math.random() * 80 + 20; // Random height between 20-100%
            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gradient-to-t from-orange-500 to-orange-600 rounded-t-lg transition-all hover:from-orange-400 hover:to-orange-500" 
                     style={{ height: `${height}%` }}>
                </div>
                <span className="text-white/50 text-xs">{month}</span>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-white/50 text-sm">Monthly Revenue Trend (Last 7 Months)</p>
        </div>
      </div>

      {/* All Jobs Table */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">All Jobs</h2>
          {recentJobs.length > 0 && (
            <button 
              onClick={() => window.location.href = '/admin/jobs'}
              className="text-orange-500 hover:text-orange-400 text-sm font-medium"
            >
              View All →
            </button>
          )}
        </div>

        {recentJobs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-white/50 text-lg mb-4">No jobs found</p>
            <p className="text-white/30 text-sm">Jobs will appear here once customers book services</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-white/70 font-medium text-sm py-3 px-4">Customer</th>
                  <th className="text-left text-white/70 font-medium text-sm py-3 px-4">Service</th>
                  <th className="text-left text-white/70 font-medium text-sm py-3 px-4">Technician</th>
                  <th className="text-left text-white/70 font-medium text-sm py-3 px-4">Status</th>
                  <th className="text-left text-white/70 font-medium text-sm py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr key={job.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4">
                      <p className="text-white font-medium">{job.customer?.name || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-white">{job.service?.name || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-white">{job.technician?.name || 'Not Assigned'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadge(job.status)}`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-white/70 text-sm">{formatDate(job.createdAt)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Overview;