import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { TrendingUp, Calendar, Users } from 'lucide-react';

const Revenue = () => {
  const [revenueData, setRevenueData] = useState({
    totalRevenue: 0,
    monthlyRevenue: [],
    technicianPayouts: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRevenue();
  }, []);

  const fetchRevenue = async () => {
    try {
      const [monthlyRes, paymentsRes] = await Promise.all([
        adminAPI.getMonthlyRevenue(),
        adminAPI.getAllBookings({ status: 'completed' })
      ]);
      
      let totalRevenue = 0;
      const monthlyData = [];
      const technicianEarnings = {};

      if (monthlyRes.data.success) {
        const months = monthlyRes.data.data || [];
        months.forEach(item => {
          const revenue = parseFloat(item.revenue || 0);
          totalRevenue += revenue;
          monthlyData.push({
            month: new Date(item.month).toLocaleString('default', { month: 'long' }),
            revenue
          });
        });
      }

      if (paymentsRes.data.success) {
        const completedJobs = paymentsRes.data.data.bookings || [];
        completedJobs.forEach(job => {
          const jobAmount = 2000;
          const platformFee = jobAmount * 0.05;
          const technicianEarning = jobAmount * 0.95;

          if (job.technician) {
            if (!technicianEarnings[job.technician.id]) {
              technicianEarnings[job.technician.id] = {
                name: job.technician.name,
                totalJobs: 0,
                totalEarnings: 0,
                platformFees: 0
              };
            }
            technicianEarnings[job.technician.id].totalJobs += 1;
            technicianEarnings[job.technician.id].totalEarnings += technicianEarning;
            technicianEarnings[job.technician.id].platformFees += platformFee;
          }
        });
      }

      setRevenueData({
        totalRevenue,
        monthlyRevenue: monthlyData,
        technicianPayouts: Object.values(technicianEarnings)
      });
    } catch (error) {
      console.error('Error fetching revenue:', error);
      setRevenueData({
        totalRevenue: 0,
        monthlyRevenue: [],
        technicianPayouts: []
      });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return `रू ${amount.toLocaleString('en-NP', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    })}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-700 text-xl">Loading revenue data...</div>
      </div>
    );
  }

  const hasRevenue = revenueData.monthlyRevenue.length > 0;
  const hasPayouts = revenueData.technicianPayouts.length > 0;

  return (
    <div className="admin-page">
      <div>
        <h1 className="admin-page-title mb-2">Revenue Breakdown</h1>
        <p className="admin-page-subtitle">Track platform earnings and financial metrics</p>
      </div>

      {/* Platform Revenue */}
      <div className="admin-card p-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold">
            रू
          </div>
          <div>
            <p className="text-gray-800 text-sm font-medium">Platform Revenue (5% Commission)</p>
            <h2 className="text-4xl font-bold text-gray-900">
              {formatCurrency(revenueData.totalRevenue)}
            </h2>
          </div>
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-gray-800 text-sm">
            <strong>How it works:</strong> Fixly takes 5% commission from each completed job.
            Technicians receive 95% at month-end via their bank accounts.
          </p>
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="admin-card-pad">
        <div className="flex items-center gap-2 mb-6">
          <Calendar size={24} className="text-blue-600" />
          <h2 className="admin-section-title">Monthly Platform Earnings (5%)</h2>
        </div>

        {!hasRevenue ? (
          <div className="text-center py-12">
            <TrendingUp size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-800 text-lg mb-2">No revenue data yet</p>
            <p className="text-gray-700 text-sm">
              Revenue will be tracked month by month as jobs are completed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {revenueData.monthlyRevenue.map((item, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-4 bg-gray-50 hover:bg-blue-50 rounded-lg border border-gray-200 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                    {item.month.substring(0, 3)}
                  </div>
                  <div>
                    <p className="text-gray-800 font-semibold">{item.month}</p>
                    <p className="text-gray-800 text-sm font-medium">5% platform commission</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-700">
                    {formatCurrency(item.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Technician Payouts */}
      <div className="admin-card-pad">
        <div className="flex items-center gap-2 mb-6">
          <Users size={24} className="text-blue-600" />
          <h2 className="admin-section-title">Technician Monthly Payouts (95%)</h2>
        </div>

        {!hasPayouts ? (
          <div className="text-center py-12">
            <Users size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-800 text-lg mb-2">No payouts yet</p>
            <p className="text-gray-700 text-sm">
              Technician earnings will appear here once jobs are completed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {revenueData.technicianPayouts.map((tech, index) => (
              <div 
                key={index}
                className="p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold">
                      {tech.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-gray-800 font-semibold">{tech.name}</p>
                      <p className="text-gray-800 text-sm font-medium">{tech.totalJobs} completed jobs</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-700">
                      {formatCurrency(tech.totalEarnings)}
                    </p>
                    <p className="text-gray-700 text-sm">To be transferred</p>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700">Platform Fee (5%):</span>
                  <span className="text-yellow-700 font-medium">
                    {formatCurrency(tech.platformFees)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="admin-card-pad bg-blue-50 border-blue-200">
        <h3 className="text-gray-800 font-bold mb-3">Revenue Example</h3>
        <div className="space-y-2 text-gray-700 text-sm">
          <p>Job Amount: रू 2,000</p>
          <p>Platform Fee (5%): <span className="text-green-700 font-bold">रू 100</span></p>
          <p>Technician Gets (95%): <span className="text-blue-700 font-bold">रू 1,900</span></p>
          <p className="mt-3 pt-3 border-t border-gray-200">
            End of month: रू 1,900 x number of jobs, transferred to technician's bank
          </p>
        </div>
      </div>
    </div>
  );
};

export default Revenue;
