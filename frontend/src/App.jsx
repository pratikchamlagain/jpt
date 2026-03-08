import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Customer Pages
import Landing from './pages/customer/Landing.jsx';
import Home from './pages/customer/Home.jsx';
import Services from './pages/customer/Services.jsx';
import MyBookings from './pages/customer/MyBookings.jsx';
import Contact from './pages/customer/Contact.jsx';
import Profile from './pages/customer/Profile.jsx';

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
    return {
      token,
      user,
      isLoggedIn: Boolean(token && user),
    };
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

const RootRoute = ({ onServiceClick, auth }) => {
  const liveUser = getStoredUser() || auth?.user;
  if (liveUser?.role && liveUser.role !== 'customer') {
    return <Navigate to={getRoleHome(liveUser.role)} replace />;
  }
  return <Home onServiceClick={onServiceClick} />;
};

const CustomerOrPublicRoute = ({ children, auth }) => {
  const liveUser = getStoredUser() || auth?.user;
  if (liveUser?.role && liveUser.role !== 'customer') {
    return <Navigate to={getRoleHome(liveUser.role)} replace />;
  }
  return children;
};

const SessionDebugBadge = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState({ role: 'none', hasToken: false });

  useEffect(() => {
    const sync = () => {
      const token = localStorage.getItem('token');
      const user = getStoredUser();
      setSession({ role: user?.role || 'none', hasToken: Boolean(token) });
    };

    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    window.addEventListener('auth-changed', sync);

    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
      window.removeEventListener('auth-changed', sync);
    };
  }, []);

  if (!import.meta.env.DEV) return null;

  const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-changed'));
    navigate('/', { replace: true });
  };

  return (
    <div className="fixed bottom-3 right-3 z-[9999] rounded-lg border border-black/15 bg-black/80 px-3 py-2 text-[11px] text-white shadow-lg backdrop-blur-sm">
      <p>
        role: <span className="font-semibold">{session.role}</span>
      </p>
      <p>
        token: <span className="font-semibold">{session.hasToken ? 'yes' : 'no'}</span>
      </p>
      <button
        type="button"
        onClick={clearSession}
        className="mt-2 w-full rounded bg-red-500/80 px-2 py-1 text-[10px] font-semibold text-white hover:bg-red-500"
      >
        Clear Session
      </button>
    </div>
  );
};

// ─── Technician Placeholder ───────────────────────────────────────────────────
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

// ─── Protected Route (Admin / Technician) ────────────────────────────────────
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

// ─── Customer Protected Route ─────────────────────────────────────────────────
const CustomerProtectedRoute = ({ children, auth }) => {
  const location = useLocation();
  const liveToken = localStorage.getItem('token') || auth?.token;
  const liveUser = getStoredUser() || auth?.user;

  if (!liveToken || !liveUser) return <Navigate to="/login" replace state={{ from: location }} />;
  if (liveUser.role !== 'customer') return <Navigate to={getRoleHome(liveUser.role)} replace />;

  return children;
};

// ─── Public Layout ────────────────────────────────────────────────────────────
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
        {/* ── Public Customer Routes ── */}
        <Route element={<PublicLayout onServiceClick={handleServiceClick} />}>
          <Route path="/" element={<RootRoute onServiceClick={handleServiceClick} auth={auth} />} />
          <Route
            path="/home"
            element={
              <CustomerOrPublicRoute auth={auth}>
                <Home onServiceClick={handleServiceClick} />
              </CustomerOrPublicRoute>
            }
          />
          <Route
            path="/services"
            element={
              <CustomerOrPublicRoute auth={auth}>
                <Services onServiceClick={handleServiceClick} />
              </CustomerOrPublicRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <CustomerOrPublicRoute auth={auth}>
                <Contact />
              </CustomerOrPublicRoute>
            }
          />

          {/* Protected customer routes */}
          <Route
            path="/my-bookings"
            element={
              <CustomerProtectedRoute auth={auth}>
                <MyBookings />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <CustomerProtectedRoute auth={auth}>
                <Profile />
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
            <ProtectedRoute allowedRoles={['admin']} auth={auth}>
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
            <ProtectedRoute allowedRoles={['technician']} auth={auth}>
              <TechnicianPlaceholder />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <BookingModal
        isOpen={isBookingModalOpen}
        service={modalService}
        onClose={() => setIsBookingModalOpen(false)}
        onSuccess={() => {}}
      />

      <Toaster position="top-right" toastOptions={{ duration: 2500 }} />
      <SessionDebugBadge />
    </BrowserRouter>
  );
}

export default App;