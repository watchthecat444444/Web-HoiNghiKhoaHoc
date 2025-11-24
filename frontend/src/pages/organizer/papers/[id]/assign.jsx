import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";
import { useParams } from "react-router-dom";

const statusLabel = (paper) => {
  const s = paper?.status;
  if (s === "pending" && (paper?.versionsCount || paper?.versions?.length || 0) > 1) {
    return "Đã sửa";
  }
  switch (s) {
    case "accepted":
      return "Chấp nhận";
    case "rejected":
      return "Từ chối";
    case "revision_requested":
      return "Yêu cầu sửa";
    case "under_review":
      return "Đang phản biện";
    default:
      return "Chờ xử lý";
  }
};

const AssignReviewerPage = () => {
  const { id } = useParams();
  const [selected, setSelected] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [paperInfo, setPaperInfo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [users, p, assignments] = await Promise.all([
          api.orgOrgUsers(),
          api.orgPaper(id),
          api.orgPaperAssignments(id),
        ]);
        const assignedSet = new Set(
          (assignments || []).map((a) => String(a.reviewerId))
        );
        const rvs = Array.isArray(users)
          ? users
              .filter((u) => u.role === "reviewer")
              .map((u) => ({
                id: u.id,
                name: u.name,
                expertise: u.field || "—",
                assignedPapers: u.kpi?.assignmentsPending ?? 0,
                assigned: assignedSet.has(String(u.id)),
              }))
          : [];
        setReviewers(rvs);
        setPaperInfo(p);
      } catch (e) { setError(e?.message || "Không tải được dữ liệu"); }
    })();
  }, [id]);

  const handleAssign = async () => {
    try {
      setError("");
      await api.orgAssignReviewers(id, { reviewerIds: selected });
      const msg = "Đã phân công reviewer";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Phân công thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };


  const toggleSelect = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((rid) => rid !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  // removed duplicate handleAssign

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Phân công Reviewer</h1>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        {/* Thông tin bài báo */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thông tin bài báo</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-semibold">
              Tiêu đề: {paperInfo?.title || "(Không tên)"}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Trạng thái:</strong> {statusLabel(paperInfo)}
            </p>
            <p className="text-sm text-gray-700">
              <strong>Chủ đề:</strong>{" "}
              {paperInfo?.topic || "Chưa cập nhật"}
            </p>
            <p className="text-sm text-gray-700">
              <strong>Chuyên môn:</strong>{" "}
              {paperInfo?.owner?.field || "Chưa cập nhật"}
            </p>
          </CardContent>
        </Card>

        {/* Danh sách reviewer */}
        <Card>
          <CardHeader>
            <CardTitle>Danh sách Reviewer</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Chọn
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Reviewer
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Chuyên môn
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Bài đang phản biện
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviewers.map((rev) => (
                  <tr
                    key={rev.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-3 border-b">
                      <input
                        type="checkbox"
                        checked={selected.includes(rev.id)}
                        disabled={rev.assigned}
                        onChange={() => toggleSelect(rev.id)}
                      />
                    </td>
                    <td className="px-4 py-3 border-b flex items-center space-x-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span>{rev.name}</span>
                    </td>
                    <td className="px-4 py-3 border-b text-sm">{rev.expertise}</td>
                    <td className="px-4 py-3 border-b text-sm text-center">
                      {rev.assignedPapers}
                    </td>
                    <td className="px-4 py-3 border-b text-sm">
                      {rev.assigned ? "Đã phân công" : "Chưa phân công"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Nút phân công */}
            <div className="mt-6 flex justify-center items-start">
              <div className="text-center">
                <Button onClick={handleAssign} disabled={selected.length === 0}>
                  Phân công Reviewer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default AssignReviewerPage;
