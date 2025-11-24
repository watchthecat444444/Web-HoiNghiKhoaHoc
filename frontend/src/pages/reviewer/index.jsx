import React, { useEffect, useMemo, useState } from "react";
import { ClipboardList, Eye, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import DefaultLayout from "@/components/layout/defaultLayout";
import { api, API_BASE } from "@/lib/api";

const statusLabel = (s) => {
  switch (s) {
    case "submitted": return "Đã phản biện";
    case "assigned":
    case "accepted": return "Chưa phản biện";
    default: return s || "";
  }
};

const statusColor = (status) => {
  switch (status) {
    case "Chưa phản biện":
      return "bg-yellow-100 text-yellow-700";
    case "Đã phản biện":
      return "bg-green-100 text-green-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const ReviewerDashboard = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const r = await api.reviewerAssignments();
        setItems(r);
      } catch {}
    })();
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((p) => p.status !== "submitted").length;
    const completed = items.filter((p) => p.status === "submitted").length;
    return { total, pending, completed };
  }, [items]);

  return (
    <DefaultLayout>
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <h1 className="text-2xl font-bold mb-6">Quản lý phản biện</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white shadow p-4 rounded-lg text-center">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-gray-600">Bài được phân công</p>
          </div>
          <div className="bg-white shadow p-4 rounded-lg text-center">
            <p className="text-2xl font-bold">{stats.pending}</p>
            <p className="text-gray-600">Chưa phản biện</p>
          </div>
          <div className="bg-white shadow p-4 rounded-lg text-center">
            <p className="text-2xl font-bold">{stats.completed}</p>
            <p className="text-gray-600">Đã phản biện</p>
          </div>
        </div>

        {/* Paper List */}
        <div className="space-y-4">
          {items.map((paper) => (
            <div key={paper.id} className="bg-white p-5 rounded-lg shadow flex justify-between items-center">
              <div>
                <h2 className="font-semibold text-lg text-gray-900">{paper.title}</h2>
                <p className="text-sm text-gray-600 flex items-center mt-1">
                  <Clock className="w-4 h-4 mr-1" /> {paper.deadline ? new Date(paper.deadline).toLocaleString() : "Không hạn"}
                </p>
                <span className={`inline-block mt-2 px-3 py-1 text-sm rounded-full ${statusColor(statusLabel(paper.status))}`}>
                  {statusLabel(paper.status)}
                </span>
              </div>

              <div className="flex space-x-3">
                {paper.status !== "submitted" ? (
                  <Link to={`/reviewer/review/${paper.assignmentId}`} className="text-puerto-rico-600 hover:underline inline-flex items-center">
                    <ClipboardList className="w-4 h-4 mr-1" /> Phản biện
                  </Link>
                ) : (
                  <Link to={`/reviewer/review/${paper.assignmentId}`} className="text-green-600 hover:underline inline-flex items-center">
                    <Eye className="w-4 h-4 mr-1" /> Xem lại
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DefaultLayout>
  );
};

export default ReviewerDashboard;
