<<<<<<< HEAD
import { useState, useEffect, useCallback } from "react";
import { useAuth }          from "./context/AuthContext";
import { useToast }         from "./hooks/useToast";
import { notifAPI, chatAPI, jobAPI } from "./services/api";
import { getSocket }        from "./services/socket";

import Header             from "./components/Header";
import BottomNav          from "./components/BottomNav";
import MonthCard          from "./components/MonthCard";
import Toast              from "./components/Toast";
import NotificationPanel  from "./components/NotificationPanel";
import LogoutModal        from "./components/modals/LogoutModal";

import LoginPage    from "./pages/LoginPage";
import JobsPage     from "./pages/JobsPage";
import ChatListPage from "./pages/ChatListPage";
import ChatPage     from "./pages/ChatPage";
import EarningsPage from "./pages/EarningsPage";
import ProfilePage  from "./pages/ProfilePage";

export default function App() {
  const { user, logout } = useAuth();
  const loggedIn = !!user;

  const [screen,      setScreen]      = useState("jobs");
  const [modal,       setModal]       = useState(null);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [notifications,setNotifications] = useState([]);
  const [notifsLoading,setNotifsLoading] = useState(false);
  const [chatJob,     setChatJob]     = useState(null);
  const [chatUnread,  setChatUnread]  = useState(0);
  const [thisMonth,   setThisMonth]   = useState(0);


  const { message: toastMsg, show: showToast } = useToast();



  // ── Load notifications ────────────────────────────────────────────────
  const loadNotifications = useCallback(async () => {
    if (!loggedIn) return;
    setNotifsLoading(true);
    try {
      const res = await notifAPI.getAll();
      setNotifications(res.data.data);
    } catch {} finally { setNotifsLoading(false); }
  }, [loggedIn]);

  // ── Poll unread chat count ─────────────────────────────────────────────
  const pollChatUnread = useCallback(async () => {
    if (!loggedIn) return;
    try {
      const res = await chatAPI.getUnreadCount();
      setChatUnread(res.data.data.count);
    } catch {}
  }, [loggedIn]);

  useEffect(() => {
    if (!loggedIn) return;
    loadNotifications();
    pollChatUnread();
    const t1 = setInterval(loadNotifications, 30000);
    const t2 = setInterval(pollChatUnread,    10000);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, [loggedIn, loadNotifications, pollChatUnread]);

  // ── Real-time notifications via Socket ───────────────────────────────
  useEffect(() => {
    if (!loggedIn) return;
    const socket = getSocket();
    if (!socket) return;
    const handler = (notif) => {
      setNotifications(p => [notif, ...p]);
      showToast(`🔔 ${notif.title}`);
    };
    socket.on("notification:new", handler);
    return () => socket.off("notification:new", handler);
  }, [loggedIn, showToast]);

  // ── Navigation ────────────────────────────────────────────────────────
  const goTo = (s) => {
    setScreen(s);
    setNotifOpen(false);
    if (s !== "chat") setChatJob(null);
  };

  const openChat = (job) => {
    setChatJob(job);
    setScreen("chat");
    setNotifOpen(false);
  };

  const closeChat = () => {
    setChatJob(null);
    setScreen("chat");   // back to chat list
    pollChatUnread();
  };

  // ── Notifications actions ─────────────────────────────────────────────
  const handleMarkAllRead = async () => {
    try {
      await notifAPI.markAllRead();
      setNotifications(p => p.map(n => ({ ...n, read: true })));
    } catch {}
  };

  const handleDeleteNotif = async (id) => {
    try {
      await notifAPI.delete(id);
      setNotifications(p => p.filter(n => (n._id||n.id) !== id));
    } catch {}
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Fetch earnings data for global points display (optional, but requested on MonthCard)
  useEffect(() => {
    if (!loggedIn) return;
    jobAPI.getEarnings().then(res => {
      setThisMonth(res.data.data.thisMonth);
    }).catch(()=>{});
  }, [loggedIn, screen]); // Re-fetch when screen changes to stay somewhat updated

  // ── NOT logged in (Bypass enabled) ──────────────────────────────────
  // if (!user) ...

  // ── Show chat page (full screen, no header/nav) ───────────────────────
  if (screen === "chat" && chatJob) {
    return (
      <div id="fixly-root" className="h-dvh flex flex-col overflow-hidden bg-app-gradient">
        <ChatPage job={chatJob} onBack={closeChat}/>
        <Toast message={toastMsg}/>
      </div>
    );
  }

  return (
    <div id="fixly-root" className="h-dvh flex flex-col overflow-hidden bg-app-gradient">

      {/* Header */}
      <Header
        user={user}
        unreadCount={unreadCount}
        onNotif={() => setNotifOpen(o => !o)}
        onLogout={() => setModal("logout")}
        onAvatarClick={() => goTo("profile")}
      />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pt-4 pb-2">

        {/* Month earnings banner — shown on jobs + earnings screens */}
        {(screen === "jobs" || screen === "earnings") && (
          <MonthCard amount={thisMonth}/>
        )}

        {screen === "jobs" && (
          <JobsPage onOpenChat={openChat} showToast={showToast}/>
        )}
        {screen === "chat" && !chatJob && (
          <ChatListPage onOpenChat={openChat}/>
        )}
        {screen === "earnings" && (
          <EarningsPage/>
        )}
        {screen === "profile" && (
          <ProfilePage showToast={showToast}/>
        )}
      </div>

      {/* Bottom nav */}
      <BottomNav active={screen} onChange={goTo} chatUnread={chatUnread}/>

      {/* Logout modal */}
      {modal === "logout" && (
        <LogoutModal onConfirm={() => { logout(); setModal(null); }} onClose={() => setModal(null)}/>
      )}

      {/* Notifications panel */}
      {notifOpen && (
        <NotificationPanel
          notifications={notifications}
          loading={notifsLoading}
          onClose={() => setNotifOpen(false)}
          onMarkAll={handleMarkAllRead}
          onDelete={handleDeleteNotif}
        />
      )}

      <Toast message={toastMsg}/>
    </div>
  );
}
=======
import { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter, Navigate, Outlet, Route, Routes,
  useLocation, useNavigate,
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Wrench } from 'lucide-react';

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
  return '/';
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

// RootRoute is removed as the path "/" is now handled inside PublicLayout
const RootRoute = ({ auth }) => {
  const liveUser = getStoredUser() || auth?.user;
  if (liveUser?.role) return <Navigate to={getRoleHome(liveUser.role)} replace />;
  return <Navigate to="/" replace />;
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
        <div className="flex justify-center mb-4">
          <Wrench className="w-16 h-16 text-white" />
        </div>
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
        {/* Route path="/" element={<RootRoute auth={auth} />} /> */}

        {/* Redirect /home to / */}
        <Route path="/home" element={<Navigate to="/" replace />} />

        {/* Customer pages — with Navbar + Footer */}
        <Route element={<PublicLayout onServiceClick={handleServiceClick} />}>
          <Route path="/" element={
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
>>>>>>> origin/main
