import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Save, Upload } from "lucide-react";
import { api } from "@/lib/api";
import DefaultLayout from "@/components/layout/defaultLayout";

// Giả lập dữ liệu (có thể lấy từ API)
const samplePapers = {
  "1": {
    title: "Ứng dụng Trí tuệ Nhân tạo trong Y tế",
    abstract: "Nghiên cứu ứng dụng AI trong chẩn đoán hình ảnh...",
  },
  "2": {
    title: "IoT trong quản lý năng lượng đô thị",
    abstract: "Bài báo đề xuất giải pháp sử dụng IoT...",
  },
};

const PaperEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [paper, setPaper] = useState(null);
  const [file, setFile] = useState(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage("Vui lòng chọn file để nộp bản sửa đổi");
      return;
    }
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("file", file);
      if (note) fd.append("note", note);
      await api.submitRevision(id, fd);
      setMessage("Đã nộp bản sửa đổi!");
      setTimeout(() => navigate(`/author/paper/${id}`), 1200);
    } catch (e) {
      setMessage(e?.message || "Nộp bản sửa đổi thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
    <div className="bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 p-6 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Nộp bản sửa đổi</h1>

        {message && (
          <div className="bg-green-50 text-green-600 p-3 rounded-lg mb-6 text-sm">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Chọn file bản sửa đổi (PDF/Word)</label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full border border-gray-300 rounded-lg p-2" />
            {file && (
              <p className="mt-2 text-sm text-gray-600 flex items-center space-x-2">
                <Upload className="w-4 h-4 text-puerto-rico-600" />
                <span>{file.name}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú (tuỳ chọn)</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500" />
          </div>

          <button type="submit" disabled={loading} className="w-full flex items-center justify-center bg-puerto-rico-600 text-white py-2.5 rounded-lg hover:bg-puerto-rico-700 transition-colors font-semibold disabled:opacity-60">
            <Save className="w-5 h-5 mr-2" />
            {loading ? "Đang nộp..." : "Nộp bản sửa đổi"}
          </button>
        </form>
      </div>
    </div>
    </DefaultLayout>
  );
};

export default PaperEdit;
