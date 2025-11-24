import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin, Info } from "lucide-react";
import { api, API_BASE } from "@/lib/api";
import { showToast } from "@/components/appToast";
import ConfirmModal from "@/components/confirmModal";

const OrganizerSchedule = () => {
  const [schedule, setSchedule] = useState([]);
  const [form, setForm] = useState({
    date: "",
    time: "",
    title: "",
    room: "",
  });
  const [error, setError] = useState("");
  const [meta, setMeta] = useState(null);
  const [dateBounds, setDateBounds] = useState({ min: "", max: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    date: "",
    time: "",
    title: "",
    room: "",
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [sch, m] = await Promise.all([
          api.scheduleList(),
          api.publicMeta(),
        ]);
        setSchedule(sch);
        setMeta(m || null);

        const startRaw = m?.conferenceStartDate || m?.date || null;
        const endRaw = m?.conferenceEndDate || null;
        const start = startRaw ? new Date(startRaw) : null;
        const end = endRaw ? new Date(endRaw) : null;
        const okStart = start && !isNaN(start);
        const okEnd = end && !isNaN(end);
        const toInput = (d) => d.toISOString().slice(0, 10);
        setDateBounds({
          min: okStart ? toInput(start) : "",
          max: okEnd ? toInput(end) : "",
        });
      } catch (e) {
        setError(e?.message || "Không tải được dữ liệu");
      }
    })();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleAdd = async () => {
    try {
      if (!form.date || !form.time || !form.title || !form.room) {
        const msg = "Vui lòng điền đầy đủ ngày, giờ, tên phiên và phòng/địa điểm!";
        setError(msg);
        showToast({ type: "error", message: msg });
        return;
      }
      setError("");
      const startAt = new Date(`${form.date}T${form.time}:00`);
      await api.scheduleCreate({
        title: form.title,
        room: form.room,
        startAt,
      });
      const sch = await api.scheduleList();
      setSchedule(sch);
      setForm({ date: "", time: "", title: "", room: "" });
      const msg = "Đã thêm lịch trình";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Thêm lịch thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const startEdit = (item) => {
    if (!item.startAt) return;
    const d = new Date(item.startAt);
    const iso = d.toISOString();
    const date = iso.slice(0, 10);
    const time = iso.slice(11, 16);
    setEditingId(item.id);
    setEditForm({
      date,
      time,
      title: item.title || "",
      room: item.room || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ date: "", time: "", title: "", room: "" });
  };

  const handleSaveEdit = async () => {
    try {
      if (!editingId || !editForm.date || !editForm.time || !editForm.title || !editForm.room) {
        const msg = "Vui lòng điền đầy đủ ngày, giờ, tên phiên và phòng/địa điểm!";
        setError(msg);
        showToast({ type: "error", message: msg });
        return;
      }
      setError("");
      const startAt = new Date(`${editForm.date}T${editForm.time}:00`);
      await api.scheduleUpdate(editingId, {
        title: editForm.title,
        room: editForm.room,
        startAt,
      });
      const sch = await api.scheduleList();
      setSchedule(sch);
      setEditingId(null);
      setEditForm({ date: "", time: "", title: "", room: "" });
      const msg = "Đã cập nhật lịch trình";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Cập nhật lịch thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      await api.scheduleDelete(id);
      const sch = await api.scheduleList();
      setSchedule(sch);
      if (editingId === id) {
        setEditingId(null);
        setEditForm({ date: "", time: "", title: "", room: "" });
      }
      const msg = "Đã xoá lịch trình";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Xoá lịch thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Lập lịch trình báo cáo</h1>
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Form nhập lịch trình chi tiết */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thêm phiên / hoạt động</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Ngày</label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  min={dateBounds.min || undefined}
                  max={dateBounds.max || undefined}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Giờ</label>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Tên phiên / hoạt động
                </label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="VD: Khai mạc & Keynote #1, Phiên báo cáo A1..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Địa điểm / Phòng
                </label>
                <input
                  type="text"
                  name="room"
                  placeholder="VD: Hội trường chính, Phòng 201, Sảnh B..."
                  value={form.room}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            {meta && (dateBounds.min || dateBounds.max) && (
              <div className="mt-4 flex items-start gap-2 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3">
                <Info className="w-4 h-4 text-puerto-rico-600 mt-0.5" />
                <p>
                  Thời gian hội nghị:{" "}
                  {dateBounds.min &&
                    new Date(dateBounds.min).toLocaleDateString("vi-VN")}
                  {dateBounds.min && dateBounds.max && " – "}
                  {dateBounds.max &&
                    new Date(dateBounds.max).toLocaleDateString("vi-VN")}
                  . Vui lòng sắp lịch trình trong khoảng thời gian này để khớp
                  với trang lịch trình công khai.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <Button onClick={handleAdd}>Thêm lịch trình</Button>
            </div>
          </CardContent>
        </Card>

        {/* Bảng lịch trình */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Danh sách lịch trình</CardTitle>
              <a
                href={`${API_BASE}/api/schedule/export.csv`}
                className="text-sm px-3 py-2 rounded border hover:bg-gray-50"
              >
                Xuất CSV
              </a>
            </div>
          </CardHeader>
          <CardContent>
            {schedule.length === 0 ? (
              <p className="text-gray-500">Chưa có lịch trình nào.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        <Calendar className="inline w-4 h-4 mr-1" /> Ngày
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        <Clock className="inline w-4 h-4 mr-1" /> Giờ
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Phiên / hoạt động
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        <MapPin className="inline w-4 h-4 mr-1" /> Địa điểm / Phòng
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Hành động
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 border-b">
                          {editingId === item.id ? (
                            <input
                              type="date"
                              name="date"
                              value={editForm.date}
                              onChange={handleEditChange}
                              min={dateBounds.min || undefined}
                              max={dateBounds.max || undefined}
                              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm"
                            />
                          ) : item.startAt ? (
                            new Date(item.startAt).toLocaleDateString("vi-VN")
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-4 py-3 border-b">
                          {editingId === item.id ? (
                            <input
                              type="time"
                              name="time"
                              value={editForm.time}
                              onChange={handleEditChange}
                              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm"
                            />
                          ) : item.startAt ? (
                            new Date(item.startAt).toLocaleTimeString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-4 py-3 border-b">
                          {editingId === item.id ? (
                            <input
                              type="text"
                              name="title"
                              value={editForm.title}
                              onChange={handleEditChange}
                              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm"
                            />
                          ) : (
                            item.title || "—"
                          )}
                        </td>
                        <td className="px-4 py-3 border-b">
                          {editingId === item.id ? (
                            <input
                              type="text"
                              name="room"
                              value={editForm.room}
                              onChange={handleEditChange}
                              className="w-full border border-gray-300 rounded-lg px-2 py-1 text-sm"
                            />
                          ) : (
                            item.room
                          )}
                        </td>
                        <td className="px-4 py-3 border-b">
                          {editingId === item.id ? (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={handleSaveEdit}
                                className="text-xs px-2 py-1 rounded bg-puerto-rico-600 text-white hover:bg-puerto-rico-700"
                              >
                                Lưu
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-xs px-2 py-1 rounded border text-gray-600 hover:bg-gray-50"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => startEdit(item)}
                                className="text-xs px-2 py-1 rounded border text-puerto-rico-700 hover:bg-puerto-rico-50"
                              >
                                Sửa
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(item)}
                                className="text-xs px-2 py-1 rounded border text-red-600 hover:bg-red-50"
                              >
                                Xoá
                              </button>
                            </div>
                          )}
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
      {deleteTarget && (
        <ConfirmModal
          open={!!deleteTarget}
          title="Xoá lịch trình"
          description={
            deleteTarget.title
              ? `Phiên "${deleteTarget.title}" sẽ bị xoá khỏi lịch trình.`
              : "Phiên này sẽ bị xoá khỏi lịch trình."
          }
          confirmText="Xoá"
          cancelText="Huỷ"
          destructive
          onConfirm={async () => {
            await handleDelete(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </DefaultLayout>
  );
};

export default OrganizerSchedule;
