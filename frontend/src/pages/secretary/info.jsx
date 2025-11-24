import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const OrganizerInfo = () => {
  const [info, setInfo] = useState({ name: "", theme: "", date: "", location: "", description: "", news: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const s = await api.getSettings();
        setInfo({
          name: s.conferenceName || "",
          theme: s.theme || "",
          date: s.date ? new Date(s.date).toISOString().slice(0, 10) : "",
          location: s.location || "",
          description: s.description || "",
          news: Array.isArray(s.news) ? s.news : [],
        });
      } catch {}
      setLoading(false);
    })();
  }, []);

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings({
        conferenceName: info.name,
        theme: info.theme,
        date: info.date || null,
        location: info.location,
        description: info.description,
        news: info.news,
      });
      showToast({
        type: "success",
        message: "Thông tin hội nghị đã được cập nhật!",
      });
    } catch (e2) {
      showToast({
        type: "error",
        message: e2?.message || "Cập nhật thất bại",
      });
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Cập nhật thông tin hội nghị</h1>
        {loading && <p className="text-gray-500">Đang tải...</p>}

        <Card>
          <CardHeader>
            <CardTitle>Thông tin sự kiện</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Tên sự kiện</label>
                <input
                  type="text"
                  name="name"
                  value={info.name}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Chủ đề</label>
                <input
                  type="text"
                  name="theme"
                  value={info.theme}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Ngày tổ chức</label>
                  <input
                    type="date"
                    name="date"
                    value={info.date}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Địa điểm</label>
                  <input
                    type="text"
                    name="location"
                    value={info.location}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-4 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mô tả</label>
                <textarea
                  name="description"
                  rows={4}
                  value={info.description}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-4 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tin tức</label>
                <textarea
                  name="news"
                  rows={3}
                  value={info.news.join("\n")}
                  onChange={(e) =>
                    setInfo({ ...info, news: e.target.value.split("\n") })
                  }
                  className="w-full border rounded-lg px-4 py-2"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Mỗi dòng là một tin tức
                </p>
              </div>

              <div className="flex justify-end">
                <Button type="submit">Lưu thông tin</Button>
              </div>
            </form>
          </CardContent>
        </Card>

      </div>
    </DefaultLayout>
  );
};

export default OrganizerInfo;
