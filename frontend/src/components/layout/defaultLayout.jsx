import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LayoutGrid, FileText, PlusCircle, User, Users, ClipboardList, CalendarDays, Info, FileBadge2, BarChart3, Settings, Menu, Bell } from "lucide-react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { api, API_BASE } from "@/lib/api";
import PrivateTopbar from "@/components/layout/privateTopbar";
import Sidebar from "@/components/layout/sidebar";
import CompleteNameModal from "@/components/completeNameModal";
import AppToastContainer from "@/components/appToast";


export default function DefaultLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false); // mobile drawer
  const [showCompleteName, setShowCompleteName] = useState(false);
  const [sidebarOpenDesktop, setSidebarOpenDesktop] = useState(() => {
    try {
      const v = localStorage.getItem("sidebarOpen");
      return v === null ? true : v !== "false";
    } catch { return true; }
  });

  useEffect(() => {
    let mounted = true;
    const params = new URLSearchParams(location.search);
    const previewRole = params.get("previewRole") || params.get("preview");
    if (previewRole && ["author", "reviewer", "organizer", "secretary", "admin"].includes(previewRole)) {
      if (mounted) {
        setUser({ roles: [previewRole], role: previewRole, username: `preview-${previewRole}` });
      }
      return () => { mounted = false; };
    }
    (async () => {
      try {
        const data = await api.session();
        if (mounted) setUser(data.user);
        // Enrich with profile details
        try {
          const me = await api.getMe();
          if (mounted && me?.user) setUser((prev) => ({
            ...prev,
            ...me.user,
            avatar: me.user.avatar ? (String(me.user.avatar).startsWith('http') ? me.user.avatar : `${API_BASE}${me.user.avatar}`) : prev?.avatar,
          }));
          if (mounted) {
            const u = me?.user;
            const need = u && u.provider === 'google' && (!u.firstName || !u.lastName);
            setShowCompleteName(Boolean(need));
          }
        } catch {}
      } catch {
        if (mounted) setUser(null);
      } finally {
      }
    })();
    return () => {
      mounted = false;
    };
  }, [location.pathname, location.search]);

  // Listen for profile updates to refresh user (avatar, name, ...)
  useEffect(() => {
    const onProfileUpdated = async () => {
      try {
        const me = await api.getMe();
        if (me?.user) setUser((prev) => ({
          ...prev,
          ...me.user,
          avatar: me.user.avatar ? (String(me.user.avatar).startsWith('http') ? me.user.avatar : `${API_BASE}${me.user.avatar}`) : prev?.avatar,
        }));
      } catch {}
    };
    window.addEventListener('profileUpdated', onProfileUpdated);
    return () => window.removeEventListener('profileUpdated', onProfileUpdated);
  }, []);

  const handleCompleteNameSave = async ({ firstName, lastName }) => {
    try {
      await api.updateMe({ firstName, lastName });
      window.dispatchEvent(new CustomEvent('profileUpdated'));
      setShowCompleteName(false);
    } catch (_) {}
  };

  const isManagementRoute = useMemo(() => {
    return ["/author", "/reviewer", "/organizer", "/secretary", "/admin", "/profile", "/notifications", "/change-password"].some((p) =>
      location.pathname.startsWith(p)
    );
  }, [location.pathname]);

  const role = (user?.roles && user.roles[0]) || user?.role || undefined;
  const isAdmin = role === "admin";

  const showSidebar = !!user && isManagementRoute;
  const showManagementHeader = showSidebar;

  const sections = useMemo(() => {
    const items = [];

    // Chỉ hiển thị mục theo vai trò riêng; Admin không hiện các mục này
    if (!isAdmin && role === "author") {
      items.push({
        title: "Tác giả",
        links: [
          { to: "/author", label: "Dashboard", icon: LayoutGrid },
          { to: "/author/submit", label: "Nộp bài", icon: PlusCircle },
        ],
      });
    }
    if (!isAdmin && role === "reviewer") {
      items.push({
        title: "Reviewer",
        links: [
          { to: "/reviewer", label: "Dashboard", icon: ClipboardList },
        ],
      });
    }
    if (!isAdmin && role === "organizer") {
      items.push({
        title: "Ban tổ chức",
        links: [
          { to: "/organizer", label: "Dashboard", icon: LayoutGrid },
          { to: "/organizer/papers", label: "Bài báo & phản biện", icon: FileText },
          { to: "/organizer/member-list", label: "Tiến độ công việc", icon: Users },
          { to: "/organizer/members", label: "Quản lý thành viên", icon: Users },
          { to: "/organizer/schedule", label: "Yêu cầu lịch trình", icon: CalendarDays },
        ],
      });
    }
    if (!isAdmin && role === "secretary") {
      items.push({
        title: "Ban thư ký",
        links: [
          { to: "/secretary", label: "Dashboard", icon: LayoutGrid },
          { to: "/secretary/schedule", label: "Lịch trình", icon: CalendarDays },
          { to: "/secretary/documents", label: "Giấy mời & CN", icon: FileBadge2 },
          { to: "/secretary/news", label: "Tin tức", icon: FileText },
        ],
      });
    }
    if (isAdmin) {
      items.push({
        title: "Quản trị",
        links: [
          { to: "/admin", label: "Dashboard", icon: LayoutGrid },
          { to: "/admin/users", label: "Người dùng", icon: Users },
          { to: "/admin/news", label: "Tin tức", icon: FileText },
          { to: "/admin/taxonomy", label: "Tổ chức & Ngành", icon: Info },
          { to: "/admin/settings", label: "Cài đặt hệ thống", icon: Settings },
        ],
      });
    }
    return items;
  }, [role, isAdmin]);

  const showHeaderFooter = !isManagementRoute; // chỉ hiện header/footer ở trang public
  const asideTopClass = (showHeaderFooter || showManagementHeader) ? "top-16" : "top-0";
  const contentMinH = (showHeaderFooter || showManagementHeader) ? "min-h-[calc(100vh-64px)]" : "min-h-screen";

  // page title no longer displayed in PrivateTopbar

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {}
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex flex-col">
      {showHeaderFooter && <Navbar />}

      <div className="flex-1 relative">
        {showManagementHeader && (
          <CompleteNameModal
            open={showCompleteName}
            defaultFirst={user?.firstName}
            defaultLast={user?.lastName}
            onSave={handleCompleteNameSave}
            onClose={() => setShowCompleteName(false)}
          />
        )}
        {showManagementHeader && (
          <PrivateTopbar user={user} role={role} onLogout={handleLogout} />
        )}
        {showSidebar && (
          <>
            {/* Sidebar (desktop) with slide transition */}
            <aside className={`fixed ${asideTopClass} bottom-0 left-0 ${sidebarOpenDesktop ? 'w-64' : 'w-16'} border-r bg-white z-30 hidden md:block transition-all duration-300`}>
              <Sidebar
                sections={sections}
                currentPath={location.pathname}
                sidebarOpen={sidebarOpenDesktop}
                onToggleSidebar={() => {
                  const next = !sidebarOpenDesktop;
                  setSidebarOpenDesktop(next);
                  try { localStorage.setItem('sidebarOpen', String(next)); } catch {}
                }}
              />
            </aside>

            {/* Mobile sidebar */}
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden fixed bottom-5 right-5 z-40 bg-puerto-rico-600 text-white rounded-full w-12 h-12 shadow-lg"
              aria-label="Toggle menu"
            >
              <Menu className="w-6 h-6 mx-auto" />
            </button>
            {open && (
              <div className="md:hidden fixed inset-0 z-40 bg-black/30" onClick={() => setOpen(false)} />
            )}
            <aside className={`md:hidden fixed ${asideTopClass} bottom-0 left-0 w-72 border-r bg-white z-50 transform transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
              <Sidebar sections={sections} currentPath={location.pathname} sidebarOpen={true} onToggleSidebar={() => setOpen(false)} />
            </aside>
          </>
        )}

        {/* Content area */}
        <main
          className={`${contentMinH} transition-all duration-300 ${showSidebar ? (sidebarOpenDesktop ? "md:ml-64" : "md:ml-16") : ""} ${showSidebar ? "bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50" : ""}`}
        >
          {children}
        </main>

        {/* Global toast notifications */}
        <AppToastContainer />
      </div>

      {showHeaderFooter && <Footer />}
    </div>
  );
}
