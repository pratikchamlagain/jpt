import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Clock3,
  LogOut,
  MapPinned,
  User,
  Wrench,
  CalendarDays,
  MapPin,
  Play,
  Check,
  Wallet,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { technicianAPI } from '../../services/api';

const tabs = [
  { key: 'jobs', label: 'Jobs' },
  { key: 'earnings', label: 'Earnings' },
  { key: 'profile', label: 'Profile' },
  { key: 'notifications', label: 'Notifications' },
];

const getSafeUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const mapEmbedUrl = (location = '') =>
  `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`;

const mapTrackUrl = (location = '') =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;

const formatNpr = (amount) => `Rs ${Number(amount || 0).toFixed(2)}`;

const formatDateLabel = (bookingDate, bookingTime) => {
  const raw = `${bookingDate || ''} ${bookingTime || ''}`.trim();
  if (!raw) return 'Schedule not available';

  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return `${bookingDate || ''} ${bookingTime || ''}`.trim();

  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const TechnicianDashboard = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [expandedMapIds, setExpandedMapIds] = useState({});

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

  const bellRef = useRef(null);
  const user = useMemo(getSafeUser, []);

  const unreadCount = useMemo(
    () => (notifications || []).filter((item) => !item.is_read).length,
    [notifications]
  );

  const toggleMap = (jobId) => {
    setExpandedMapIds((prev) => ({ ...prev, [jobId]: !prev[jobId] }));
  };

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

      setDashboard(
        dashRes.data?.data || {
          availableJobs: 0,
          activeJobs: 0,
          completedJobs: 0,
          pendingPayout: 0,
        }
      );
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

  useEffect(() => {
    const onClickOutside = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setIsBellOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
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

  const handleMarkAllRead = async () => {
    try {
      await technicianAPI.markAllNotificationsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update notifications');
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

  const handlePasswordField = (event) => {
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
      await technicianAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success('Password updated successfully');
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
      <header className="sticky top-0 z-20 border-b border-blue-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <img src="/fixly-logo.jpeg" alt="Fixly" className="h-10 w-10 rounded-lg object-contain shadow-sm" />
            <div>
              <h1 className="text-xl font-bold text-gray-900 md:text-2xl">Technician Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome back, {user?.name || 'Technician'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => setIsBellOpen((prev) => !prev)}
                className="relative rounded-xl border border-blue-100 bg-white p-2.5 text-blue-600 shadow-sm transition hover:bg-blue-50"
              >
                <Bell size={18} />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-blue-600 px-1.5 text-center text-xs font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                ) : null}
              </button>

              {isBellOpen ? (
                <div className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-gray-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-800">Notifications</h3>
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 space-y-2 overflow-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">No notifications yet.</p>
                    ) : (
                      notifications.slice(0, 8).map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => handleMarkRead(item.id)}
                          className={`w-full rounded-lg border p-3 text-left transition ${
                            item.is_read
                              ? 'border-gray-200 bg-white hover:bg-gray-50'
                              : 'border-blue-100 bg-blue-50 hover:bg-blue-100/60'
                          }`}
                        >
                          <p className="text-sm font-semibold text-gray-800">{item.title}</p>
                          <p className="mt-1 text-xs text-gray-600">{item.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-black"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pb-4 md:px-6">
          <nav className="flex flex-wrap gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeTab === tab.key
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-700 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6">
        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard icon={<Briefcase size={18} />} label="Available Jobs" value={dashboard.availableJobs} />
          <StatCard icon={<Clock3 size={18} />} label="Active Jobs" value={dashboard.activeJobs} />
          <StatCard icon={<CheckCircle2 size={18} />} label="Completed" value={dashboard.completedJobs} />
          <StatCard icon={<Wallet size={18} />} label="Pending Payout" value={formatNpr(dashboard.pendingPayout)} />
        </section>

        {activeTab === 'jobs' ? (
          <section className="grid gap-6 xl:grid-cols-2">
            <Panel title="Available Jobs" subtitle="Accept new requests from customers">
              {loading ? <LoadingRows /> : null}
              {!loading && availableJobs.length === 0 ? <EmptyState message="No jobs available right now." /> : null}
              <div className="space-y-4">
                {availableJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    expanded={Boolean(expandedMapIds[job.id])}
                    onToggleMap={() => toggleMap(job.id)}
                    actionLabel="Accept"
                    actionIcon={<Check size={14} />}
                    onAction={() => handleAccept(job.id)}
                  />
                ))}
              </div>
            </Panel>

            <Panel title="My Active Jobs" subtitle="Track your current accepted work">
              {loading ? <LoadingRows /> : null}
              {!loading && myJobs.length === 0 ? <EmptyState message="No active jobs assigned to you." /> : null}
              <div className="space-y-4">
                {myJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    expanded={Boolean(expandedMapIds[job.id])}
                    onToggleMap={() => toggleMap(job.id)}
                    actionLabel={job.status === 'accepted' ? 'Start' : 'Complete'}
                    actionIcon={job.status === 'accepted' ? <Play size={14} /> : <CheckCircle2 size={14} />}
                    onAction={() => (job.status === 'accepted' ? handleStart(job.id) : handleComplete(job.id))}
                  />
                ))}
              </div>
            </Panel>
          </section>
        ) : null}

        {activeTab === 'earnings' ? (
          <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <Panel title="Earnings Summary" subtitle="Your payout overview">
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-600 to-cyan-500 p-5 text-white shadow-md">
                <p className="text-sm text-white/90">Total Earnings</p>
                <p className="mt-1 text-3xl font-bold">{formatNpr(earnings.total)}</p>
              </div>
              <div className="mt-4 space-y-3">
                {(earnings.monthly || []).length === 0 ? (
                  <EmptyState message="No earnings data yet." />
                ) : (
                  earnings.monthly.map((item) => (
                    <div
                      key={`${item.month}-${item.year}`}
                      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3"
                    >
                      <p className="text-sm font-semibold text-gray-700">
                        {item.month} {item.year}
                      </p>
                      <p className="text-sm font-bold text-blue-700">{formatNpr(item.amount)}</p>
                    </div>
                  ))
                )}
              </div>
            </Panel>

            <Panel title="Performance" subtitle="How your work is progressing">
              <div className="space-y-4">
                <MetricRow label="Completed Jobs" value={dashboard.completedJobs} />
                <MetricRow label="Active Jobs" value={dashboard.activeJobs} />
                <MetricRow label="Available Jobs" value={dashboard.availableJobs} />
              </div>
            </Panel>
          </section>
        ) : null}

        {activeTab === 'profile' ? (
          <section className="grid gap-6 lg:grid-cols-2">
            <Panel title="Profile Details" subtitle="Update your account information">
              <form onSubmit={handleProfileSave} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InputField label="Full Name" name="name" value={profile.name} onChange={handleProfileChange} />
                <InputField label="Email" name="email" value={profile.email} onChange={handleProfileChange} disabled />
                <InputField label="Phone" name="phone" value={profile.phone} onChange={handleProfileChange} />
                <InputField label="Address" name="address" value={profile.address} onChange={handleProfileChange} />
                <InputField label="Hourly Rate" name="hourly_rate" value={profile.hourly_rate} onChange={handleProfileChange} />
                <InputField
                  label="Experience Years"
                  name="experience_years"
                  value={profile.experience_years}
                  onChange={handleProfileChange}
                />
                <InputField label="Bank Name" name="bank_name" value={profile.bank_name} onChange={handleProfileChange} />
                <InputField
                  label="Account Number"
                  name="account_number"
                  value={profile.account_number}
                  onChange={handleProfileChange}
                />
                <div className="md:col-span-2">
                  <InputField
                    label="Account Holder Name"
                    name="account_holder_name"
                    value={profile.account_holder_name}
                    onChange={handleProfileChange}
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-70"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </Panel>

            <Panel title="Change Password" subtitle="Update your login password securely">
              <form onSubmit={handlePasswordSave} className="space-y-4">
                <InputField
                  label="Current Password"
                  name="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordField}
                />
                <InputField
                  label="New Password"
                  name="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordField}
                />
                <InputField
                  label="Confirm New Password"
                  name="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordField}
                />
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-black disabled:opacity-70"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </Panel>
          </section>
        ) : null}

        {activeTab === 'notifications' ? (
          <Panel title="All Notifications" subtitle="Your latest alerts and updates">
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <EmptyState message="No notifications yet." />
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 transition ${
                      item.is_read
                        ? 'border-gray-200 bg-white'
                        : 'border-blue-100 bg-blue-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-800">{item.title}</p>
                        <p className="mt-1 text-sm text-gray-600">{item.message}</p>
                      </div>
                      {!item.is_read ? (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(item.id)}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Mark read
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>
        ) : null}
      </main>
    </div>
  );
};

const Panel = ({ title, subtitle, children }) => (
  <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
    <div className="mb-4">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-600">{subtitle}</p>
    </div>
    {children}
  </section>
);

const StatCard = ({ icon, label, value }) => (
  <article className="rounded-2xl border border-blue-100 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
    <div className="mb-2 flex items-center gap-2 text-blue-600">
      {icon}
      <span className="text-sm font-semibold text-gray-700">{label}</span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </article>
);

const MetricRow = ({ label, value }) => (
  <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
    <p className="text-sm font-semibold text-gray-700">{label}</p>
    <p className="text-base font-bold text-blue-700">{value}</p>
  </div>
);

const LoadingRows = () => (
  <div className="space-y-3">
    {[1, 2].map((item) => (
      <div key={item} className="h-28 animate-pulse rounded-xl border border-gray-200 bg-gray-100" />
    ))}
  </div>
);

const EmptyState = ({ message }) => (
  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
    <p className="text-sm font-medium text-gray-500">{message}</p>
  </div>
);

const InputField = ({ label, ...props }) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-sm font-semibold text-gray-700">{label}</span>
    <input
      {...props}
      className={`rounded-xl border border-gray-300 px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 ${
        props.disabled ? 'bg-gray-100 text-gray-500' : 'bg-white'
      }`}
    />
  </label>
);

const JobCard = ({ job, actionLabel, actionIcon, onAction, onToggleMap, expanded }) => {
  const location = job.location || 'Location not provided';
  const serviceIcon = job.service?.icon;

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="border-b border-gray-100 bg-gradient-to-r from-white to-blue-50/60 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              {serviceIcon ? <span className="text-lg leading-none">{serviceIcon}</span> : <Wrench size={18} />}
            </div>
            <div>
              <p className="font-bold text-gray-900">{job.service?.name || 'Service Request'}</p>
              <p className="text-sm text-gray-600">{job.customer?.name || 'Customer'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            {actionIcon}
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2 text-sm text-gray-700">
          <MapPin size={16} className="mt-0.5 text-blue-600" />
          <p>{location}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <CalendarDays size={16} className="text-blue-600" />
          <p>{formatDateLabel(job.booking_date, job.booking_time)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleMap}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            <MapPinned size={14} />
            {expanded ? 'Hide Map' : 'Track Location'}
          </button>
          <a
            href={mapTrackUrl(location)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Open Live Map
            <ChevronRight size={13} />
          </a>
        </div>

        {expanded ? (
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <iframe
              title={`Map for job ${job.id}`}
              src={mapEmbedUrl(location)}
              className="h-52 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        ) : null}
      </div>
    </article>
  );
};

export default TechnicianDashboard;
