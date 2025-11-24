import React, { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import logoFull from "@/assets/logo-full.png";
import { api, API_BASE } from "@/lib/api";
import { routeForUser } from "@/lib/auth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [acctOpen, setAcctOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.session();
        if (mounted) setUser(data.user || null);
        // Enrich with profile for proper name/avatar (avoid using email)
        try {
          const me = await api.getMe();
          if (mounted && me?.user) setUser((prev) => ({
            ...prev,
            ...me.user,
            avatar: me.user.avatar ? (String(me.user.avatar).startsWith('http') ? me.user.avatar : `${API_BASE}${me.user.avatar}`) : prev?.avatar,
          }));
        } catch {}
      } catch {
        if (mounted) setUser(null);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Desktop dropdown state
  const [openConf, setOpenConf] = useState(false);
  const [openAuthor, setOpenAuthor] = useState(false);
  const confTimer = useRef(null);
  const authorTimer = useRef(null);

  return (
    <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <img
              src={logoFull}
              alt="Hội Nghị Khoa Học 2025"
              className="h-10 w-auto"
            />
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Hội Nghị Khoa Học 2025
              </h1>
              <p className="text-sm text-gray-600">Công nghệ & Đổi mới</p>
            </div>
          </Link>

          {/* Menu desktop */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-puerto-rico-600 transition-colors">Trang chủ</Link>
            <div
              className="relative"
              onMouseEnter={() => { if (confTimer.current) clearTimeout(confTimer.current); setOpenConf(true); }}
              onMouseLeave={() => { if (confTimer.current) clearTimeout(confTimer.current); confTimer.current = setTimeout(() => setOpenConf(false), 150); }}
            >
              <button className="inline-flex items-center gap-1 text-gray-700 hover:text-puerto-rico-600">
                Hội nghị <ChevronDown className="w-4 h-4" />
              </button>
              {openConf && (
                <div
                  className="absolute left-0 top-full w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-40"
                  onMouseEnter={() => { if (confTimer.current) clearTimeout(confTimer.current); setOpenConf(true); }}
                  onMouseLeave={() => { if (confTimer.current) clearTimeout(confTimer.current); confTimer.current = setTimeout(() => setOpenConf(false), 150); }}
                >
                  <Link to="/about" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Giới thiệu</Link>
                  <Link to="/schedule" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Lịch trình</Link>
                  <Link to="/speakers" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Diễn giả</Link>
                  <Link to="/contact" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Địa điểm</Link>
                </div>
              )}
            </div>
            <Link to="/news" className="text-gray-700 hover:text-puerto-rico-600 transition-colors">Tin tức</Link>
            <div
              className="relative"
              onMouseEnter={() => { if (authorTimer.current) clearTimeout(authorTimer.current); setOpenAuthor(true); }}
              onMouseLeave={() => { if (authorTimer.current) clearTimeout(authorTimer.current); authorTimer.current = setTimeout(() => setOpenAuthor(false), 150); }}
            >
              <button className="inline-flex items-center gap-1 text-gray-700 hover:text-puerto-rico-600">
                Tác giả <ChevronDown className="w-4 h-4" />
              </button>
              {openAuthor && (
                <div
                  className="absolute left-0 top-full w-64 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-40"
                  onMouseEnter={() => { if (authorTimer.current) clearTimeout(authorTimer.current); setOpenAuthor(true); }}
                  onMouseLeave={() => { if (authorTimer.current) clearTimeout(authorTimer.current); authorTimer.current = setTimeout(() => setOpenAuthor(false), 150); }}
                >
                  <Link to="/submit-guide" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Hướng dẫn nộp bài</Link>
                  <Link to="/templates" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Template</Link>
                  <Link to="/criteria" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Tiêu chí đánh giá</Link>
                  <Link to="/deadlines" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Hạn nộp bài</Link>
                </div>
              )}
            </div>
            <Link to="/contact" className="text-gray-700 hover:text-puerto-rico-600 transition-colors">Liên hệ</Link>
          </nav>

          {/* Menu mobile toggle */}
          <button
            className="md:hidden text-gray-700"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Actions desktop */}
          <div className="hidden md:flex items-center space-x-4 relative">
            {!user ? (
              <>
                <Link to="/login">
                  <Button>Đăng nhập</Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline">Đăng ký</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to={routeForUser(user)}>
                  <Button variant="outline">Bảng điều khiển</Button>
                </Link>
                <div className="relative">
                  <button
                    className="flex items-center gap-2 px-3 h-10 rounded-md border text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setAcctOpen((v) => !v)}
                  >
                    <Avatar className="h-8 w-8">
                      {(() => {
                        const displayName = [user?.lastName, user?.firstName].filter(Boolean).join(" ") || user?.username || "user";
                        const initial = displayName.trim().charAt(0).toUpperCase() || "?";
                        return (
                          <>
                            <AvatarImage src={user?.avatar} alt={displayName} />
                            <AvatarFallback className="bg-puerto-rico-100 text-puerto-rico-700 text-sm font-medium">
                              {initial}
                            </AvatarFallback>
                          </>
                        );
                      })()}
                    </Avatar>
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
                      <button
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        onClick={async () => { try { await api.logout(); } catch {} setUser(null); navigate("/login"); }}
                      >
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <nav className="flex flex-col space-y-2 p-4">
            <Link to="/" className="text-gray-700 hover:text-puerto-rico-600" onClick={() => setOpen(false)}>Trang chủ</Link>
            {/* Mobile collapsible: Hội nghị */}
            <details className="group">
              <summary className="cursor-pointer list-none text-gray-700 hover:text-puerto-rico-600 flex items-center justify-between">
                <span>Hội nghị</span>
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 ml-3 flex flex-col space-y-2">
                <Link to="/about" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Giới thiệu</Link>
                <Link to="/schedule" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Lịch trình</Link>
                <Link to="/speakers" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Diễn giả</Link>
                <Link to="/contact" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Địa điểm</Link>
              </div>
            </details>
            <Link to="/news" className="text-gray-700 hover:text-puerto-rico-600" onClick={() => setOpen(false)}>Tin tức</Link>
            {/* Mobile collapsible: Tác giả */}
            <details className="group">
              <summary className="cursor-pointer list-none text-gray-700 hover:text-puerto-rico-600 flex items-center justify-between">
                <span>Tác giả</span>
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 ml-3 flex flex-col space-y-2">
                <Link to="/submit-guide" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Hướng dẫn nộp bài</Link>
                <Link to="/templates" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Template</Link>
                <Link to="/criteria" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Tiêu chí đánh giá</Link>
                <Link to="/deadlines" onClick={() => setOpen(false)} className="text-gray-700 hover:text-puerto-rico-600">Hạn nộp bài</Link>
              </div>
            </details>
            <Link to="/contact" className="text-gray-700 hover:text-puerto-rico-600" onClick={() => setOpen(false)}>Liên hệ</Link>
            {!user ? (
              <>
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button className="mt-4 w-full">Đăng nhập</Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Đăng ký</Button>
                </Link>
              </>
            ) : (
              <>
                <Link to={routeForUser(user)} onClick={() => setOpen(false)}>
                  <Button className="mt-4 w-full" variant="outline">Bảng điều khiển</Button>
                </Link>
                <Link to="/profile" onClick={() => setOpen(false)} className="text-left">
                  <Button variant="ghost" className="w-full">Hồ sơ</Button>
                </Link>
                <Link to="/change-password" onClick={() => setOpen(false)} className="text-left">
                  <Button variant="ghost" className="w-full">Đổi mật khẩu</Button>
                </Link>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={async () => { try { await api.logout(); } catch {} setUser(null); setOpen(false); navigate("/login"); }}
                >
                  Đăng xuất
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
