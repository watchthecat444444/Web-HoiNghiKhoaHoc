import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, User, MessageSquare } from "lucide-react";
import { api, API_BASE } from "@/lib/api";
import { showToast } from "@/components/appToast";
import { useParams } from "react-router-dom";

const statusLabel = (p) => {
  const s = p?.status;
  if (s === 'pending' && (p?.versions?.length || 0) > 1) return 'Đã sửa';
  switch (s) {
    case 'accepted': return 'Chấp nhận';
    case 'rejected': return 'Từ chối';
    case 'revision_requested': return 'Yêu cầu sửa';
    case 'under_review': return 'Đang phản biện';
    default: return 'Chờ xử lý';
  }
};

const OrganizerPaperDetail = () => {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [askOpen, setAskOpen] = useState(false);
  const [askNote, setAskNote] = useState("");
  const [actionLoading, setActionLoading] = useState(null); // 'accepted' | 'rejected' | 'revision_requested' | null
  useEffect(() => {
    (async () => {
      try {
        const [p, r] = await Promise.all([api.orgPaper(id), api.orgPaperReviews(id)]);
        setPaper(p);
        setReviews(r);
      } catch (e) { setError(e?.message || 'Không tải được dữ liệu'); }
    })();
  }, [id]);

  const reviewSummary = useMemo(() => {
    const total = reviews.length;
    if (!total) {
      return {
        total: 0,
        avgScoreAll: "-",
        counts: {
          accept: 0,
          minor_revision: 0,
          major_revision: 0,
          reject: 0,
        },
      };
    }
    const numericScores = reviews
      .map((r) => avgScore(r.scores))
      .filter((v) => typeof v === "number" && !Number.isNaN(v));
    const avgScoreAll =
      numericScores.length > 0
        ? Math.round(
            (numericScores.reduce((sum, v) => sum + v, 0) /
              numericScores.length) *
              10
          ) / 10
        : "-";
    const counts = {
      accept: 0,
      minor_revision: 0,
      major_revision: 0,
      reject: 0,
    };
    for (const r of reviews) {
      if (r.recommendation && counts.hasOwnProperty(r.recommendation)) {
        counts[r.recommendation] += 1;
      }
    }
    return { total, avgScoreAll, counts };
  }, [reviews]);

  const decide = async (d) => {
    // For revision request, open note box first
    if (d === 'revision_requested') {
      setAskOpen(true);
      return;
    }
    try {
      setError("");
      setActionLoading(d);
      await api.orgDecision(id, d);
      const msg = "Đã cập nhật quyết định";
      showToast({ type: "success", message: msg });
      setPaper(await api.orgPaper(id));
    }
    catch (e) {
      const msg = e?.message || 'Lỗi cập nhật quyết định';
      setError(msg);
      showToast({ type: "error", message: msg });
    }
    finally { setActionLoading(null); }
  };

  const submitRevisionRequest = async () => {
    try {
      setError("");
      setActionLoading("revision_requested");
      await api.orgDecision(id, 'revision_requested', askNote.trim());
      setAskOpen(false); setAskNote("");
      const msg = "Đã gửi yêu cầu sửa và thông báo tới tác giả";
      showToast({ type: "success", message: msg });
      setPaper(await api.orgPaper(id));
    } catch (e) {
      const msg = e?.message || 'Gửi yêu cầu sửa thất bại';
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally { setActionLoading(null); }
  };
  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Chi tiết bài báo</h1>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        {/* Thông tin bài báo */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thông tin bài báo</CardTitle>
          </CardHeader>
          <CardContent>
            {!paper ? (
              <p className="text-gray-600">Đang tải...</p>
            ) : (
            <>
              <h2 className="text-xl font-semibold mb-2">
                Tiêu đề: {paper.title}
              </h2>
              <p className="text-sm text-gray-600 mb-1">
                <strong>Trạng thái:</strong> {statusLabel(paper)}
              </p>
              <p className="text-sm text-gray-700 mb-1">
                <strong>Chuyên môn:</strong>{" "}
                {paper.owner?.field || "Chưa cập nhật"}
              </p>
              <p className="text-sm text-gray-700 mb-1">
                <strong>Chủ đề:</strong> {paper.topic || "Chưa cập nhật"}
              </p>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Tóm tắt:</strong> {paper.abstract}
              </p>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Từ khóa:</strong> {(paper.keywords || []).join(", ")}
              </p>
              <a
                href={paper?.versions?.length ? (paper.versions[paper.versions.length-1].filePath?.startsWith('http') ? paper.versions[paper.versions.length-1].filePath : `${API_BASE}${paper.versions[paper.versions.length-1].filePath}`) : '#'}
                className="text-puerto-rico-600 hover:underline text-sm flex items-center"
              >
                <FileText className="w-4 h-4 mr-1" /> Tải file bài báo
              </a>
            </>) }
          </CardContent>
        </Card>

        {/* Phản biện */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Kết quả phản biện</CardTitle>
          </CardHeader>
          <CardContent>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="border p-4 rounded-lg mb-4 bg-gray-50"
              >
                <p className="font-semibold">
                  <MessageSquare className="inline w-4 h-4 mr-1 text-gray-500" />
                  Điểm trung bình: {avgScore(rev.scores)}/10 — Đề xuất:{" "}
                  {mapRec(rev.recommendation)}
                </p>
                <p className="text-gray-700 mt-2 whitespace-pre-wrap">
                  {rev.comment}
                </p>
              </div>
            ))}
            {reviewSummary.total > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-200 text-sm text-gray-700 space-y-1">
                <p>
                  <strong>Tổng số phản biện:</strong> {reviewSummary.total}
                </p>
                <p>
                  <strong>Điểm trung bình (tất cả phản biện):</strong>{" "}
                  {reviewSummary.avgScoreAll}/10
                </p>
                <p>
                  <strong>Đề xuất:</strong>{" "}
                  Chấp nhận {reviewSummary.counts.accept}, Sửa nhẹ{" "}
                  {reviewSummary.counts.minor_revision}, Sửa lớn{" "}
                  {reviewSummary.counts.major_revision}, Từ chối{" "}
                  {reviewSummary.counts.reject}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hành động */}
        <Card>
          <CardHeader>
            <CardTitle>Quyết định cuối cùng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <Button className="bg-green-600 hover:bg-green-700" onClick={() => decide('accepted')} disabled={!!actionLoading}>
                {actionLoading === 'accepted' ? 'Đang xử lý…' : 'Chấp nhận'}
              </Button>
              <Button variant="destructive" onClick={() => decide('rejected')} disabled={!!actionLoading}>
                {actionLoading === 'rejected' ? 'Đang xử lý…' : 'Từ chối'}
              </Button>
              <Button variant="outline" onClick={() => decide('revision_requested')} disabled={!!actionLoading}>
                {actionLoading === 'revision_requested' ? 'Đang xử lý…' : 'Yêu cầu sửa'}
              </Button>
            </div>
            {askOpen && (
              <div className="border rounded-lg p-4 bg-gray-50">
                <label className="block text-sm font-medium mb-2">Nhập yêu cầu sửa (gửi cho tác giả qua email)</label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 min-h-[120px]"
                  placeholder="Nêu rõ các nội dung cần chỉnh sửa, phần cần bổ sung..."
                  value={askNote}
                  onChange={(e) => setAskNote(e.target.value)}
                />
                <div className="flex gap-3 justify-end mt-3">
                  <Button variant="outline" onClick={() => { if (!actionLoading) { setAskOpen(false); setAskNote(""); } }} disabled={!!actionLoading}>Hủy</Button>
                  <Button onClick={submitRevisionRequest} disabled={!!actionLoading}>
                    {actionLoading === 'revision_requested' ? 'Đang gửi…' : 'Gửi yêu cầu'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

function avgScore(scores) {
  if (!scores) return '-';
  const n = Number(scores.novelty || 0);
  const q = Number(scores.quality || 0);
  const p = Number(scores.presentation || 0);
  return Math.round(((n + q + p) / 3) * 10) / 10;
}
function mapRec(r) {
  switch (r) {
    case 'accept': return 'Chấp nhận';
    case 'minor_revision': return 'Sửa nhẹ';
    case 'major_revision': return 'Sửa lớn';
    case 'reject': return 'Từ chối';
    default: return r;
  }
}

export default OrganizerPaperDetail;
