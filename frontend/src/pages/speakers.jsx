import React from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { User as UserIcon, Mic2, Building2, Globe2 } from "lucide-react";

const SPEAKERS = [
  {
    name: "TS. Nguyễn Văn An",
    title: "Giám đốc Viện AI Quốc gia",
    topic: "Tương lai của AI trong giáo dục",
    org: "Viện Trí tuệ Nhân tạo Việt Nam",
  },
  {
    name: "PGS.TS. Trần Thị Bình",
    title: "Trưởng khoa CNTT - ĐH Bách Khoa",
    topic: "Blockchain và ứng dụng thực tế",
    org: "Đại học Bách Khoa",
  },
  {
    name: "TS. Lê Hoàng Cường",
    title: "Chuyên gia An ninh mạng",
    topic: "Cybersecurity trong kỷ nguyên số",
    org: "CyberLab",
  },
  {
    name: "GS. Phạm Minh Dũng",
    title: "Chuyên gia Khoa học dữ liệu",
    topic: "Large Language Models: Hiện trạng và thách thức",
    org: "Viện Nghiên cứu Khoa học Dữ liệu",
  },
];

export default function SpeakersPage() {
  return (
    <DefaultLayout>
      <div className="max-w-7xl mx-auto py-10 px-4">
        <header className="text-center mb-10">
          <h1 className="text-3xl font-bold">Diễn giả</h1>
          <p className="text-gray-600 mt-2">Gặp gỡ các chuyên gia sẽ chia sẻ nghiên cứu và kinh nghiệm tại hội nghị.</p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SPEAKERS.map((sp) => (
            <div key={sp.name} className="bg-white border rounded-2xl p-6 hover:shadow-lg transition">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-puerto-rico-100 to-purple-100 flex items-center justify-center mb-4">
                  <UserIcon className="w-10 h-10 text-puerto-rico-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{sp.name}</h3>
                <p className="text-puerto-rico-600 font-medium">{sp.title}</p>
                <div className="mt-3 w-full text-left text-sm text-gray-700 space-y-1">
                  <p className="flex items-center gap-2"><Mic2 className="w-4 h-4 text-puerto-rico-600" /> {sp.topic}</p>
                  <p className="flex items-center gap-2"><Building2 className="w-4 h-4 text-puerto-rico-600" /> {sp.org}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center text-sm text-gray-600 flex items-center justify-center gap-2">
          <Globe2 className="w-4 h-4" /> Danh sách diễn giả có thể được cập nhật khi gần đến sự kiện.
        </div>
      </div>
    </DefaultLayout>
  );
}
