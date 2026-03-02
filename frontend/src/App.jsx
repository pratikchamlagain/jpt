import { useState, useMemo } from 'react';
import {BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate,} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Customer Pages
import Landing from './pages/customer/Landing.jsx';
import Home from './pages/customer/Home.jsx';
import Services from './pages/customer/Services.jsx';
import MyBookings from './pages/customer/MyBookings.jsx';
import Contact from './pages/customer/Contact.jsx';

// Auth Pages
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

// Admin Pages
import AdminLayout from './components/admin/common/layout/AdminLayout.jsx';
import Overview from './pages/admin/Overview.jsx';
import AllJobs from './pages/admin/AllJobs.jsx';
import AllTechnicians from './pages/admin/AllTeachnicians.jsx';
import HireTechnician from './pages/admin/HireTechnician.jsx';
import Messages from './pages/admin/Messages.jsx';
import Revenue from './pages/admin/Revenue.jsx';
import Settings from './pages/admin/Settings.jsx';

// Customer Components
import Navbar from './components/customer/Navbar.jsx';
import Footer from './components/customer/Footer.jsx';
import BookingModal from './components/customer/BookingModal.jsx';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const getRoleHome = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'technician') return '/technician/dashboard';
  return '/home';
};

// ─── Technician Placeholder ───────────────────────────────────────────────────
const TechnicianPlaceholder = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-fixly flex items-center justify-center p-6">
      <div className="glass-card w-full max-w-xl p-10 text-center border border-white/20">
        <div className="text-5xl mb-4">🛠️</div>
        <h1 className="text-4xl font-bold text-white mb-3">Technician Dashboard</h1>
        <p className="text-white/80 text-lg mb-2">Coming soon – jobs & chat</p>
        <p className="text-white/60 mb-8">
          We're preparing your workflow for job acceptance, messaging, and earnings tracking.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => navigate('/')} className="btn-secondary px-5 py-3">
            Go to Home
          </button>
          <button onClick={handleLogout} className="btn-primary px-5 py-3">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Protected Route (Admin/Technician) ──────────────────────────────────────
const ProtectedRoute = ({ allowedRoles, children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Force password reset on first login (for technicians hired by admin)
  if (user.first_login && location.pathname !== '/reset-password') {
    return <Navigate to="/reset-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
};

// ─── Customer Protected Route ─────────────────────────────────────────────────
// My Bookings requires customer to be logged in
const CustomerProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Admins/technicians who land here get redirected to their dashboards
  if (user.role !== 'customer') {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }

  return children;
};

// ─── Public Layout (Customer Pages) ──────────────────────────────────────────
const PublicLayout = ({ onServiceClick }) => (
  <div className="min-h-screen flex flex-col bg-gray-50">
    <Navbar />
    <main className="flex-1">
      <Outlet context={{ onServiceClick }} />
    </main>
    <Footer />
  </div>
);

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setIsBookingModalOpen(true);
  };

  const handleBookingSuccess = () => {
    // Can be used to refresh MyBookings if needed
  };

  const modalService = useMemo(() => selectedService || null, [selectedService]);

  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public Customer Routes ── */}
        <Route element={<PublicLayout onServiceClick={handleServiceClick} />}>
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home onServiceClick={handleServiceClick} />} />
          <Route path="/services" element={<Services onServiceClick={handleServiceClick} />} />
          <Route path="/contact" element={<Contact />} />

          {/* My Bookings requires login */}
          <Route
            path="/my-bookings"
            element={
              <CustomerProtectedRoute>
                <MyBookings />
              </CustomerProtectedRoute>
            }
          />
        </Route>

        {/* ── Auth Routes ── */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ── Admin Routes ── */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Overview />} />
          <Route path="jobs" element={<AllJobs />} />
          <Route path="technicians" element={<AllTechnicians />} />
          <Route path="hire" element={<HireTechnician />} />
          <Route path="messages" element={<Messages />} />
          <Route path="revenue" element={<Revenue />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* ── Technician Routes ── */}
        <Route
          path="/technician/dashboard"
          element={
            <ProtectedRoute allowedRoles={['technician']}>
              <TechnicianPlaceholder />
            </ProtectedRoute>
          }
        />

        {/* ── Catch All ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Booking Modal - available across all customer pages */}
      <BookingModal
        isOpen={isBookingModalOpen}
        service={modalService}
        onClose={() => setIsBookingModalOpen(false)}
        onSuccess={handleBookingSuccess}
      />

      <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
    </BrowserRouter>
  );
}

export default App;