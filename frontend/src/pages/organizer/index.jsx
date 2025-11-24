import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  FileText,
  CheckCircle2,
  Clock,
  BarChart3,
  CalendarDays,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";

const STATUS_COLORS = [
  "#60a5fa",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
];

const OrganizerDashboard = () => {
  const [usersByRole, setUsersByRole] = useState(null);
  const [papersByStatus, setPapersByStatus] = useState(null);
  const [topics, setTopics] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        const [roles, pStatus, pTopics] = await Promise.all([
          api.statsUsersByRole(),
          api.statsPapersByStatus(),
          api.statsPapersByTopic(),
        ]);
        setUsersByRole(roles || {});
        setPapersByStatus(pStatus || {});
        setTopics(Array.isArray(pTopics) ? pTopics : []);
      } catch (e) {
        setErr(e?.message || "Không tải được thống kê");
      }
    })();
  }, []);

  const totalPapers = useMemo(() => {
    const m = papersByStatus || {};
    return Object.values(m).reduce((sum, v) => sum + (v || 0), 0);
  }, [papersByStatus]);

  const acceptedCount = papersByStatus?.accepted || 0;
  const underProcess =
    (papersByStatus?.pending || 0) +
    (papersByStatus?.under_review || 0) +
    (papersByStatus?.revision_requested || 0);
  const rejectedCount = papersByStatus?.rejected || 0;
  const reviewersCount = usersByRole?.reviewer || 0;

  const paperStatusData = useMemo(
    () => [
      { name: "Chờ xử lý", value: papersByStatus?.pending || 0 },
      { name: "Đang phản biện", value: papersByStatus?.under_review || 0 },
      { name: "Yêu cầu sửa", value: papersByStatus?.revision_requested || 0 },
      { name: "Chấp nhận", value: papersByStatus?.accepted || 0 },
      { name: "Từ chối", value: papersByStatus?.rejected || 0 },
    ],
    [papersByStatus]
  );

  const paperStatusDataForChart = useMemo(
    () => paperStatusData.filter((item) => item.value > 0),
    [paperStatusData]
  );

  return (
    <DefaultLayout>
      <div className="max-w-7xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-6">Dashboard Ban tổ chức</h1>
        {err && (
          <div className="mb-4 p-2 rounded bg-red-50 text-red-700 text-sm">
            {err}
          </div>
        )}

        {/* Thống kê nhanh */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <Card className="shadow-sm border">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm text-gray-500">Tổng số bài báo</p>
                <p className="text-2xl font-bold">{totalPapers}</p>
              </div>
              <FileText className="w-10 h-10 text-puerto-rico-600" />
            </CardContent>
          </Card>

          <Card className="shadow-sm border">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm text-gray-500">Đang xử lý / phản biện</p>
                <p className="text-2xl font-bold">{underProcess}</p>
              </div>
              <Clock className="w-10 h-10 text-amber-500" />
            </CardContent>
          </Card>

          <Card className="shadow-sm border">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm text-gray-500">Đã chấp nhận</p>
                <p className="text-2xl font-bold">{acceptedCount}</p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </CardContent>
          </Card>

          <Card className="shadow-sm border">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm text-gray-500">Số Reviewer</p>
                <p className="text-2xl font-bold">{reviewersCount}</p>
              </div>
              <Users className="w-10 h-10 text-purple-600" />
            </CardContent>
          </Card>
        </div>

        {/* Biểu đồ trạng thái + điều hướng nhanh */}
        <div className="grid grid-cols-1 md:grid-cols-8 gap-6 mb-10">
          <Card className="shadow-sm border md:col-span-5">
            <CardHeader>
              <CardTitle>Trạng thái xử lý bài báo</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={paperStatusDataForChart}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={110}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {paperStatusData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[index % STATUS_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-4 space-y-1 text-sm">
                {paperStatusData.map((s, i) => (
                  <li key={i} className="flex items-center space-x-2">
                    <span
                      className="inline-block w-3 h-3 rounded"
                      style={{
                        backgroundColor:
                          STATUS_COLORS[i % STATUS_COLORS.length],
                      }}
                    />
                    <span>
                      {s.name}: {s.value}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Điều phối nhanh */}
          <Card className="shadow-sm border md:col-span-3">
            <CardHeader>
              <CardTitle>Điều phối nhanh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to="/organizer/papers">
                  <FileText className="w-4 h-4 mr-2" />
                  Quản lý & phân công bài báo
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to="/organizer/member-list">
                  <Users className="w-4 h-4 mr-2" />
                  Tiến độ công việc thành viên
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link to="/secretary/schedule">
                  <CalendarDays className="w-4 h-4 mr-2" />
                  Xem lịch trình báo cáo
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default OrganizerDashboard;
