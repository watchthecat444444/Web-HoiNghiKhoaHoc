import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import { api, API_BASE } from "@/lib/api";
import { showToast } from "@/components/appToast";

const AdminSettings = () => {
  const [form, setForm] = useState({
    conferenceName: "",
    theme: "",
    conferenceStartDate: "",
    conferenceEndDate: "",
    location: "",
    description: "",
    speakers: [],
    deadlineSubmit: "",
    deadlineReview: "",
    deadlineRevision: "",
    deadlineNotification: "",
    deadlineRegistration: "",
    brochureUrl: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const s = await api.getSettings();
        setForm({
          conferenceName: s.conferenceName || "",
          theme: s.theme || "",
          conferenceStartDate: s.conferenceStartDate
            ? new Date(s.conferenceStartDate).toISOString().slice(0, 10)
            : s.date
            ? new Date(s.date).toISOString().slice(0, 10)
            : "",
          conferenceEndDate: s.conferenceEndDate
            ? new Date(s.conferenceEndDate).toISOString().slice(0, 10)
            : "",
          location: s.location || "",
          description: s.description || "",
          speakers: Array.isArray(s.speakers) ? s.speakers : [],
          deadlineSubmit: s.deadlineSubmit ? new Date(s.deadlineSubmit).toISOString().slice(0,10) : "",
          deadlineReview: s.deadlineReview ? new Date(s.deadlineReview).toISOString().slice(0,10) : "",
          deadlineRevision: s.deadlineRevision ? new Date(s.deadlineRevision).toISOString().slice(0,10) : "",
          deadlineNotification: s.deadlineNotification ? new Date(s.deadlineNotification).toISOString().slice(0,10) : "",
          deadlineRegistration: s.deadlineRegistration ? new Date(s.deadlineRegistration).toISOString().slice(0,10) : "",
          brochureUrl: s.brochureUrl || "",
        });
      } catch (e) { setError(e?.message || 'Không tải được cài đặt'); }
    })();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSpeakerChange = (index, field, value) => {
    setForm((prev) => {
      const next = Array.isArray(prev.speakers) ? [...prev.speakers] : [];
      next[index] = { ...(next[index] || {}), [field]: value };
      return { ...prev, speakers: next };
    });
  };

  const addSpeaker = () => {
    setForm((prev) => ({
      ...prev,
      speakers: [...(prev.speakers || []), { name: "", title: "", topic: "", org: "" }],
    }));
  };

  const removeSpeaker = (index) => {
    setForm((prev) => {
      const next = [...(prev.speakers || [])];
      next.splice(index, 1);
      return { ...prev, speakers: next };
    });
  };

  const savePartial = async (payload, successText) => {
    try {
      setError("");
      setMessage("");
      await api.updateSettings(payload);
      const msg = successText || "Cài đặt đã được lưu thành công!";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || 'Lưu thất bại';
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const handleSaveGeneral = async () => {
    await savePartial(
      {
        conferenceName: form.conferenceName || "",
        theme: form.theme || "",
        conferenceStartDate: form.conferenceStartDate || null,
        conferenceEndDate: form.conferenceEndDate || null,
        location: form.location || "",
        description: form.description || "",
      },
      "Đã lưu thông tin chung"
    );
  };

  const handleSaveSpeakers = async () => {
    await savePartial(
      {
        speakers: Array.isArray(form.speakers)
          ? form.speakers.filter(
              (sp) =>
                (sp?.name && sp.name.trim()) ||
                (sp?.title && sp.title.trim()) ||
                (sp?.topic && sp.topic.trim()) ||
                (sp?.org && sp.org.trim())
            )
          : [],
      },
      "Đã lưu danh sách diễn giả"
    );
  };

  const handleSaveDeadlines = async () => {
    await savePartial(
      {
        deadlineSubmit: form.deadlineSubmit || null,
        deadlineReview: form.deadlineReview || null,
        deadlineRevision: form.deadlineRevision || null,
        deadlineNotification: form.deadlineNotification || null,
        deadlineRegistration: form.deadlineRegistration || null,
      },
      "Đã lưu hạn nộp bài & phản biện"
    );
  };

  const handleSaveBrochure = async () => {
    await savePartial(
      {
        brochureUrl: form.brochureUrl || "",
      },
      "Đã lưu đường dẫn brochure"
    );
  };

  const handleBrochureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      setError("");
      setMessage("");
      const { url } = await api.uploadBrochure(file);
      setForm((prev) => ({ ...prev, brochureUrl: url || "" }));
      const msg = "Tải brochure thành công!";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Tải brochure thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
      setUploading(false);
      // reset input value so same file can be re-selected
      e.target.value = "";
    }
  };

  // Backup/Restore đã loại bỏ theo yêu cầu

  return (
    <DefaultLayout>
      <div className="max-w-4xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Cài đặt hệ thống</h1>

        {/* Thông tin hội nghị */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thông tin chung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tên hội nghị</label>
              <input
                type="text"
                name="conferenceName"
                value={form.conferenceName}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Chủ đề</label>
              <input
                type="text"
                name="theme"
                value={form.theme}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Ngày khai mạc</label>
                <input
                  type="date"
                  name="conferenceStartDate"
                  value={form.conferenceStartDate}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Ngày bế mạc</label>
                <input
                  type="date"
                  name="conferenceEndDate"
                  value={form.conferenceEndDate}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Địa điểm</label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mô tả ngắn</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 min-h-[80px] text-sm"
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={handleSaveGeneral}>
                Lưu thông tin chung
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Diễn giả chính */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Diễn giả chính</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(form.speakers && form.speakers.length ? form.speakers : [{ name: "", title: "", topic: "", org: "" }]).map(
              (sp, idx) => (
                <div key={idx} className="border border-gray-200 rounded-xl p-4 space-y-3">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Họ tên</label>
                      <input
                        type="text"
                        value={sp.name || ""}
                        onChange={(e) => handleSpeakerChange(idx, "name", e.target.value)}
                        placeholder="Ví dụ: TS. Nguyễn Văn An"
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Chức danh</label>
                      <input
                        type="text"
                        value={sp.title || ""}
                        onChange={(e) => handleSpeakerChange(idx, "title", e.target.value)}
                        placeholder="Giám đốc Viện AI Quốc gia"
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Đơn vị</label>
                      <input
                        type="text"
                        value={sp.org || ""}
                        onChange={(e) => handleSpeakerChange(idx, "org", e.target.value)}
                        placeholder="Viện Trí tuệ Nhân tạo Việt Nam"
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Chủ đề trình bày</label>
                      <input
                        type="text"
                        value={sp.topic || ""}
                        onChange={(e) => handleSpeakerChange(idx, "topic", e.target.value)}
                        placeholder="Tương lai của AI trong giáo dục"
                        className="w-full border rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                  {form.speakers && form.speakers.length > 1 && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeSpeaker(idx)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Xóa diễn giả
                      </button>
                    </div>
                  )}
                </div>
              )
            )}
            <div>
              <Button type="button" variant="outline" onClick={addSpeaker}>
                Thêm diễn giả
              </Button>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={handleSaveSpeakers}>
                Lưu diễn giả chính
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Deadline */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>
              <Calendar className="w-5 h-5 inline mr-2" /> Hạn nộp bài & phản biện
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Hạn nộp bài
              </label>
              <input
                type="date"
                name="deadlineSubmit"
                value={form.deadlineSubmit}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Hạn phản biện
              </label>
              <input
                type="date"
                name="deadlineReview"
                value={form.deadlineReview}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Hạn nộp bài sửa đổi
              </label>
              <input
                type="date"
                name="deadlineRevision"
                value={form.deadlineRevision}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={handleSaveDeadlines}>
                Lưu hạn nộp & phản biện
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tài liệu */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Tài liệu & Brochure</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tải file brochure (PDF)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleBrochureUpload}
                disabled={uploading}
                className="block w-full text-sm text-gray-700"
              />
              {uploading && (
                <p className="text-xs text-gray-500 mt-1">Đang tải lên...</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Hoặc nhập đường dẫn brochure (PDF, website...)</label>
              <input
                type="text"
                name="brochureUrl"
                value={form.brochureUrl}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
              {form.brochureUrl && (
                <a
                  href={/^https?:\/\//i.test(form.brochureUrl) ? form.brochureUrl : `${API_BASE}${form.brochureUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-puerto-rico-600 hover:text-puerto-rico-700"
                >
                  Xem brochure hiện tại
                </a>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <Button type="button" onClick={handleSaveBrochure}>
                Lưu brochure
              </Button>
            </div>
          </CardContent>
        </Card>


        {/* Khu vực sao lưu/khôi phục đã được loại bỏ */}
      </div>
    </DefaultLayout>
  );
};

export default AdminSettings;
