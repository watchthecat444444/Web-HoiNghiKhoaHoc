import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  UserCheck,
  UserCog,
  Settings,
  User,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList,
} from "recharts";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

  const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7f7f", "#34d399"];
  const STATUS_COLORS = ["#60a5fa", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#14b8a6", "#9ca3af"];

const AdminDashboard = () => {
  const [quick, setQuick] = useState({
    deadlineSubmit: "",
    deadlineReview: "",
  });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [usersByRole, setUsersByRole] = useState(null);
  const [papersByStatus, setPapersByStatus] = useState(null);
  const [topics, setTopics] = useState([]);

  const onChange = (e) => setQuick({ ...quick, [e.target.name]: e.target.value });
  const onSave = () => {
    console.log("Quick settings saved", quick);
    showToast({ type: "success", message: "Đã lưu cấu hình nhanh" });
  };
  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const [roles, pStatus, pTopics, settings] = await Promise.all([
          api.statsUsersByRole(),
          api.statsPapersByStatus(),
          api.statsPapersByTopic(),
          api.getSettings(),
        ]);
        setUsersByRole(roles || {});
        setPapersByStatus(pStatus || {});
        setTopics(Array.isArray(pTopics) ? pTopics : []);
        setQuick({
          deadlineSubmit: settings.deadlineSubmit ? new Date(settings.deadlineSubmit).toISOString().slice(0,10) : "",
          deadlineReview: settings.deadlineReview ? new Date(settings.deadlineReview).toISOString().slice(0,10) : "",
        });
      } catch (e) {
        setErr(e?.message || "Không tải được thống kê");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const roleStats = useMemo(() => {
    const a = usersByRole || {};
    return [
      { name: "Tác giả", value: a.author || 0 },
      { name: "Reviewer", value: a.reviewer || 0 },
      { name: "Ban thư ký", value: a.secretary || 0 },
      { name: "Ban tổ chức", value: a.organizer || 0 },
      { name: "Admin", value: a.admin || 0 },
    ];
  }, [usersByRole]);

  const statusStats = useMemo(() => {
    const m = papersByStatus || {};
    // Preserve a helpful order
    const order = ["submitted", "under_review", "accepted", "rejected", "camera_ready", "scheduled", "unknown"];
    const entries = Object.entries(m).map(([k, v]) => ({ name: k || "unknown", value: v || 0 }));
    entries.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    return entries;
  }, [papersByStatus]);

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Bảng điều khiển Admin</h1>
        {err && (
          <div className="mb-4 p-2 rounded bg-red-50 text-red-700 text-sm">{err}</div>
        )}

        {/* Thống kê nhanh (UI như ảnh) */}
        <div className="grid md:grid-cols-5 gap-6 mb-10">
          <Card className="rounded-2xl border border-gray-100 shadow-sm">
            <CardHeader className="pb-1">
              <CardTitle className="text-lg">Tác giả</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between py-4">
              <Users className="w-10 h-10 text-puerto-rico-600" />
              <span className="text-2xl font-bold">{roleStats[0]?.value ?? 0}</span>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-gray-100 shadow-sm">
            <CardHeader className="pb-1">
              <CardTitle className="text-lg">Reviewer</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between py-4">
              <UserCheck className="w-10 h-10 text-green-500" />
              <span className="text-2xl font-bold">{roleStats[1]?.value ?? 0}</span>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-gray-100 shadow-sm">
            <CardHeader className="pb-1">
              <CardTitle className="text-lg">Ban thư ký</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between py-4">
              <User className="w-10 h-10 text-blue-500" />
              <span className="text-2xl font-bold">{roleStats[2]?.value ?? 0}</span>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-gray-100 shadow-sm">
            <CardHeader className="pb-1">
              <CardTitle className="text-lg">Ban tổ chức</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between py-4">
              <UserCog className="w-10 h-10 text-yellow-500" />
              <span className="text-2xl font-bold">{roleStats[3]?.value ?? 0}</span>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-gray-100 shadow-sm">
            <CardHeader className="pb-1">
              <CardTitle className="text-lg">Admin</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between py-4">
              <Settings className="w-10 h-10 text-red-500" />
              <span className="text-2xl font-bold">{roleStats[4]?.value ?? 0}</span>
            </CardContent>
          </Card>
        </div>

        {/* Biểu đồ phân bổ */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Phân bổ người dùng theo vai trò</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={roleStats}
                  nameKey="name"
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {roleStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, _n, p) => [v, p?.name]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bài báo theo trạng thái */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Bài báo theo trạng thái</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusStats}
                  nameKey="name"
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusStats.map((entry, index) => (
                    <Cell key={`s-cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, _n, p) => [v, p?.name]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bài báo theo chủ đề */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Bài báo theo chủ đề</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={topics} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="topic" angle={-25} textAnchor="end" interval={0} height={60} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#34d399">
                  <LabelList dataKey="count" position="top" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cấu hình nhanh */}
        <Card>
          <CardHeader>
            <CardTitle>Cấu hình nhanh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Hạn nộp bài</label>
                <input type="date" name="deadlineSubmit" value={quick.deadlineSubmit} onChange={onChange} className="w-full border rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Hạn phản biện</label>
                <input type="date" name="deadlineReview" value={quick.deadlineReview} onChange={onChange} className="w-full border rounded-lg px-3 py-2" />
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <Button onClick={onSave}>Lưu</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default AdminDashboard;
