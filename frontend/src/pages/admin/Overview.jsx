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
      'pending': 'bg-yellow-100 text-yellow-700',
      'accepted': 'bg-blue-100 text-blue-700',
      'in-progress': 'bg-blue-100 text-blue-700',
      'completed': 'bg-green-100 text-green-700',
      'cancelled': 'bg-red-100 text-red-700',
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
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
        <div className="text-gray-700 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      {/* Page Title */}
      <div>
        <h1 className="admin-page-title mb-2">Dashboard Overview</h1>
        <p className="admin-page-subtitle">Track your platform's performance and metrics</p>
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
          color="blue"
        />
      </div>

      {/* Revenue Trend Chart */}
      <div className="admin-card-pad">
        <h2 className="admin-section-title mb-6">Revenue Trend</h2>
        
        {/* Simple Chart Placeholder */}
        <div className="h-64 flex items-end justify-around gap-2 px-4">
          {['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((month) => {
            const height = Math.random() * 80 + 20; // Random height between 20-100%
            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-lg transition-all hover:from-blue-500 hover:to-cyan-300" 
                     style={{ height: `${height}%` }}>
                </div>
                <span className="text-gray-800 text-sm font-medium">{month}</span>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-gray-800 text-sm font-medium">Monthly Revenue Trend (Last 7 Months)</p>
        </div>
      </div>

      {/* All Jobs Table */}
      <div className="admin-card-pad">
        <div className="flex items-center justify-between mb-6">
          <h2 className="admin-section-title">All Jobs</h2>
          {recentJobs.length > 0 && (
            <button 
              onClick={() => window.location.href = '/admin/jobs'}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All →
            </button>
          )}
        </div>

        {recentJobs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-800 text-lg mb-4">No jobs found</p>
            <p className="text-gray-700 text-sm">Jobs will appear here once customers book services</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="admin-table-head text-left py-3 px-4">Customer</th>
                  <th className="admin-table-head text-left py-3 px-4">Service</th>
                  <th className="admin-table-head text-left py-3 px-4">Technician</th>
                  <th className="admin-table-head text-left py-3 px-4">Status</th>
                  <th className="admin-table-head text-left py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((job) => (
                  <tr key={job.id} className="admin-table-row">
                    <td className="py-4 px-4">
                      <p className="text-gray-800 font-medium">{job.customer?.name || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-700">{job.service?.name || 'N/A'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-700">{job.technician?.name || 'Not Assigned'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`admin-chip capitalize ${getStatusBadge(job.status)}`}>
                        {job.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-gray-800 text-sm font-medium">{formatDate(job.createdAt)}</p>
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
