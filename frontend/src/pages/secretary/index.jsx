import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, CalendarDays, BarChart3, FileDown } from "lucide-react";
import { Link } from "react-router-dom";
import {
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { api, API_BASE } from "@/lib/api";

const tiles = [
  {
    label: "Giấy mời & Chứng nhận",
    to: "/secretary/documents",
    icon: FileText,
    desc: "Tạo giấy mời, chứng nhận PDF",
  },
  {
    label: "Lịch trình báo cáo",
    to: "/secretary/schedule",
    icon: CalendarDays,
    desc: "Tạo & quản lý lịch trình",
  },
  {
    label: "Báo cáo & thống kê",
    to: "/secretary",
    icon: BarChart3,
    desc: "Xem biểu đồ & xuất báo cáo",
  },
];

const SecretaryDashboard = () => {
  const [schedule, setSchedule] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const sch = await api.scheduleList();
        setSchedule(Array.isArray(sch) ? sch : []);
      } catch {
        // ignore
      }
    })();
  }, []);

  const sessionsByDate = useMemo(() => {
    const map = new Map();
    for (const s of schedule) {
      if (!s.startAt) continue;
      const d = new Date(s.startAt);
      if (!d || isNaN(d)) continue;
      const key = d.toLocaleDateString("vi-VN");
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
  }, [schedule]);

  const sessionsByRoom = useMemo(() => {
    const map = new Map();
    for (const s of schedule) {
      const room = (s.room || "Chưa phân phòng").trim();
      map.set(room, (map.get(room) || 0) + 1);
    }
    return Array.from(map.entries()).map(([room, count]) => ({ room, count }));
  }, [schedule]);

  const handleExportScheduleCsv = () => {
    window.location.href = `${API_BASE}/api/schedule/export.csv`;
  };

  return (
    <DefaultLayout>
      <div className="max-w-7xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Dashboard Ban thư ký</h1>

        {/* Lối tắt chính */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {tiles.map((t, idx) => (
            <Link key={idx} to={t.to} className="group">
              <Card className="shadow-sm border h-full group-hover:shadow-md transition">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <t.icon className="w-8 h-8 text-puerto-rico-600" />
                    <div>
                      <div className="text-lg font-semibold text-gray-900">
                        {t.label}
                      </div>
                      <div className="text-sm text-gray-600">{t.desc}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Tác vụ nhanh */}
        <Card className="shadow-sm border mb-10">
          <CardHeader>
            <CardTitle>Tác vụ nhanh</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/secretary/documents">Tạo giấy mời</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/secretary/documents">Tạo chứng nhận</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/secretary/schedule">Thêm lịch trình</Link>
            </Button>
            <Button variant="outline" onClick={handleExportScheduleCsv}>
              Xuất lịch trình (CSV)
            </Button>
          </CardContent>
        </Card>

        {/* Thống kê lịch trình (dữ liệu liên quan thư ký) */}
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Biểu đồ số phiên theo ngày */}
          <Card>
            <CardHeader>
              <CardTitle>Số phiên báo cáo theo ngày</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sessionsByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Số phiên" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Biểu đồ số phiên theo phòng */}
          <Card>
            <CardHeader>
              <CardTitle>Số phiên theo phòng / địa điểm</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={sessionsByRoom}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="room" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Số phiên" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Xuất lịch trình */}
        <Card>
          <CardHeader>
            <CardTitle>Xuất lịch trình theo phiên</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-4 flex-wrap">
            <Button onClick={handleExportScheduleCsv}>
              <FileDown className="w-4 h-4 mr-2" /> Tải CSV lịch trình
            </Button>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default SecretaryDashboard;
