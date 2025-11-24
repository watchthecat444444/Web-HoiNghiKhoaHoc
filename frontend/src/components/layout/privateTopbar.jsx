import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bell, LogOut, ChevronDown, Trash2 } from "lucide-react";
import logoFull from "@/assets/logo-full.png";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { api } from "@/lib/api";

export default function PrivateTopbar({ user, role, onLogout }) {
  const [acctOpen, setAcctOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const navigate = useNavigate();
  const displayName = (user?.firstName || user?.username || "bạn").toString();
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) {
        setNotifications([]);
        return;
      }
      try {
        setLoadingNotifs(true);
        const data = await api.notifications();
        if (!cancelled) setNotifications(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setNotifications([]);
      } finally {
        if (!cancelled) setLoadingNotifs(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleNotificationClick = async (notification) => {
    const id = notification.id;
    const data = notification.data || {};

    // Optimistic mark as read
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.notificationMarkRead(id);
    } catch {
      // ignore errors, optimistic update
    }

    // Navigate depending on notification type + role
    if (data.kind === "news") {
      let target = "/news";
      if (role === "admin") {
        target = "/admin/news";
      } else if (role === "secretary" || role === "organizer") {
        target = "/secretary/news";
      }
      setNotifOpen(false);
      navigate(target);
    }
  };

  return (
    <div className="sticky top-0 z-40 bg-white border-b h-16 flex items-center px-4 md:px-6 justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <Link to="/" className="flex items-center gap-2 hover:opacity-90" title="Về trang chủ">
          <img src={logoFull} alt="Hội Nghị Khoa Học 2025" className="h-8 w-auto" />
          <span className="hidden sm:inline text-sm md:text-base font-semibold text-gray-900 truncate">Hội Nghị Khoa Học 2025</span>
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center border rounded-lg px-3 h-10 text-sm text-gray-600">
          <Search className="w-4 h-4 mr-2 text-gray-400" />
          <input className="outline-none placeholder:text-gray-400" placeholder="Tìm kiếm..." />
        </div>
        <div className="relative">
          <button
            type="button"
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-50"
            onClick={() => setNotifOpen((v) => !v)}
          >
            <Bell className="w-5 h-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-h-96 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50">
              <div className="px-4 pb-2 border-b flex items-center justify-between">
                <span className="text-sm font-semibold">Thông báo</span>
                {unreadCount > 0 && (
                  <span className="text-xs text-gray-500">{unreadCount} chưa đọc</span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {loadingNotifs ? (
                  <div className="px-4 py-3 text-sm text-gray-500">Đang tải...</div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-500">Không có thông báo.</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`w-full px-4 py-2 text-sm hover:bg-gray-50 flex items-start justify-between gap-2 ${
                        !n.read ? "bg-puerto-rico-50" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleNotificationClick(n)}
                        className="flex-1 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-gray-800 truncate">
                            {n.message}
                          </span>
                          {!n.read && (
                            <span className="ml-2 inline-block w-2 h-2 rounded-full bg-puerto-rico-500" />
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            await api.notificationDelete(n.id);
                          } catch {
                            // ignore
                          }
                          setNotifications((prev) => prev.filter((x) => x.id !== n.id));
                        }}
                        className="mt-1 inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-gray-100 text-gray-400 hover:text-red-500 shrink-0"
                        title="Xoá thông báo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <div className="mt-1 border-t">
                <Link
                  to="/notifications"
                  className="block px-4 py-2 text-xs text-puerto-rico-600 hover:bg-gray-50 text-right"
                  onClick={() => setNotifOpen(false)}
                >
                  Xem tất cả
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            className="flex items-center gap-2 px-3 h-10 rounded-md border text-sm text-gray-700 hover:bg-gray-50"
            onClick={() => setAcctOpen((v) => !v)}
          >
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar} alt={displayName} />
              <AvatarFallback className="bg-puerto-rico-100 text-puerto-rico-700 text-sm font-medium">
                {initial}
              </AvatarFallback>
            </Avatar>
            <span className="hidden sm:inline text-gray-900 font-medium">
              {`Chào ${displayName}!`}
            </span>
            <span className="text-xs text-gray-500 hidden md:inline">{role || "member"}</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          {acctOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50">
              <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setAcctOpen(false)}>
                Hồ sơ
              </Link>
              <Link to="/change-password" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setAcctOpen(false)}>
                Đổi mật khẩu
              </Link>
              <div className="my-1 border-t" />
              <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={onLogout}>
                <LogOut className="w-4 h-4" /> Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
