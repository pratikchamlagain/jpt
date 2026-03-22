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
