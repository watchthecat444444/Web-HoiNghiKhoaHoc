import React, { useEffect, useMemo, useState } from "react";
import { FileText, Plus, Clock, Edit3, Download, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import DefaultLayout from "@/components/layout/defaultLayout";
import { api } from "@/lib/api";
import { assetUrl } from "@/lib/utils";

const statusLabel = {
  pending: "Đang chờ xử lý",
  under_review: "Đang phản biện",
  revision_requested: "Yêu cầu sửa",
  accepted: "Chấp nhận",
  rejected: "Từ chối",
};

const statusColor = (status) => {
  switch (status) {
    case "under_review":
      return "bg-yellow-100 text-yellow-700";
    case "revision_requested":
      return "bg-blue-100 text-blue-700";
    case "accepted":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AuthorDashboard() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");

  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(location.search);
      const previewFlag = params.get("previewData") || params.get("preview") || params.get("previewRole");
      const samples = [
        {
          _id: "1",
          title: "Ứng dụng AI trong Y tế",
          abstract: "Nghiên cứu ứng dụng AI trong chẩn đoán hình ảnh...",
          status: "under_review",
          keywords: "AI, Healthcare",
          createdAt: new Date(Date.now() - 15*864e5).toISOString(),
          versions: [
            { originalName: "ai-health-v1.pdf", filePath: "/vite.svg", uploadedAt: new Date(Date.now() - 15*864e5).toISOString() },
            { originalName: "ai-health-v2.pdf", filePath: "/cloudy-cloud-rain.png", uploadedAt: new Date(Date.now() - 10*864e5).toISOString(), note: "Sửa hình 3" },
          ],
        },
        {
          _id: "2",
          title: "IoT trong đô thị thông minh",
          abstract: "Giải pháp IoT tối ưu hoá năng lượng đô thị...",
          status: "revision_requested",
          keywords: "IoT, Smart City",
          createdAt: new Date(Date.now() - 12*864e5).toISOString(),
          versions: [
            { originalName: "iot-city.pdf", filePath: "/vite.svg", uploadedAt: new Date(Date.now() - 12*864e5).toISOString(), note: "Thiếu mô tả thiết bị" },
          ],
        },
        {
          _id: "3",
          title: "Blockchain và giáo dục",
          abstract: "Ứng dụng blockchain trong xác thực văn bằng...",
          status: "accepted",
          keywords: "Blockchain, Education",
          createdAt: new Date(Date.now() - 20*864e5).toISOString(),
          versions: [
            { originalName: "blockchain-final.pdf", filePath: "/vite.svg", uploadedAt: new Date(Date.now() - 18*864e5).toISOString() },
          ],
        },
      ];

      if (previewFlag) {
        setItems(samples);
        setError("");
        setLoading(false);
        return;
      }

      try {
        const data = await api.listMyPapers();
        setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e?.message || "Không tải được danh sách bài báo");
      } finally {
        setLoading(false);
      }
    })();
  }, [location.search]);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((p) => p.status === "under_review").length;
    const accepted = items.filter((p) => p.status === "accepted").length;
    return { total, pending, accepted };
  }, [items]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((p) => {
      if (tab !== "all" && p.status !== tab) return false;
      if (!term) return true;
      const text = `${p.title} ${p.abstract || ""} ${p.keywords || ""}`.toLowerCase();
      return text.includes(term);
    });
  }, [items, q, tab]);

  return (
    <DefaultLayout>
      <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 p-6">
        <div className="max-w-6xl mx-auto">
          {/* Header + action */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Quản lý bài báo</h1>
            <Link
              to="/author/submit"
              className="inline-flex items-center px-4 py-2 bg-puerto-rico-600 text-white rounded-lg hover:bg-puerto-rico-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" /> Nộp bài mới
            </Link>
          </div>

          {loading ? (
            <p className="text-gray-600">Đang tải dữ liệu...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : items.length === 0 ? (
            <div className="text-center bg-white border rounded-2xl p-10">
              <FileText className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-4">Bạn chưa có bài báo nào.</p>
              <Link to="/author/submit" className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium">Nộp bài đầu tiên →</Link>
            </div>
          ) : (
            <>
              {/* Filters */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
                <div className="flex gap-2 text-sm">
                  {[
                    { key: "all", label: "Tất cả" },
                    { key: "pending", label: statusLabel.pending },
                    { key: "under_review", label: statusLabel.under_review },
                    { key: "revision_requested", label: statusLabel.revision_requested },
                    { key: "accepted", label: statusLabel.accepted },
                    { key: "rejected", label: statusLabel.rejected },
                  ].map((t) => (
                    <button
                      key={t.key}
                      onClick={() => setTab(t.key)}
                      className={`px-3 py-1.5 rounded-lg border text-gray-700 ${tab === t.key ? "bg-gray-50 border-gray-300" : "border-gray-200 hover:bg-gray-50"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center border rounded-lg px-3 h-10">
                  <Search className="w-4 h-4 text-gray-400 mr-2" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tiêu đề, từ khoá..." className="outline-none text-sm" />
                </div>
              </div>
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white shadow p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-gray-600">Tổng số bài</p>
                </div>
                <div className="bg-white shadow p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold">{stats.pending}</p>
                  <p className="text-gray-600">Đang phản biện</p>
                </div>
                <div className="bg-white shadow p-4 rounded-lg text-center">
                  <p className="text-2xl font-bold">{stats.accepted}</p>
                  <p className="text-gray-600">Đã chấp nhận</p>
                </div>
              </div>

              {/* Paper list */}
              <div className="space-y-4">
                {filtered.map((p) => {
                  const latest = p.versions?.[p.versions.length - 1];
                  return (
                    <div key={p._id} className="bg-white p-5 rounded-lg shadow flex justify-between items-center">
                      <div>
                        <h2 className="font-semibold text-lg text-gray-900">{p.title}</h2>
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <Clock className="w-4 h-4 mr-1" /> {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                        <span className={`inline-block mt-2 px-3 py-1 text-sm rounded-full ${statusColor(p.status)}`}>
                          {statusLabel[p.status] || p.status}
                        </span>
                      </div>

                      <div className="flex items-center space-x-3 text-sm">
                        <Link to={`/author/paper/${p._id}`} className="text-puerto-rico-600 hover:underline">
                          Chi tiết
                        </Link>
                        {latest?.filePath && (
                          <a href={assetUrl(latest.filePath)} target="_blank" rel="noreferrer" className="text-gray-600 hover:text-black inline-flex items-center">
                            <Download className="w-4 h-4 mr-1" /> File
                          </a>
                        )}
                        {p.status === "revision_requested" && (
                          <Link to={`/author/paper/${p._id}/edit`} className="text-orange-600 hover:underline inline-flex items-center">
                            <Edit3 className="w-4 h-4 mr-1" /> Sửa
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </DefaultLayout>
  );
}
