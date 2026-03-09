import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter, Navigate, Outlet, Route, Routes,
  useLocation, useNavigate,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Landing from './pages/customer/Landing.jsx';
import Home from './pages/customer/Home.jsx';
import Services from './pages/customer/Services.jsx';
import MyBookings from './pages/customer/MyBookings.jsx';
import Contact from './pages/customer/Contact.jsx';
import Profile from './pages/customer/Profile.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';

import AdminLayout from './components/admin/common/layout/AdminLayout.jsx';
import Overview from './pages/admin/Overview.jsx';
import AllJobs from './pages/admin/AllJobs.jsx';
import AllTechnicians from './pages/admin/AllTeachnicians.jsx';
import HireTechnician from './pages/admin/HireTechnician.jsx';
import Messages from './pages/admin/Messages.jsx';
import Revenue from './pages/admin/Revenue.jsx';
import Settings from './pages/admin/Settings.jsx';

import Navbar from './components/customer/Navbar.jsx';
import Footer from './components/customer/Footer.jsx';
import BookingModal from './components/customer/BookingModal.jsx';

const getStoredUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
};

const getRoleHome = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'technician') return '/technician/dashboard';
  return '/home';
};

const useAuth = () => {
  const readAuth = () => {
    const token = localStorage.getItem('token');
    const user = getStoredUser();
    return { token, user, isLoggedIn: Boolean(token && user) };
  };
  const [auth, setAuth] = useState(readAuth);

  useEffect(() => {
    const sessionKey = 'fixly_session_active';
    if (!sessionStorage.getItem(sessionKey)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.setItem(sessionKey, '1');
      setAuth({ token: null, user: null, isLoggedIn: false });
    }
    const syncAuth = () => setAuth(readAuth());
    window.addEventListener('storage', syncAuth);
    window.addEventListener('focus', syncAuth);
    window.addEventListener('auth-changed', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('focus', syncAuth);
      window.removeEventListener('auth-changed', syncAuth);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ token: null, user: null, isLoggedIn: false });
  };

  return { ...auth, logout, refreshAuth: () => setAuth(readAuth()) };
};

// / → Landing for visitors, redirect to dashboard if already logged in
const RootRoute = ({ auth }) => {
  const liveUser = getStoredUser() || auth?.user;
  if (liveUser?.role) return <Navigate to={getRoleHome(liveUser.role)} replace />;
  return <Landing />;
};

const CustomerOrPublicRoute = ({ children, auth }) => {
  const liveUser = getStoredUser() || auth?.user;
  if (liveUser?.role && liveUser.role !== 'customer')
    return <Navigate to={getRoleHome(liveUser.role)} replace />;
  return children;
};

const TechnicianPlaceholder = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };
  return (
    <div className="min-h-screen bg-gradient-fixly flex items-center justify-center p-6">
      <div className="glass-card w-full max-w-xl p-10 text-center border border-white/20">
        <div className="text-5xl mb-4">🛠️</div>
        <h1 className="text-4xl font-bold text-white mb-3">Technician Dashboard</h1>
        <p className="text-white/80 text-lg mb-2">Coming soon</p>
        <p className="text-white/60 mb-8">Being prepared by Nikshan.</p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => navigate('/')} className="btn-secondary px-5 py-3">Home</button>
          <button onClick={handleLogout} className="btn-primary px-5 py-3">Logout</button>
        </div>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ allowedRoles, children, auth }) => {
  const location = useLocation();
  const liveToken = localStorage.getItem('token') || auth?.token;
  const liveUser = getStoredUser() || auth?.user;
  if (!liveToken || !liveUser) return <Navigate to="/login" replace state={{ from: location }} />;
  if (liveUser.role === 'technician' && liveUser.first_login && location.pathname !== '/reset-password')
    return <Navigate to="/reset-password" replace />;
  if (allowedRoles && !allowedRoles.includes(liveUser.role))
    return <Navigate to={getRoleHome(liveUser.role)} replace />;
  return children;
};

const CustomerProtectedRoute = ({ children, auth }) => {
  const location = useLocation();
  const liveToken = localStorage.getItem('token') || auth?.token;
  const liveUser = getStoredUser() || auth?.user;
  if (!liveToken || !liveUser) return <Navigate to="/login" replace state={{ from: location }} />;
  if (liveUser.role !== 'customer') return <Navigate to={getRoleHome(liveUser.role)} replace />;
  return children;
};

// With Navbar + Footer
const PublicLayout = ({ onServiceClick }) => (
  <div className="min-h-screen flex flex-col bg-gray-50">
    <Navbar />
    <main className="flex-1"><Outlet context={{ onServiceClick }} /></main>
    <Footer />
  </div>
);

// Clean marketing layout for Landing — minimal nav, no footer
const LandingLayout = () => (
  <div className="min-h-screen flex flex-col">
    <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🔧</span>
        <span className="text-xl font-extrabold text-blue-700">Fixly</span>
      </div>
      <div className="flex items-center gap-3">
        <a href="/login" className="text-gray-600 hover:text-blue-600 font-medium text-sm transition">Login</a>
        <a href="/register" className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2 rounded-lg transition">
          Get Started
        </a>
      </div>
    </nav>
    <main className="flex-1"><Outlet /></main>
  </div>
);

function App() {
  const auth = useAuth();
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setIsBookingModalOpen(true);
  };

  const modalService = useMemo(() => selectedService || null, [selectedService]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing — clean marketing page */}
        <Route element={<LandingLayout />}>
          <Route path="/" element={<RootRoute auth={auth} />} />
        </Route>

        {/* Customer pages — with Navbar + Footer */}
        <Route element={<PublicLayout onServiceClick={handleServiceClick} />}>
          <Route path="/home" element={
            <CustomerOrPublicRoute auth={auth}>
              <Home onServiceClick={handleServiceClick} />
            </CustomerOrPublicRoute>
          } />
          <Route path="/services" element={
            <CustomerOrPublicRoute auth={auth}>
              <Services onServiceClick={handleServiceClick} />
            </CustomerOrPublicRoute>
          } />
          <Route path="/contact" element={
            <CustomerOrPublicRoute auth={auth}>
              <Contact />
            </CustomerOrPublicRoute>
          } />
          <Route path="/my-bookings" element={
            <CustomerProtectedRoute auth={auth}>
              <MyBookings />
            </CustomerProtectedRoute>
          } />
          <Route path="/profile" element={
            <CustomerProtectedRoute auth={auth}>
              <Profile />
            </CustomerProtectedRoute>
          } />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']} auth={auth}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Overview />} />
          <Route path="jobs" element={<AllJobs />} />
          <Route path="technicians" element={<AllTechnicians />} />
          <Route path="hire" element={<HireTechnician />} />
          <Route path="messages" element={<Messages />} />
          <Route path="revenue" element={<Revenue />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Technician */}
        <Route path="/technician/dashboard" element={
          <ProtectedRoute allowedRoles={['technician']} auth={auth}>
            <TechnicianPlaceholder />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <BookingModal
        isOpen={isBookingModalOpen}
        service={modalService}
        onClose={() => setIsBookingModalOpen(false)}
        onSuccess={() => {}}
      />

      <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
    </BrowserRouter>
  );
}

export default App;