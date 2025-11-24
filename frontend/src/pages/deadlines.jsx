import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { CalendarDays, Clock, AlertTriangle, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

export default function DeadlinesPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const meta = await api.publicMeta();
        const raw = [
          {
            rawDate: meta?.deadlineSubmit || null,
            title: "Hạn cuối nộp bài",
          },
          {
            rawDate: meta?.deadlineReview || null,
            title: "Thời hạn phản biện",
          },
          {
            rawDate: meta?.deadlineNotification || null,
            title: "Thông báo kết quả phản biện",
          },
          {
            rawDate: meta?.deadlineRevision || null,
            title: "Hạn nộp bản sửa (camera-ready)",
          },
          {
            rawDate: meta?.deadlineRegistration || null,
            title: "Hạn đăng ký tham dự",
          },
          {
            rawStart: meta?.conferenceStartDate || meta?.date || null,
            rawEnd: meta?.conferenceEndDate || null,
            title: "Thời gian tổ chức hội nghị",
            isRange: true,
          },
        ];

        const built = raw
          .map((item) => {
            if (item.isRange) {
              const start = item.rawStart ? new Date(item.rawStart) : null;
              const end = item.rawEnd ? new Date(item.rawEnd) : null;
              const okStart = start && !isNaN(start);
              const okEnd = end && !isNaN(end);
              let dateText = "Đang cập nhật";
              if (okStart && okEnd) {
                dateText = `${start.toLocaleDateString("vi-VN")} – ${end.toLocaleDateString("vi-VN")}`;
              } else if (okStart) {
                dateText = start.toLocaleDateString("vi-VN");
              }
              return { title: item.title, date: dateText, sortDate: okStart ? start : null };
            }
            const d = item.rawDate ? new Date(item.rawDate) : null;
            const ok = d && !isNaN(d);
            return {
              title: item.title,
              date: ok ? d.toLocaleDateString("vi-VN") : "Đang cập nhật",
              sortDate: ok ? d : null,
            };
          })
          .filter((x) => x.sortDate)
          .sort((a, b) => a.sortDate - b.sortDate)
          .map(({ sortDate, ...rest }) => rest);

        setItems(built);
      } catch {
        setItems([]);
      }
    })();
  }, []);
  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8 text-center">
          <div className="inline-flex items-center bg-puerto-rico-100 text-puerto-rico-800 text-sm font-medium px-4 py-2 rounded-full mb-3">
            <CalendarDays className="w-4 h-4 mr-2" /> Hạn nộp & Mốc thời gian
          </div>
          <h1 className="text-3xl font-bold">Các mốc thời gian quan trọng</h1>
          <p className="text-gray-600 mt-2">Theo dõi để không bỏ lỡ cơ hội tham gia và công bố.</p>
        </header>

        <section className="bg-white border rounded-2xl p-6">
          <ul className="divide-y">
            {items.map((d) => (
              <li key={d.title} className="py-4 flex items-center gap-4">
                <div className="shrink-0 w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-puerto-rico-600" />
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-medium">{d.title}</p>
                  <p className="text-gray-600 text-sm">{d.date}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              Thời hạn có thể được điều chỉnh tùy theo tiến độ phản biện. Hãy kiểm tra thường xuyên để cập nhật mới nhất.
            </div>
          </div>

          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              Múi giờ áp dụng: GMT+7 (Việt Nam). Bài nộp sau thời hạn sẽ không được xem xét trừ trường hợp đặc biệt.
            </div>
          </div>
        </section>
      </div>
    </DefaultLayout>
  );
}
