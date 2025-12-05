import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import HomePage from "./pages/index";
import Login from "./pages/login";
import Register from "./pages/register";
import ForgotPassword from "./pages/forgot-password";
import NewsDetail from "./pages/news/[id]";
import AuthorList from "./pages/author/index";
import AuthorSubmit from "./pages/author/submit";
import PaperDetail from "./pages/author/paper/[id]";
import PaperEdit from "./pages/author/paper/[id]/edit";
import ReviewerList from "./pages/reviewer/index";
import ReviewDetail from "./pages/reviewer/review/[id]";
import NewsPage from "./pages/news/index";
import OrganizerDashboard from "./pages/organizer/index";
import OrganizerPapers from "./pages/organizer/papers/index";
import OrganizerPaperDetail from "./pages/organizer/papers/[id]";
import AssignReviewerPage from "./pages/organizer/papers/[id]/assign";
import OrganizerMemberListPage from "./pages/organizer/reviewers";
import OrganizerMembersPage from "./pages/organizer/members";
import PublicSchedule from "./pages/schedule";
import OrganizerSchedule from "./pages/secretary/schedule";
import OrganizerInfo from "./pages/secretary/info";
import OrganizerDocuments from "./pages/secretary/documents";
import SecretaryDashboard from "./pages/secretary/index";
import ContactPage from "./pages/contact";
import SubmitGuide from "./pages/submit-guide";
import PublicTemplates from "./pages/templates";
import CriteriaPage from "./pages/criteria";
import AboutPage from "./pages/about";
import SpeakersPage from "./pages/speakers";
import DeadlinesPage from "./pages/deadlines";
import AdminDashboard from "./pages/admin/index";
import AdminUsers from "./pages/admin/users/index";
import AdminUserDetail from "./pages/admin/users/[id]";
import AdminSettings from "./pages/admin/settings";
import AdminTaxonomyPage from "./pages/admin/taxonomy";
import AdminNewsList from "./pages/admin/news/index";
import AdminNewsEdit from "./pages/admin/news/edit";
import AdminNewsPreview from "./pages/admin/news/preview";
import ProfilePage from "./pages/profile";
import NotificationsPage from "./pages/notifications";
import ResetPasswordPage from "./pages/reset-password";
import ChangePasswordPage from "./pages/change-password";
import OrganizerScheduleRequests from "./pages/organizer/schedule";
import PageLoader from "@/components/pageLoader";
import AppToastContainer from "@/components/appToast";
import RoleRoute from "@/components/guards/roleRoute";
import AuthRoute from "@/components/guards/authRoute";
import GuestRoute from "@/components/guards/guestRoute";

// wrapper để hiển thị loader khi đổi route
function AppRoutes() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 400); // giả delay 0.4s
    return () => clearTimeout(timer);
  }, [location]);

  return (
    <>
      {loading && <PageLoader />}
      <Routes>
        {/* Trang công cộng */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
        <Route path="/reset-password" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />
        <Route path="/profile" element={<AuthRoute><ProfilePage /></AuthRoute>} />
        <Route path="/change-password" element={<AuthRoute><ChangePasswordPage /></AuthRoute>} />
        <Route path="/notifications" element={<AuthRoute><NotificationsPage /></AuthRoute>} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/schedule" element={<PublicSchedule />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/submit-guide" element={<SubmitGuide />} />
        <Route path="/templates" element={<PublicTemplates />} />
        <Route path="/criteria" element={<CriteriaPage />} />
        <Route path="/speakers" element={<SpeakersPage />} />
        <Route path="/deadlines" element={<DeadlinesPage />} />

        {/* Trang tin tức */}
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/news" element={<NewsPage />} />

        {/* Trang tác giả (admin có tất cả quyền) */}
        <Route path="/author" element={<RoleRoute requireRole="author"><AuthorList /></RoleRoute>} />
        <Route path="/author/submit" element={<RoleRoute requireRole="author"><AuthorSubmit /></RoleRoute>} />
        <Route path="/author/paper/:id" element={<RoleRoute requireRole="author"><PaperDetail /></RoleRoute>} />
        <Route path="/author/paper/:id/edit" element={<RoleRoute requireRole="author"><PaperEdit /></RoleRoute>} />

        {/* Trang reviewer */}
        <Route path="/reviewer" element={<RoleRoute requireRole="reviewer"><ReviewerList /></RoleRoute>} />
        <Route path="/reviewer/review/:id" element={<RoleRoute requireRole="reviewer"><ReviewDetail /></RoleRoute>} />

        {/* Trang tổ chức */}
        <Route path="/organizer" element={<RoleRoute requireRole="organizer"><OrganizerDashboard /></RoleRoute>} />
        <Route path="/organizer/papers" element={<RoleRoute requireRole="organizer"><OrganizerPapers /></RoleRoute>} />
        <Route path="/organizer/papers/:id" element={<RoleRoute requireRole="organizer"><OrganizerPaperDetail /></RoleRoute>} />
        <Route path="/organizer/papers/:id/assign" element={<RoleRoute requireRole="organizer"><AssignReviewerPage /></RoleRoute>} />
        <Route path="/organizer/member-list" element={<RoleRoute requireRole="organizer"><OrganizerMemberListPage /></RoleRoute>} />
        <Route path="/organizer/members" element={<RoleRoute requireRole="organizer"><OrganizerMembersPage /></RoleRoute>} />
        <Route path="/organizer/schedule" element={<RoleRoute requireRole="organizer"><OrganizerScheduleRequests /></RoleRoute>} />

        {/* Trang thư ký */}
        <Route path="/secretary" element={<RoleRoute requireRole="secretary"><SecretaryDashboard /></RoleRoute>} />
        <Route path="/secretary/documents" element={<RoleRoute requireRole="secretary"><OrganizerDocuments /></RoleRoute>} />
        <Route path="/secretary/schedule" element={<RoleRoute requireRole="secretary"><OrganizerSchedule /></RoleRoute>} />
        <Route path="/secretary/info" element={<RoleRoute requireRole="secretary"><OrganizerInfo /></RoleRoute>} />
        <Route path="/secretary/news" element={<RoleRoute requireRole={["secretary","organizer","admin"]}><AdminNewsList /></RoleRoute>} />
        <Route path="/secretary/news/:id" element={<RoleRoute requireRole={["secretary","organizer","admin"]}><AdminNewsEdit /></RoleRoute>} />

        {/* Trang quản trị */}
        <Route path="/admin" element={<RoleRoute requireRole="admin"><AdminDashboard /></RoleRoute>} />
        <Route path="/admin/users" element={<RoleRoute requireRole="admin"><AdminUsers /></RoleRoute>} />
        <Route path="/admin/users/:id" element={<RoleRoute requireRole="admin"><AdminUserDetail /></RoleRoute>} />
        <Route path="/admin/settings" element={<RoleRoute requireRole="admin"><AdminSettings /></RoleRoute>} />
        <Route path="/admin/taxonomy" element={<RoleRoute requireRole="admin"><AdminTaxonomyPage /></RoleRoute>} />
        <Route path="/admin/news" element={<RoleRoute requireRole="admin"><AdminNewsList /></RoleRoute>} />
        <Route path="/admin/news/:id" element={<RoleRoute requireRole="admin"><AdminNewsEdit /></RoleRoute>} />
        <Route path="/admin/news/:id/preview" element={<RoleRoute requireRole="admin"><AdminNewsPreview /></RoleRoute>} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
      <AppToastContainer />
    </Router>
  );
}

export default App;
