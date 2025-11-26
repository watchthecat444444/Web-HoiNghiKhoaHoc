import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarDays, CheckCircle2, Clock, FileText, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const OrganizerScheduleRequests = () => {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loadingReq, setLoadingReq] = useState(false);
  const [loadingSch, setLoadingSch] = useState(false);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedId) || null,
    [requests, selectedId]
  );

  const loadRequests = async () => {
    try {
      setLoadingReq(true);
      const data = await api.scheduleRequestsList();
      setRequests(Array.isArray(data) ? data : []);
      if (!selectedId && data && data.length) {
        setSelectedId(data[0].id);
      }
    } catch (e) {
      setError(e?.message || "Không tải được danh sách yêu cầu");
    } finally {
      setLoadingReq(false);
    }
  };

  const loadSchedules = async (requestId) => {
    if (!requestId) {
      setSchedules([]);
      return;
    }
    try {
      setLoadingSch(true);
      const data = await api.scheduleListByRequest(requestId);
      setSchedules(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Không tải được lịch trình");
    } finally {
      setLoadingSch(false);
    }
  };

  useEffect(() => {
    (async () => {
      await loadRequests();
    })();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadSchedules(selectedId);
    } else {
      setSchedules([]);
    }
  }, [selectedId]);

  const handleCreateRequest = async () => {
    try {
      if (!description.trim()) {
        const msg = "Vui lòng nhập mô tả yêu cầu soạn lịch trình.";
        setError(msg);
        showToast({ type: "error", message: msg });
        return;
      }
      setError("");
      await api.scheduleRequestCreate({ description: description.trim() });
      setDescription("");
      await loadRequests();
      const msg = "Đã gửi yêu cầu soạn lịch trình tới ban thư ký.";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Gửi yêu cầu thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const handleDecision = async (scheduleId, status) => {
    try {
      await api.scheduleUpdate(scheduleId, { status });
      await loadSchedules(selectedId);
      await loadRequests();
      const msg =
        status === "approved"
          ? "Đã phê duyệt phiên trong lịch trình."
          : "Đã từ chối phiên trong lịch trình.";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Cập nhật trạng thái thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-6">
          Yêu cầu soạn & duyệt lịch trình
        </h1>
        {error && (
          <div className="mb-4 p-2 rounded bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Gửi yêu cầu mới */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Gửi yêu cầu cho ban thư ký</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">
              Mô tả yêu cầu soạn lịch trình (phạm vi, ngày dự kiến, lưu ý về
              phiên, keynote, phân phòng...). Ban thư ký sẽ dựa trên yêu cầu
              này để tạo các phiên cụ thể.
            </p>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Ví dụ: Soạn lịch trình cho 2 ngày hội nghị, ưu tiên xếp keynote buổi sáng, các phiên song song tối đa 3 phòng..."
            />
            <div className="mt-4 flex justify-end">
              <Button onClick={handleCreateRequest}>Gửi yêu cầu</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Danh sách yêu cầu */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-puerto-rico-600" />
                Yêu cầu từ ban tổ chức
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingReq ? (
                <p className="text-sm text-gray-500">Đang tải yêu cầu...</p>
              ) : requests.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Chưa có yêu cầu nào. Hãy gửi yêu cầu đầu tiên cho ban thư ký.
                </p>
              ) : (
                <ul className="space-y-3">
                  {requests.map((r) => (
                    <li
                      key={r.id}
                      className={`border rounded-lg p-3 text-sm cursor-pointer transition ${
                        selectedId === r.id
                          ? "border-puerto-rico-500 bg-puerto-rico-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                      onClick={() => setSelectedId(r.id)}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <p className="font-medium text-gray-900 line-clamp-2">
                          {r.description}
                        </p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 shrink-0">
                          {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-600">
                        <span>
                          Tổng phiên: {r.stats?.total || 0} (Chờ duyệt:{" "}
                          {r.stats?.pending || 0})
                        </span>
                        <span className="inline-flex items-center gap-1 text-green-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Đã duyệt: {r.stats?.approved || 0}
                        </span>
                        <span className="inline-flex items-center gap-1 text-red-600">
                          <XCircle className="w-3 h-3" />
                          Từ chối: {r.stats?.rejected || 0}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Lịch trình theo yêu cầu */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-puerto-rico-600" />
                Lịch trình do thư ký đề xuất
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedRequest ? (
                <p className="text-sm text-gray-500">
                  Hãy chọn một yêu cầu ở bên trái để xem các phiên lịch trình mà
                  ban thư ký đã soạn.
                </p>
              ) : loadingSch ? (
                <p className="text-sm text-gray-500">Đang tải lịch trình...</p>
              ) : schedules.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Chưa có phiên nào được thư ký thêm cho yêu cầu này.
                </p>
              ) : (
                <div className="space-y-3">
                  {schedules.map((s) => {
                    const d = s.startAt ? new Date(s.startAt) : null;
                    const dateText = d
                      ? d.toLocaleDateString("vi-VN")
                      : "Chưa đặt ngày";
                    const timeText = d
                      ? d.toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "";
                    return (
                      <div
                        key={s.id}
                        className="border rounded-lg p-3 text-sm flex flex-col gap-1"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {s.title || "Phiên chưa đặt tên"}
                            </p>
                            <p className="text-xs text-gray-600 flex items-center gap-2 mt-1">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-puerto-rico-600" />
                                {dateText}
                                {timeText && ` • ${timeText}`}
                              </span>
                              {s.room && (
                                <span className="inline-flex items-center gap-1">
                                  · Phòng: {s.room}
                                </span>
                              )}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              s.status === "approved"
                                ? "bg-emerald-50 text-emerald-700"
                                : s.status === "rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {s.status === "approved"
                              ? "Đã phê duyệt"
                              : s.status === "rejected"
                              ? "Đã từ chối"
                              : "Chờ duyệt"}
                          </span>
                        </div>
                        {s.note && (
                          <p className="text-xs text-gray-600 mt-1">
                            Ghi chú: {s.note}
                          </p>
                        )}
                        {s.status === "pending" && (
                          <div className="mt-2 flex gap-2 justify-end">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="text-xs border-emerald-600 text-emerald-700 hover:bg-emerald-50"
                              onClick={() =>
                                handleDecision(s.id, "approved")
                              }
                            >
                              Phê duyệt
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="text-xs border-red-600 text-red-700 hover:bg-red-50"
                              onClick={() =>
                                handleDecision(s.id, "rejected")
                              }
                            >
                              Từ chối
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default OrganizerScheduleRequests;

