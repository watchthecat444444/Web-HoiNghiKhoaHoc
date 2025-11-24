import React from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Link } from "react-router-dom";
import { FileText, ClipboardList, Download, CheckCircle2, Info } from "lucide-react";

const SubmitGuide = () => {
  const steps = [
    {
      icon: Info,
      title: "Đọc thông tin và chuẩn bị",
      desc: "Xem kỹ yêu cầu, chủ đề chấp nhận, thời hạn và cấu trúc bài báo.",
    },
    {
      icon: Download,
      title: "Tải template và soạn thảo",
      desc: (
        <>
          Sử dụng template chính thức để định dạng đúng quy chuẩn. Bạn có thể tải tại {" "}
          <Link to="/templates" className="text-puerto-rico-700 hover:underline">Tài liệu/Template</Link>.
        </>
      ),
    },
    {
      icon: FileText,
      title: "Chuẩn bị nội dung bài báo",
      desc: "Bao gồm tiêu đề, tóm tắt (150–250 từ), từ khóa (3–6 từ), tác giả, đơn vị công tác và nội dung chính.",
    },
    {
      icon: ClipboardList,
      title: "Tạo tài khoản/đăng nhập",
      desc: (
        <>
          Đăng nhập để nộp bài. Nếu chưa có tài khoản, vui lòng {" "}
          <Link to="/register" className="text-puerto-rico-700 hover:underline">đăng ký</Link>.
        </>
      ),
    },
    {
      icon: CheckCircle2,
      title: "Nộp bài và xác nhận",
      desc: (
        <>
          Truy cập {" "}
          <Link to="/author/submit" className="text-puerto-rico-700 hover:underline">Nộp bài báo</Link>,
          {" "}điền thông tin, tải tệp và gửi. Theo dõi trạng thái trong mục Tác giả.
        </>
      ),
    },
  ];

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Hướng dẫn nộp bài</h1>
          <p className="text-gray-600 mt-2">Quy trình chi tiết giúp bạn chuẩn bị và gửi bài báo đúng yêu cầu của hội nghị.</p>
        </header>

        <section className="grid md:grid-cols-2 gap-6 mb-10">
          {steps.map((s, idx) => (
            <div key={idx} className="bg-white border rounded-xl p-5 flex gap-4">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-puerto-rico-100 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-puerto-rico-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{s.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{s.desc}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-4">Yêu cầu định dạng</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li>Độ dài: 6–10 trang (không tính tài liệu tham khảo).</li>
            <li>Ngôn ngữ: tiếng Việt hoặc tiếng Anh.</li>
            <li>Định dạng: theo template của hội nghị; font, cỡ chữ, căn lề đúng quy định.</li>
            <li>Tệp nộp: PDF (bắt buộc) và kèm bản Word (.doc/.docx) nếu có.</li>
            <li>Tên tệp: <code className="bg-gray-100 px-1 rounded">lastname_firstname_short-title.pdf</code>.</li>
          </ul>
        </section>

        <section className="bg-white border rounded-xl p-6 mb-10">
          <h2 className="text-xl font-semibold mb-4">Phạm vi chủ đề (gợi ý)</h2>
          <div className="grid sm:grid-cols-2 gap-2 text-sm text-gray-700">
            <span>• Trí tuệ nhân tạo, Học máy</span>
            <span>• Khoa học dữ liệu, Big Data</span>
            <span>• Mạng và An ninh mạng</span>
            <span>• IoT và Hệ thống nhúng</span>
            <span>• Thị giác máy tính, Xử lý ngôn ngữ</span>
            <span>• Hệ thống thông tin, Công nghệ phần mềm</span>
          </div>
        </section>

        <section className="bg-white border rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Lưu ý</h2>
          <ul className="list-disc pl-5 text-sm text-gray-700 space-y-2">
            <li>Bài báo phải là công trình gốc, chưa công bố nơi khác.</li>
            <li>Đảm bảo trích dẫn đầy đủ và tuân thủ đạo đức nghiên cứu.</li>
            <li>Sau khi gửi, bạn có thể chỉnh sửa trước hạn chót nếu cần.</li>
            <li>Mọi thắc mắc vui lòng liên hệ trang <Link to="/contact" className="text-puerto-rico-700 hover:underline">Liên hệ</Link>.</li>
          </ul>
        </section>
      </div>
    </DefaultLayout>
  );
};

export default SubmitGuide;
