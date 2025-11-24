import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FileText, Calendar, Edit3, Tag, User as UserIcon } from "lucide-react";
import { api } from "@/lib/api";
import DefaultLayout from "@/components/layout/defaultLayout";
import { assetUrl } from "@/lib/utils";

const statusLabel = (paper) => {
  const s = paper?.status;
  if (s === "pending" && (paper?.versions?.length || 0) > 1) return "Đã sửa";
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

export default function PaperDetail() {
  const { id } = useParams();
  const [paper, setPaper] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const samples = {
    "1": {
      _id: "1",
      title: "Ứng dụng AI trong Y tế",
      abstract: "Nghiên cứu ứng dụng AI trong chẩn đoán hình ảnh...",
      status: "under_review",
      topic: "AI",
      authors: ["Nguyễn Văn A", "Trần Thị B"],
      keywords: ["AI", "Healthcare"],
      createdAt: new Date(Date.now() - 15*864e5).toISOString(),
      versions: [
        { originalName: "ai-health-v1.pdf", filePath: "/vite.svg", uploadedAt: new Date(Date.now() - 15*864e5).toISOString(), note: "Bản đầu" },
        { originalName: "ai-health-v2.pdf", filePath: "/cloudy-cloud-rain.png", uploadedAt: new Date(Date.now() - 10*864e5).toISOString(), note: "Sửa hình 3" },
      ],
    },
    "2": {
      _id: "2",
      title: "IoT trong đô thị thông minh",
      abstract: "Giải pháp IoT tối ưu hoá năng lượng đô thị...",
      status: "revision_requested",
      topic: "IoT",
      authors: ["Lê Văn C"],
      keywords: ["IoT", "Smart City"],
      createdAt: new Date(Date.now() - 12*864e5).toISOString(),
      versions: [
        { originalName: "iot-city.pdf", filePath: "/vite.svg", uploadedAt: new Date(Date.now() - 12*864e5).toISOString(), note: "Thiếu mô tả thiết bị" },
      ],
    },
  };

  useEffect(() => {
    (async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const preview = params.get("preview") || params.get("previewRole") || params.get("previewData");
        if (preview && samples[id]) {
          setPaper(samples[id]);
          setError("");
        } else {
          const data = await api.getPaper(id);
          setPaper(data);
        }
      } catch (e) {
        setError(e?.message || "Không tải được bài báo");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Hooks must run unconditionally – compute memoized values even during loading
  const authors = useMemo(() => {
    if (!paper) return [];
    if (Array.isArray(paper.authors)) return paper.authors;
    if (typeof paper.authors === "string") return paper.authors.split(",").map((s) => s.trim()).filter(Boolean);
    return [];
  }, [paper]);
  const keywords = useMemo(() => {
    if (!paper) return [];
    if (Array.isArray(paper.keywords)) return paper.keywords;
    if (typeof paper.keywords === "string") return paper.keywords.split(",").map((s) => s.trim()).filter(Boolean);
    return [];
  }, [paper]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-600">Đang tải...</p></div>;
  if (error || !paper) return <div className="min-h-screen flex items-center justify-center"><p className="text-red-600">{error || "Không tìm thấy bài báo"}</p></div>;

  const latest = paper.versions?.[paper.versions.length - 1];

  return (
    <DefaultLayout>
    <div className="bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 p-6">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{paper.title}</h1>

        <div className="flex items-center space-x-6 text-gray-500 text-sm mb-6">
          <span className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>{new Date(paper.createdAt).toLocaleDateString()}</span>
          </span>
          <span className="inline-flex px-2 py-1 rounded-full bg-gray-100 text-gray-700">
            {statusLabel(paper)}
          </span>
        </div>

        {/* Meta */}
        <div className="grid sm:grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <div className="text-gray-500 mb-1">Tác giả</div>
            <div className="flex flex-wrap gap-2">
              {authors.length === 0 ? (
                <span className="text-gray-600">—</span>
              ) : (
                authors.map((a, i) => (
                  <span key={`${a}-${i}`} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-50 border text-gray-700">
                    <UserIcon className="w-3 h-3" /> {a}
                  </span>
                ))
              )}
            </div>
          </div>
          <div>
            <div className="text-gray-500 mb-1">Chủ đề</div>
            <div className="text-gray-700">{paper.topic || "—"}</div>
          </div>
          <div className="sm:col-span-2">
            <div className="text-gray-500 mb-1">Từ khoá</div>
            <div className="flex flex-wrap gap-2">
              {keywords.length === 0 ? (
                <span className="text-gray-600">—</span>
              ) : (
                keywords.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs">
                    <Tag className="w-3 h-3" /> {k}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-4">
          {paper.abstract}
        </p>

        <div className="mt-4">
          <h3 className="font-semibold mb-2">Lịch sử phiên bản</h3>
          <ul className="space-y-2">
            {paper.versions?.map((v, idx) => (
              <li key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <a className="text-puerto-rico-600 hover:underline inline-flex items-center" href={assetUrl(v.filePath)} target="_blank" rel="noreferrer">
                    <FileText className="w-4 h-4 mr-1" /> {v.originalName}
                  </a>
                  {v.note && <span className="text-gray-500">— {v.note}</span>}
                </div>
                <span className="text-gray-500">{new Date(v.uploadedAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-x-4">
          {latest?.filePath && (
            <a
              href={assetUrl(latest.filePath)}
              className="inline-flex items-center px-4 py-2 bg-puerto-rico-600 text-white rounded-lg hover:bg-puerto-rico-700 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText className="w-4 h-4 mr-2" />
              Tải phiên bản mới nhất
            </a>
          )}

          <Link
            to={`/author/paper/${paper._id}/edit`}
            className="inline-flex items-center px-4 py-2 border border-puerto-rico-600 text-puerto-rico-600 rounded-lg hover:bg-puerto-rico-50 transition-colors"
          >
            <Edit3 className="w-4 h-4 mr-2" />
            Nộp bản sửa đổi
          </Link>
        </div>
      </div>
    </div>
    </DefaultLayout>
  );
}
