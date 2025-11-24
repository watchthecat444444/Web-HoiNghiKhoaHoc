import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { CalendarDays, Clock, MapPin, ChevronRight } from "lucide-react";
import { api } from "@/lib/api";

export default function PublicSchedule() {
  const [meta, setMeta] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [m, sch] = await Promise.all([
          api.publicMeta(),
          api.publicScheduleList(),
        ]);
        setMeta(m || null);
        setItems(Array.isArray(sch) ? sch : []);
      } catch (e) {
        setError(e?.message || "Không tải được lịch trình");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const days = useMemo(() => {
    if (!items || items.length === 0) return [];

    const byDateKey = new Map();
    for (const it of items) {
      if (!it.startAt) continue;
      const d = new Date(it.startAt);
      if (!d || isNaN(d)) continue;
      const key = d.toISOString().slice(0, 10); // yyyy-mm-dd
      if (!byDateKey.has(key)) byDateKey.set(key, []);
      const timeText = d.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      byDateKey.get(key).push({
        id: it.id,
        title: it.title || "Bài báo",
        room: it.room || "",
        timeText,
      });
    }

    // Sort items inside each day
    for (const [key, arr] of byDateKey.entries()) {
      arr.sort((a, b) => (a.timeText < b.timeText ? -1 : a.timeText > b.timeText ? 1 : 0));
      byDateKey.set(key, arr);
    }

    // Chỉ hiển thị các ngày thực sự có phiên
    return Array.from(byDateKey.entries())
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, arr], idx) => {
        const d = new Date(key);
        return {
          dateKey: key,
          dateText: d.toLocaleDateString("vi-VN"),
          title: `Ngày ${idx + 1}`,
          items: arr,
        };
      });
  }, [items]);

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center bg-puerto-rico-100 text-puerto-rico-800 text-sm font-medium px-4 py-2 rounded-full mb-4">
            <CalendarDays className="w-4 h-4 mr-2" /> Lịch trình hội nghị
          </div>
          <h1 className="text-3xl font-bold">Lịch trình tổng quan</h1>
          <p className="text-gray-600 mt-2">
            Tham khảo các phiên báo cáo, keynote và hoạt động chính theo lịch
            mà ban thư ký đã sắp xếp.
          </p>
        </header>

        {loading && (
          <p className="text-center text-gray-500">Đang tải lịch trình...</p>
        )}
        {!loading && error && (
          <p className="text-center text-red-600 text-sm">{error}</p>
        )}

        {!loading && !error && days.length === 0 && (
          <p className="text-center text-gray-500">
            Lịch trình đang được ban thư ký cập nhật. Vui lòng quay lại sau.
          </p>
        )}

        {!loading && !error && days.length > 0 && (
          <div className="space-y-8">
            {days.map((d) => (
              <section
                key={d.dateKey}
                className="bg-white border rounded-2xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b bg-gray-50 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {d.title}
                    </h2>
                    <p className="text-sm text-gray-600">{d.dateText}</p>
                  </div>
                </div>
                <ul className="divide-y">
                  {d.items.map((it) => (
                    <li
                      key={it.id}
                      className="px-6 py-4 flex items-center gap-4"
                    >
                      <span className="shrink-0 inline-flex items-center text-sm text-gray-700">
                        <Clock className="w-4 h-4 text-puerto-rico-600 mr-2" />{" "}
                        {it.timeText}
                      </span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{it.title}</p>
                        {it.room && (
                          <p className="text-sm text-gray-600 inline-flex items-center">
                            <MapPin className="w-4 h-4 mr-1 text-puerto-rico-600" />{" "}
                            {it.room}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </li>
                  ))}
                  {d.items.length === 0 && (
                    <li className="px-6 py-4 text-sm text-gray-500">
                      Chưa có phiên nào được xếp lịch cho ngày này.
                    </li>
                  )}
                </ul>
              </section>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-500 mt-8 text-center">
          Lịch trình có thể thay đổi. Vui lòng kiểm tra thường xuyên để cập
          nhật mới nhất.
        </p>
      </div>
    </DefaultLayout>
  );
}
