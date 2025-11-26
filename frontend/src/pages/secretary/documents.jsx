import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, ChevronDown, Award, Users, User, Info } from "lucide-react";
import { API_BASE, api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const OrganizerDocuments = () => {
  const [form, setForm] = useState({
    type: "invitation",
    name: "",
    role: "speaker",
    email: "",
  });
  const [openType, setOpenType] = useState(false);
  const [openRole, setOpenRole] = useState(false);
  const [meta, setMeta] = useState(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const m = await api.publicMeta();
        setMeta(m || null);
      } catch {
        setMeta(null);
      }
      try {
        setHistoryLoading(true);
        const h = await api.docHistory();
        setHistory(Array.isArray(h) ? h : []);
      } catch {
        setHistory([]);
      } finally {
        setHistoryLoading(false);
      }
    })();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGenerate = async () => {
    if (loadingPdf || loadingEmail) return;
    if (!form.name || !form.role) {
      const msg = "Vui lòng nhập họ tên và vai trò";
      showToast({ type: "error", message: msg });
      return;
    }
    const url = form.type === "invitation" ? "/api/documents/invitation" : "/api/documents/certificate";
    try {
      setLoadingPdf(true);
      const res = await fetch(`${API_BASE}${url}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, role: form.role }),
      });
      if (!res.ok) throw new Error("Tạo PDF thất bại");
      const blob = await res.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${form.type}-${form.name}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      const msg = "Đã tạo và tải xuống PDF";
      showToast({ type: "success", message: msg });
      try {
        const h = await api.docHistory();
        setHistory(Array.isArray(h) ? h : []);
      } catch {}
    } catch (e) {
      const msg = e?.message || "Không tạo được PDF";
      showToast({ type: "error", message: msg });
    } finally {
      setLoadingPdf(false);
    }
  };

  const handleSendEmail = async () => {
    if (loadingEmail || loadingPdf) return;
    if (form.type !== "invitation") {
      showToast({
        type: "error",
        message: "Gửi email chỉ áp dụng cho giấy mời.",
      });
      return;
    }
    if (!form.name || !form.role || !form.email) {
      const msg = "Vui lòng nhập họ tên, vai trò và email người nhận.";
      showToast({ type: "error", message: msg });
      return;
    }
    try {
      setLoadingEmail(true);
      await api.docInvitationEmail({
        name: form.name,
        role: form.role,
        email: form.email,
      });
      showToast({
        type: "success",
        message: "Đã gửi email giấy mời.",
      });
      try {
        const h = await api.docHistory();
        setHistory(Array.isArray(h) ? h : []);
      } catch {}
    } catch (e) {
      const msg = e?.message || "Không gửi được email giấy mời";
      showToast({ type: "error", message: msg });
    } finally {
      setLoadingEmail(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-4">Giấy mời & Giấy chứng nhận</h1>
        <p className="text-sm text-gray-600 mb-6">
          Ban thư ký có thể tạo nhanh giấy mời và giấy chứng nhận tham dự cho
          diễn giả, tác giả, phản biện viên hoặc khách mời. Mỗi lần thao tác sẽ
          tạo một file PDF sẵn sàng để in hoặc gửi email.
        </p>

        {/* Thông tin hội nghị tóm tắt */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="w-4 h-4 text-puerto-rico-600" />
              Thông tin sẽ hiển thị trên giấy mời/chứng nhận
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-700 space-y-1">
            <p>
              <span className="font-medium">Tên hội nghị: </span>
              {meta?.conferenceName || "Đang cập nhật"}
            </p>
            <p>
              <span className="font-medium">Chủ đề: </span>
              {meta?.theme || "Đang cập nhật"}
            </p>
            <p>
              <span className="font-medium">Thời gian: </span>
              {meta?.date
                ? new Date(meta.date).toLocaleDateString("vi-VN")
                : "Đang cập nhật"}
            </p>
            <p>
              <span className="font-medium">Địa điểm: </span>
              {meta?.location || "Đang cập nhật"}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Các thông tin này được lấy từ phần Cài đặt hội nghị và dùng chung
              cho mọi giấy mời/giấy chứng nhận.
            </p>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Tạo tài liệu PDF</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Loại tài liệu */}
              <div className="relative">
                <label className="block text-sm font-medium mb-2">
                  Loại tài liệu
                </label>
                <button
                  type="button"
                  onClick={() => setOpenType((v) => !v)}
                  className="w-full border rounded-lg px-3 py-2 flex items-center justify-between hover:border-gray-400 bg-white"
                >
                  <span className="flex items-center gap-2">
                    {form.type === "certificate" ? (
                      <Award className="w-4 h-4 text-gray-500" />
                    ) : (
                      <FileText className="w-4 h-4 text-gray-500" />
                    )}
                    <span>
                      {form.type === "certificate"
                        ? "Giấy chứng nhận tham dự"
                        : "Giấy mời tham dự"}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      openType ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openType && (
                  <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.type === "invitation"
                          ? "bg-puerto-rico-50"
                          : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, type: "invitation" }));
                        setOpenType(false);
                      }}
                    >
                      <FileText className="w-4 h-4 text-puerto-rico-600" /> Giấy mời
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.type === "certificate"
                          ? "bg-puerto-rico-50"
                          : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, type: "certificate" }));
                        setOpenType(false);
                      }}
                    >
                      <Award className="w-4 h-4 text-puerto-rico-600" /> Giấy chứng nhận
                    </button>
                  </div>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Giấy mời sử dụng để gửi trước hội nghị; Giấy chứng nhận dùng
                  để xác nhận tham dự sau hội nghị.
                </p>
              </div>

              {/* Tên người nhận */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Họ và tên người nhận
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ví dụ: TS. Nguyễn Văn A"
                  className="w-full border rounded-lg px-3 py-2"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Họ tên sẽ được in nguyên văn trên giấy mời / giấy chứng nhận.
                </p>
              </div>

              {/* Email người nhận (tuỳ chọn, bắt buộc nếu gửi email) */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Email người nhận (để gửi giấy mời)
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Ví dụ: example@domain.com"
                  className="w-full border rounded-lg px-3 py-2"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Nếu nhập email, bạn có thể dùng nút “Gửi email giấy mời” bên
                  dưới (chỉ áp dụng cho Giấy mời).
                </p>
              </div>

              {/* Vai trò */}
              <div className="relative">
                <label className="block text-sm font-medium mb-2">
                  Vai trò tại hội nghị
                </label>
                <button
                  type="button"
                  onClick={() => setOpenRole((v) => !v)}
                  className="w-full border rounded-lg px-3 py-2 flex items-center justify-between hover:border-gray-400 bg-white"
                >
                  <span className="flex items-center gap-2">
                    {form.role === "reviewer" ? (
                      <Users className="w-4 h-4 text-gray-500" />
                    ) : (
                      <User className="w-4 h-4 text-gray-500" />
                    )}
                    <span>
                      {form.role === "speaker" && "Diễn giả"}
                      {form.role === "author" && "Tác giả báo cáo"}
                      {form.role === "reviewer" && "Phản biện viên"}
                      {form.role === "attendee" && "Người tham dự"}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform ${
                      openRole ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openRole && (
                  <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.role === "speaker" ? "bg-puerto-rico-50" : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, role: "speaker" }));
                        setOpenRole(false);
                      }}
                    >
                      <User className="w-4 h-4 text-puerto-rico-600" /> Diễn giả
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.role === "author" ? "bg-puerto-rico-50" : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, role: "author" }));
                        setOpenRole(false);
                      }}
                    >
                      <User className="w-4 h-4 text-puerto-rico-600" /> Tác giả báo cáo
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.role === "reviewer" ? "bg-puerto-rico-50" : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, role: "reviewer" }));
                        setOpenRole(false);
                      }}
                    >
                      <Users className="w-4 h-4 text-puerto-rico-600" /> Phản biện viên
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${
                        form.role === "attendee" ? "bg-puerto-rico-50" : ""
                      }`}
                      onClick={() => {
                        setForm((f) => ({ ...f, role: "attendee" }));
                        setOpenRole(false);
                      }}
                    >
                      <User className="w-4 h-4 text-puerto-rico-600" /> Người tham dự
                    </button>
                  </div>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Vai trò sẽ được dùng để hiển thị nội dung phù hợp trên giấy
                  mời / chứng nhận (Diễn giả, Tác giả, Phản biện viên...).
                </p>
              </div>

              {/* Nút tạo / gửi email */}
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSendEmail}
                  disabled={loadingEmail || loadingPdf || form.type !== "invitation"}
                >
                  {loadingEmail ? "Đang gửi email..." : "Gửi email giấy mời"}
                </Button>
                <Button onClick={handleGenerate} disabled={loadingPdf || loadingEmail}>
                  <FileText className="w-4 h-4 mr-2" />
                  {loadingPdf ? "Đang tạo PDF..." : "Tạo PDF"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lịch sử tạo / gửi giấy mời & chứng nhận */}
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử tạo & gửi giấy mời / chứng nhận</CardTitle>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <p className="text-sm text-gray-500">Đang tải lịch sử...</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-gray-500">
                Chưa có thao tác nào được ghi nhận.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Thời gian
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Loại
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Hành động
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Họ tên
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Vai trò
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Email
                      </th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700 border-b">
                        Người thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr
                        key={h.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-3 py-2 border-b whitespace-nowrap">
                          {h.createdAt
                            ? new Date(h.createdAt).toLocaleString("vi-VN")
                            : ""}
                        </td>
                        <td className="px-3 py-2 border-b">
                          {h.type === "invitation"
                            ? "Giấy mời"
                            : h.type === "certificate"
                            ? "Giấy chứng nhận"
                            : h.type}
                        </td>
                        <td className="px-3 py-2 border-b">
                          {h.action === "email"
                            ? "Gửi email"
                            : h.action === "pdf"
                            ? "Tạo PDF"
                            : h.action}
                        </td>
                        <td className="px-3 py-2 border-b">{h.name}</td>
                        <td className="px-3 py-2 border-b">
                          {h.role === "speaker"
                            ? "Diễn giả"
                            : h.role === "author"
                            ? "Tác giả báo cáo"
                            : h.role === "reviewer"
                            ? "Phản biện viên"
                            : h.role === "attendee"
                            ? "Người tham dự"
                            : h.role}
                        </td>
                        <td className="px-3 py-2 border-b">{h.email}</td>
                        <td className="px-3 py-2 border-b">
                          {h.username || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default OrganizerDocuments;
