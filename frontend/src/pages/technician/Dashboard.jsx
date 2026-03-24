import { useEffect, useMemo, useState } from 'react';
import { Bell, Briefcase, CheckCircle2, Clock3, LogOut, MapPin, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { technicianAPI } from '../../services/api';

const TechnicianDashboard = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [dashboard, setDashboard] = useState({
    availableJobs: 0,
    activeJobs: 0,
    completedJobs: 0,
    pendingPayout: 0,
  });
  const [availableJobs, setAvailableJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [earnings, setEarnings] = useState({ total: 0, monthly: [] });
  const [notifications, setNotifications] = useState([]);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    hourly_rate: '',
    experience_years: '',
    bank_name: '',
    account_number: '',
    account_holder_name: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);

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
      const [dashRes, availableRes, myRes, earningsRes, profileRes, notificationsRes] = await Promise.all([
        technicianAPI.getDashboard(),
        technicianAPI.getAvailableJobs(),
        technicianAPI.getMyJobs(),
        technicianAPI.getEarnings(),
        technicianAPI.getProfile(),
        technicianAPI.getNotifications(),
      ]);
      setDashboard(dashRes.data?.data || {
        availableJobs: 0,
        activeJobs: 0,
        completedJobs: 0,
        pendingPayout: 0,
      });
      setAvailableJobs(availableRes.data?.data || []);
      setMyJobs(myRes.data?.data || []);
      setEarnings(earningsRes.data?.data || { total: 0, monthly: [] });
      setNotifications(notificationsRes.data?.data || []);

      const p = profileRes.data?.data || {};
      setProfile({
        name: p.name || '',
        email: p.email || '',
        phone: p.phone || '',
        address: p.address || '',
        hourly_rate: p.hourly_rate ?? '',
        experience_years: p.experience_years ?? '',
        bank_name: p.bank_name || '',
        account_number: p.account_number || '',
        account_holder_name: p.account_holder_name || '',
      });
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

  const handleMarkRead = async (id) => {
    try {
      await technicianAPI.markNotificationRead(id);
      setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update notification');
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    try {
      setSavingProfile(true);
      await technicianAPI.updateProfile({
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        hourly_rate: profile.hourly_rate,
        experience_years: profile.experience_years,
        bank_name: profile.bank_name,
        account_number: profile.account_number,
        account_holder_name: profile.account_holder_name,
      });
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordSave = async (event) => {
    event.preventDefault();
    if (changingPassword) return;

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }

    try {
      setChangingPassword(true);
      const response = await technicianAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success(response.data?.message || 'Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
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

        <section className="bg-white border border-gray-200 rounded-xl p-2 flex flex-wrap gap-2">
          <TabButton active={activeTab === 'jobs'} onClick={() => setActiveTab('jobs')}>Jobs</TabButton>
          <TabButton active={activeTab === 'earnings'} onClick={() => setActiveTab('earnings')}>Earnings</TabButton>
          <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')}>Profile</TabButton>
          <TabButton active={activeTab === 'notifications'} onClick={() => setActiveTab('notifications')}>Notifications</TabButton>
        </section>

        {activeTab === 'jobs' ? (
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
        ) : null}

        {activeTab === 'earnings' ? (
          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Earnings</h2>
            <p className="text-gray-700 font-semibold mb-4">Total Earnings: Rs {Number(earnings.total || 0).toFixed(2)}</p>
            <div className="space-y-2">
              {(earnings.monthly || []).map((item) => (
                <div key={`${item.month}-${item.year}`} className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
                  <span className="text-gray-700">{item.month} {item.year}</span>
                  <span className="text-blue-700 font-semibold">Rs {Number(item.amount || 0).toFixed(2)}</span>
                </div>
              ))}
              {(!earnings.monthly || earnings.monthly.length === 0) ? <p className="text-gray-600">No earnings yet.</p> : null}
            </div>
          </section>
        ) : null}

        {activeTab === 'profile' ? (
          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Profile</h2>
            <form onSubmit={handleProfileSave} className="grid md:grid-cols-2 gap-4">
              <InputField label="Full Name" name="name" value={profile.name} onChange={handleProfileChange} />
              <InputField label="Email" name="email" value={profile.email} onChange={handleProfileChange} disabled />
              <InputField label="Phone" name="phone" value={profile.phone} onChange={handleProfileChange} />
              <InputField label="Address" name="address" value={profile.address} onChange={handleProfileChange} />
              <InputField label="Hourly Rate" name="hourly_rate" value={profile.hourly_rate} onChange={handleProfileChange} />
              <InputField label="Experience Years" name="experience_years" value={profile.experience_years} onChange={handleProfileChange} />
              <InputField label="Bank Name" name="bank_name" value={profile.bank_name} onChange={handleProfileChange} />
              <InputField label="Account Number" name="account_number" value={profile.account_number} onChange={handleProfileChange} />
              <InputField label="Account Holder Name" name="account_holder_name" value={profile.account_holder_name} onChange={handleProfileChange} />
              <div className="md:col-span-2">
                <button type="submit" disabled={savingProfile} className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-70">
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-base font-semibold text-gray-900 mb-3">Change Password</h3>
              <form onSubmit={handlePasswordSave} className="grid md:grid-cols-2 gap-4">
                <InputField
                  label="Current Password"
                  name="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                />
                <div />
                <InputField
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                />
                <InputField
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                />
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-black disabled:opacity-70"
                  >
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </section>
        ) : null}

        {activeTab === 'notifications' ? (
          <section className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Notifications</h2>
            <div className="space-y-2">
              {notifications.map((item) => (
                <div key={item.id} className={`border rounded-lg p-3 ${item.is_read ? 'border-gray-200 bg-white' : 'border-blue-200 bg-blue-50'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-800">{item.title}</p>
                      <p className="text-sm text-gray-600">{item.message}</p>
                    </div>
                    {!item.is_read ? (
                      <button type="button" onClick={() => handleMarkRead(item.id)} className="text-sm text-blue-700 hover:text-blue-800 font-semibold">
                        Mark read
                      </button>
                    ) : <Bell size={16} className="text-gray-400" />}
                  </div>
                </div>
              ))}
              {notifications.length === 0 ? <p className="text-gray-600">No notifications yet.</p> : null}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
};

const TabButton = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${active ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'}`}
  >
    {children}
  </button>
);

const InputField = ({ label, ...props }) => (
  <label className="flex flex-col gap-1 text-sm text-gray-700">
    <span className="font-semibold">{label}</span>
    <input {...props} className={`border border-gray-300 rounded-lg px-3 py-2 text-gray-800 ${props.disabled ? 'bg-gray-50 text-gray-500' : ''}`} />
  </label>
);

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
