import React from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Link } from "react-router-dom";
import { ClipboardCheck, Star, BookOpen, Target, Sparkles, PenTool, Info } from "lucide-react";

const rows = [
  {
    icon: Sparkles,
    title: "Tính mới (Originality)",
    desc: "Mức độ mới mẻ của ý tưởng/phương pháp so với các công trình trước đây.",
  },
  {
    icon: Target,
    title: "Liên quan (Relevance)",
    desc: "Mức độ phù hợp với chủ đề/phạm vi của hội nghị.",
  },
  {
    icon: BookOpen,
    title: "Chất lượng kỹ thuật",
    desc: "Độ vững chắc của phương pháp, thực nghiệm, phân tích và kết luận.",
  },
  {
    icon: PenTool,
    title: "Trình bày (Clarity)",
    desc: "Bố cục, ngôn ngữ, hình vẽ/bảng biểu, và khả năng truyền tải ý tưởng.",
  },
  {
    icon: Star,
    title: "Đóng góp (Significance)",
    desc: "Tác động tiềm năng đến cộng đồng nghiên cứu hoặc ứng dụng thực tế.",
  },
];

export default function CriteriaPage() {
  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Tiêu chí đánh giá bài báo</h1>
          <p className="text-gray-600 mt-2">Hướng dẫn chấm điểm và khuyến nghị dành cho phản biện viên, nhằm đảm bảo quá trình đánh giá minh bạch và nhất quán.</p>
        </header>
        <section className="grid md:grid-cols-2 gap-6 mb-10">
          {rows.map((r) => (
            <div key={r.title} className="bg-white border rounded-xl p-5 flex gap-4">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center">
                <r.icon className="w-5 h-5 text-puerto-rico-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{r.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{r.desc}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-4">Thang điểm gợi ý (1–5)</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li>5 — Xuất sắc: Đóng góp rõ rệt, phương pháp chắc chắn, trình bày rất tốt.</li>
            <li>4 — Tốt: Có đóng góp mới, thực nghiệm/ phân tích tốt, trình bày tốt.</li>
            <li>3 — Khá: Có ý tưởng/ứng dụng đáng quan tâm, cần cải thiện để đạt chuẩn xuất bản.</li>
            <li>2 — Yếu: Thiếu độ tin cậy hoặc liên quan; cần chỉnh sửa lớn.</li>
            <li>1 — Rất yếu: Không phù hợp phạm vi hoặc chất lượng chưa đạt.</li>
          </ul>
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-4">Khuyến nghị nhận bài</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li><b>Nhận (Accept):</b> Điểm trung bình ≥ 4 và không có vấn đề nghiêm trọng.</li>
            <li><b>Nhận có sửa (Minor Revision):</b> 3.5–4, cần chỉnh nhẹ (trình bày/thiếu chi tiết nhỏ).</li>
            <li><b>Sửa lớn (Major Revision):</b> 3–3.4, cần bổ sung thực nghiệm/ phân tích/ chứng minh.</li>
            <li><b>Từ chối (Reject):</b> &lt; 3 hoặc có vấn đề nền tảng (đạo văn, sai phương pháp,...).</li>
          </ul>
        </section>

        <section className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-puerto-rico-600" /> Lưu ý dành cho phản biện
          </h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li>Tránh xung đột lợi ích; báo cáo nếu có nghi ngờ.</li>
            <li>Đánh giá khách quan, nêu rõ điểm mạnh/yếu và đề xuất cụ thể.</li>
            <li>Không chia sẻ bản thảo hoặc nội dung đánh giá ra bên ngoài.</li>
          </ul>
          <p className="text-sm text-gray-700 mt-4">
            Tác giả có thể tham khảo <Link to="/submit-guide" className="text-puerto-rico-700 hover:underline">Hướng dẫn nộp bài</Link> và tải
            {" "}<Link to="/templates" className="text-puerto-rico-700 hover:underline">Template</Link> để đảm bảo chuẩn định dạng.
          </p>
          <p className="text-xs text-gray-500 mt-4 flex items-center gap-2">
            <Info className="w-4 h-4" /> Tiêu chí trên chỉ mang tính tham khảo. Quyết định cuối cùng do Ban tổ chức xét duyệt tổng hợp.
          </p>
        </section>
      </div>
    </DefaultLayout>
  );
}
