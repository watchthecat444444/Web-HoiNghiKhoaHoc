import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Users, CalendarDays, MapPin, Sparkles, Target, BookOpen } from "lucide-react";
import { api } from "@/lib/api";

export default function AboutPage() {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const m = await api.publicMeta();
        setMeta(m || null);
      } catch {
        setMeta(null);
      }
    })();
  }, []);

  const dateText = (() => {
    const startRaw = meta?.conferenceStartDate || meta?.date || null;
    const endRaw = meta?.conferenceEndDate || null;
    const start = startRaw ? new Date(startRaw) : null;
    const end = endRaw ? new Date(endRaw) : null;
    const okStart = start && !isNaN(start);
    const okEnd = end && !isNaN(end);

    if (okStart && okEnd) {
      return `${start.toLocaleDateString("vi-VN")} – ${end.toLocaleDateString(
        "vi-VN"
      )}`;
    }
    if (okStart) {
      return start.toLocaleDateString("vi-VN");
    }
    return "Đang cập nhật";
  })();

  const locationText = meta?.location || "Đang cập nhật";

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Giới thiệu hội nghị</h1>
          <p className="text-gray-600 mt-2">Nền tảng kết nối cộng đồng nghiên cứu, chia sẻ tri thức và thúc đẩy đổi mới trong lĩnh vực CNTT và khoa học máy tính.</p>
        </header>

        <section className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white border rounded-xl p-5">
            <div className="w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center mb-3">
              <CalendarDays className="w-5 h-5 text-puerto-rico-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Thời gian</h3>
            <p className="text-gray-600 text-sm mt-1">{dateText}</p>
          </div>
          <div className="bg-white border rounded-xl p-5">
            <div className="w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center mb-3">
              <MapPin className="w-5 h-5 text-puerto-rico-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Địa điểm</h3>
            <p className="text-gray-600 text-sm mt-1">{locationText}</p>
          </div>
          <div className="bg-white border rounded-xl p-5">
            <div className="w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-puerto-rico-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Quy mô</h3>
            <p className="text-gray-600 text-sm mt-1">1000+ người tham dự, 150+ reviewer</p>
          </div>
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <Target className="w-5 h-5 text-puerto-rico-600" /> Sứ mệnh
          </h2>
          <p className="text-gray-700 text-sm">
            Tạo môi trường học thuật cởi mở, hỗ trợ công bố và lan toả các nghiên cứu chất lượng cao;
            tăng cường hợp tác giữa viện trường và doanh nghiệp; định hướng phát triển công nghệ bền vững.
          </p>
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-puerto-rico-600" /> Lĩnh vực trọng tâm
          </h2>
          <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-700">
            <span>• Trí tuệ nhân tạo, Học máy</span>
            <span>• Khoa học dữ liệu, Big Data</span>
            <span>• An ninh mạng, Mạng máy tính</span>
            <span>• IoT, Hệ thống nhúng</span>
            <span>• Xử lý ngôn ngữ, Thị giác máy tính</span>
            <span>• Hệ thống thông tin, Công nghệ phần mềm</span>
          </div>
        </section>

        <section className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-puerto-rico-600" /> Điểm nổi bật
          </h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li>Diễn giả uy tín trong và ngoài nước.</li>
            <li>Quy trình phản biện đôi, minh bạch và công bằng.</li>
            <li>Hỗ trợ template và hướng dẫn nộp bài chi tiết.</li>
          </ul>
        </section>
      </div>
    </DefaultLayout>
  );
}
