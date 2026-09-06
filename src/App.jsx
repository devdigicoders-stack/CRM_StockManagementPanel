import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import DashboardLayout from "./components/DashboardLayout";
import { Toaster, toast } from "sonner";
import { sidebarNavigation, nonSidebarRoutes } from "./route/SidebarRoute";
import { requestFCMToken, messaging, onMessage } from "./firebase";
import axios from "axios";

const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
      <p className="mt-4 text-xs font-medium text-slate-400">Loading Stock Management System...</p>
    </div>
  </div>
);

function NotificationBanner({ onAllow, onDeny }) {
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[9999] w-[90%] max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-4 flex items-start gap-3 text-slate-100">
      <div className="text-2xl">🔔</div>
      <div className="flex-1">
        <p className="text-sm font-bold">Enable Notifications</p>
        <p className="text-xs text-slate-400 mt-0.5">Reminders aur stock updates alerts ke liye notifications on karo.</p>
        <div className="flex gap-2 mt-3">
          <button onClick={onAllow}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition cursor-pointer">
            Allow
          </button>
          <button onClick={onDeny}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-400 hover:bg-slate-700 transition cursor-pointer">
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const { isLoggedIn, loading, user, logout, token } = useAuth();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (Notification.permission === "default") {
      setShowBanner(true);
    } else if (Notification.permission === "denied") {
      toast.warning("Notifications blocked hain. Browser settings se on karo.", { duration: 6000 });
    }
  }, [isLoggedIn]);

  const handleAllow = async () => {
    setShowBanner(false);
    const fcmToken = await requestFCMToken();
    if (fcmToken) {
      try {
        const baseUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
        await axios.post(
          `${baseUrl}/auth/fcm-token`,
          { fcmToken },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Notifications enabled!");
      } catch (err) {
        console.error("Save FCM Token failed:", err);
      }
    } else {
      toast.error("Notification permission denied.");
    }
  };

  const handleDeny = () => setShowBanner(false);

  // ✅ Foreground FCM notification listener
  useEffect(() => {
    if (!isLoggedIn) return;

    console.log("🔔 FCM onMessage listener lagaya gaya");

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("🔔 Message received in foreground:", payload);
      const { title, body } = payload.notification || {};
      toast.info(
        <div className="flex flex-col gap-1 text-slate-100">
          <p className="font-bold text-sm">{title || "New Notification"}</p>
          <p className="text-xs text-slate-400">{body || ""}</p>
        </div>,
        { duration: 8000 }
      );
      window.dispatchEvent(new Event("new-notification"));
    });

    return () => unsubscribe();
  }, [isLoggedIn]);

  if (loading) return <LoadingSpinner />;

  // Force logout if user is not authorized for Stock panel
  if (!loading && user && !["stock", "superAdmin", "admin"].includes(user.role)) {
    logout();
    return <Navigate to="/login" replace />;
  }

  const allRoutes = [
    ...sidebarNavigation.flatMap((group) => group.items),
    ...nonSidebarRoutes,
  ];

  return (
    <Router>
      <Toaster position="top-right" theme="dark" richColors />
      {showBanner && <NotificationBanner onAllow={handleAllow} onDeny={handleDeny} />}
      <Routes>
        {/* Public Login Route */}
        <Route
          path="/login"
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login />}
        />

        {/* Protected Stock Routes */}
        {isLoggedIn ? (
          <Route element={<DashboardLayout />}>
            {allRoutes.map(({ path, component: Component }) => (
              <Route
                key={path}
                path={path}
                element={
                  <Suspense fallback={<LoadingSpinner />}>
                    <Component />
                  </Suspense>
                }
              />
            ))}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        ) : (
          <Route path="*" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;
