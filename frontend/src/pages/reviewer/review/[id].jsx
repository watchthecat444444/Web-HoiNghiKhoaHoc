import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { FileText, MessageSquare, CheckCircle, Scale, Sparkles, ChevronDown, ThumbsUp, Wrench, XCircle } from "lucide-react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { api, API_BASE } from "@/lib/api";
import { showToast } from "@/components/appToast";

const ReviewDetail = () => {
  const { id } = useParams(); // assignmentId
  const [assignment, setAssignment] = useState(null);
  const [paper, setPaper] = useState(null);
  const [comments, setComments] = useState("");
  const [decision, setDecision] = useState("");
  const [scores, setScores] = useState({ novelty: 0, quality: 0, presentation: 0 });
  const [error, setError] = useState("");
  const [submittedAt, setSubmittedAt] = useState(null);
  const [openDecision, setOpenDecision] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await api.reviewerAssignments();
        const a = list.find((x) => x.assignmentId === id);
        if (!a) { setError("Không có phân công này"); return; }
        setAssignment(a);
        const p = await api.reviewerPaper(a.paperId);
        setPaper(p);
        // Load existing review if any
        try {
          const existing = await api.reviewerGetReview(id);
          if (existing) {
            setComments(existing.comment || "");
            const rec = existing.recommendation || "";
            const mapBack = {
              accept: "Accept",
              minor_revision: "Minor Revision",
              major_revision: "Major Revision",
              reject: "Reject",
            };
            setDecision(mapBack[rec] || "");
            const sc = existing.scores || {};
            setScores({
              novelty: Number(sc.novelty || 0),
              quality: Number(sc.quality || 0),
              presentation: Number(sc.presentation || 0),
            });
            if (existing.submittedAt) setSubmittedAt(existing.submittedAt);
          }
        } catch {}
      } catch (e) {
        setError(e?.message || "Không tải được dữ liệu");
      }
    })();
  }, [id]);

  const totalScore = useMemo(() => {
    const n = Number(scores.novelty || 0);
    const q = Number(scores.quality || 0);
    const p = Number(scores.presentation || 0);
    return Math.round(((n + q + p) / 3) * 10) / 10; // trung bình 1 chữ số thập phân
  }, [scores]);

  const clamp01 = (v) => {
    const n = Number(v);
    if (isNaN(n)) return 0;
    if (n < 0) return 0;
    if (n > 10) return 10;
    return Math.round(n);
  };

  const handleScoreChange = (key, v) => {
    const n = clamp01(v);
    setScores((s) => ({ ...s, [key]: n }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((assignment?.status || '').toLowerCase() === 'submitted') return; // read-only when already submitted
    try {
      setError("");
      if (!decision) throw new Error("Vui lòng chọn quyết định");
      await api.submitReview({ assignmentId: id, scores, comment: comments, recommendation: mapDecision(decision) });
      showToast({ type: "success", message: "Đã lưu phản biện của bạn" });
    } catch (e2) {
      const msg = e2?.message || "Gửi phản biện thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const mapDecision = (d) => {
    switch (d) {
      case "Accept": return "accept";
      case "Minor Revision": return "minor_revision";
      case "Major Revision": return "major_revision";
      case "Reject": return "reject";
      default: return "accept";
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-3xl mx-auto py-10 px-4">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
        {(assignment?.status === 'submitted') && (
          <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
            Bài phản biện đã được gửi{submittedAt ? ` vào ${new Date(submittedAt).toLocaleString()}` : ''}. Biểu mẫu đang ở chế độ chỉ đọc.
          </div>
        )}
        {!paper ? (
          <p className="text-gray-600">Đang tải...</p>
        ) : (
      <div className="bg-white rounded-lg border p-6">
        {/* Tiêu đề */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <FileText className="w-7 h-7 mr-2 text-puerto-rico-600" />
            {paper.title}
          </h1>
          <p className="text-gray-600 mt-1">Tác giả: Ẩn danh</p>
          <p className="text-xs text-gray-500 mt-1">Lưu ý: Phản biện ẩn danh — không chia sẻ thông tin nhận dạng.</p>
          <a className="inline-block mt-3 text-puerto-rico-700 hover:underline" href={assignment?.fileUrl?.startsWith('http') ? assignment.fileUrl : (assignment?.fileUrl ? API_BASE + assignment.fileUrl : '#')} target="_blank" rel="noreferrer">Tải file bài báo</a>
        </div>

        {/* Form phản biện */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Điểm số theo tiêu chí */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Scale className="w-4 h-4 mr-1 text-gray-500" />
              Điểm số theo tiêu chí (0–10)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <span className="text-sm text-gray-600">Tính mới</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={1}
                  value={scores.novelty}
                  onChange={(e) => handleScoreChange('novelty', e.target.value)}
                  onBlur={(e) => handleScoreChange('novelty', e.target.value)}
                  disabled={assignment?.status === 'submitted'}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
              <div className="space-y-1">
                <span className="text-sm text-gray-600">Chất lượng KH</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={1}
                  value={scores.quality}
                  onChange={(e) => handleScoreChange('quality', e.target.value)}
                  onBlur={(e) => handleScoreChange('quality', e.target.value)}
                  disabled={assignment?.status === 'submitted'}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
              <div className="space-y-1">
                <span className="text-sm text-gray-600">Hình thức trình bày</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={1}
                  value={scores.presentation}
                  onChange={(e) => handleScoreChange('presentation', e.target.value)}
                  onBlur={(e) => handleScoreChange('presentation', e.target.value)}
                  disabled={assignment?.status === 'submitted'}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-700 inline-flex items-center">
              <Sparkles className="w-4 h-4 mr-1 text-puerto-rico-600" /> Tổng điểm trung bình: <span className="ml-1 font-semibold">{totalScore}/10</span>
            </div>
          </div>

          {/* Nhận xét */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <MessageSquare className="w-4 h-4 mr-1 text-gray-500" />
              Nhận xét của reviewer
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={5}
              disabled={assignment?.status === 'submitted'}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 disabled:bg-gray-50 disabled:text-gray-500"
            />
          </div>

          {/* Quyết định */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <CheckCircle className="w-4 h-4 mr-1 text-gray-500" />
              Quyết định
            </label>
            <button
              type="button"
              onClick={() => { if (assignment?.status !== 'submitted') setOpenDecision((v) => !v); }}
              disabled={assignment?.status === 'submitted'}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 flex items-center justify-between hover:border-gray-400 bg-white disabled:bg-gray-50 disabled:text-gray-500"
            >
              <span className="flex items-center gap-2 text-left truncate">
                {decision === 'Accept' && <ThumbsUp className="w-4 h-4 text-green-600" />}
                {(decision === 'Minor Revision' || decision === 'Major Revision') && <Wrench className="w-4 h-4 text-amber-600" />}
                {decision === 'Reject' && <XCircle className="w-4 h-4 text-red-600" />}
                <span className="truncate">{decision || "-- Chọn quyết định --"}</span>
              </span>
              <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${openDecision ? 'rotate-180' : ''}`} />
            </button>
            {openDecision && assignment?.status !== 'submitted' && (
              <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                <button type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${decision==='Accept' ? 'bg-puerto-rico-50' : ''}`} onClick={() => { setDecision('Accept'); setOpenDecision(false); }}>
                  <ThumbsUp className="w-4 h-4 text-green-600" /> Chấp nhận
                </button>
                <button type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${decision==='Minor Revision' ? 'bg-puerto-rico-50' : ''}`} onClick={() => { setDecision('Minor Revision'); setOpenDecision(false); }}>
                  <Wrench className="w-4 h-4 text-amber-600" /> Yêu cầu sửa (nhẹ)
                </button>
                <button type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${decision==='Major Revision' ? 'bg-puerto-rico-50' : ''}`} onClick={() => { setDecision('Major Revision'); setOpenDecision(false); }}>
                  <Wrench className="w-4 h-4 text-amber-600" /> Yêu cầu sửa (lớn)
                </button>
                <button type="button" className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${decision==='Reject' ? 'bg-puerto-rico-50' : ''}`} onClick={() => { setDecision('Reject'); setOpenDecision(false); }}>
                  <XCircle className="w-4 h-4 text-red-600" /> Từ chối
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-center items-start">
            <div className="text-center w-full max-w-xl">
              <button
                type="submit"
                disabled={assignment?.status === 'submitted'}
                className="w-full bg-puerto-rico-600 text-white py-2.5 rounded-lg hover:bg-puerto-rico-700 transition-colors font-semibold disabled:opacity-60"
              >
                Lưu phản biện
              </button>
            </div>
          </div>
        </form>
      </div>
        )}
      </div>
    </DefaultLayout>
  );
};

export default ReviewDetail;
