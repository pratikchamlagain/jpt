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
        <div className="text-white text-xl">Loading revenue data...</div>
      </div>
    );
  }

  const hasRevenue = revenueData.monthlyRevenue.length > 0;
  const hasPayouts = revenueData.technicianPayouts.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Revenue Breakdown</h1>
        <p className="text-white/70">Track platform earnings and financial metrics</p>
      </div>

      {/* Platform Revenue */}
      <div className="glass-card p-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold">
            रू
          </div>
          <div>
            <p className="text-white/70 text-sm">Platform Revenue (5% Commission)</p>
            <h2 className="text-4xl font-bold text-white">
              {formatCurrency(revenueData.totalRevenue)}
            </h2>
          </div>
        </div>

        <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <p className="text-blue-300 text-sm">
            <strong>💡 How it works:</strong> Fixly takes 5% commission from each completed job. 
            Technicians receive 95% at month-end via their bank accounts.
          </p>
        </div>
      </div>

      {/* Monthly Revenue */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Calendar size={24} className="text-orange-500" />
          <h2 className="text-2xl font-bold text-white">Monthly Platform Earnings (5%)</h2>
        </div>

        {!hasRevenue ? (
          <div className="text-center py-12">
            <TrendingUp size={64} className="mx-auto text-white/20 mb-4" />
            <p className="text-white/50 text-lg mb-2">No revenue data yet</p>
            <p className="text-white/30 text-sm">
              Revenue will be tracked month by month as jobs are completed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {revenueData.monthlyRevenue.map((item, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                    {item.month.substring(0, 3)}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{item.month}</p>
                    <p className="text-white/50 text-sm">5% platform commission</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-400">
                    {formatCurrency(item.revenue)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Technician Payouts */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Users size={24} className="text-orange-500" />
          <h2 className="text-2xl font-bold text-white">Technician Monthly Payouts (95%)</h2>
        </div>

        {!hasPayouts ? (
          <div className="text-center py-12">
            <Users size={64} className="mx-auto text-white/20 mb-4" />
            <p className="text-white/50 text-lg mb-2">No payouts yet</p>
            <p className="text-white/30 text-sm">
              Technician earnings will appear here once jobs are completed
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {revenueData.technicianPayouts.map((tech, index) => (
              <div 
                key={index}
                className="p-4 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center text-white font-bold">
                      {tech.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{tech.name}</p>
                      <p className="text-white/50 text-sm">{tech.totalJobs} completed jobs</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-400">
                      {formatCurrency(tech.totalEarnings)}
                    </p>
                    <p className="text-white/50 text-xs">To be transferred</p>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Platform Fee (5%):</span>
                  <span className="text-orange-400 font-medium">
                    {formatCurrency(tech.platformFees)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="glass-card p-6 bg-purple-500/10 border-purple-500/20">
        <h3 className="text-white font-bold mb-3">💰 Revenue Example</h3>
        <div className="space-y-2 text-white/70 text-sm">
          <p>• Job Amount: रू 2,000</p>
          <p>• Platform Fee (5%): <span className="text-green-400 font-bold">रू 100</span></p>
          <p>• Technician Gets (95%): <span className="text-orange-400 font-bold">रू 1,900</span></p>
          <p className="mt-3 pt-3 border-t border-white/10">
            • End of month: रू 1,900 × number of jobs → Transferred to technician's bank
          </p>
        </div>
      </div>
    </div>
  );
};

export default Revenue;