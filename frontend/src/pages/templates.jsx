import React from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Download, FileText, FileCode2 } from "lucide-react";
import { API_BASE } from "@/lib/api";

const PublicTemplates = () => {
  const items = [
    {
      name: "Template Word (IEEE A4)",
      desc: "Mẫu Word chính thức, khổ A4, định dạng IEEE",
      href: `${API_BASE}/downloads/public/Conference-template-A4-IEEE.doc`,
      icon: FileText,
    },
    {
      name: "Template LaTeX",
      desc: "Mẫu LaTeX chính thức cho bài báo",
      href: `${API_BASE}/downloads/public/template-latex.tex`,
      icon: FileCode2,
    },
    {
      name: "Template Markdown",
      desc: "Mẫu Markdown đơn giản (tham khảo)",
      href: `${API_BASE}/downloads/public/template-markdown.md`,
      icon: FileText,
    },
  ];

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Tài liệu & Template</h1>
          <p className="text-gray-600 mt-2">
            Tải về các mẫu định dạng để soạn thảo bài báo đúng quy chuẩn của hội nghị.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {items.map((t) => (
            <div key={t.name} className="bg-white border rounded-xl p-5 flex items-start gap-4">
              <div className="shrink-0 w-12 h-12 rounded-lg bg-puerto-rico-100 flex items-center justify-center">
                <t.icon className="w-6 h-6 text-puerto-rico-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{t.name}</h3>
                <p className="text-gray-600 text-sm mt-1 mb-3">{t.desc}</p>
                <a href={t.href} download className="inline-flex items-center gap-2 text-puerto-rico-700 hover:text-puerto-rico-800 font-medium">
                  <Download className="w-4 h-4" /> Tải xuống
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-sm text-gray-600">
          Nếu bạn cần file Word/PDF, vui lòng liên hệ Ban tổ chức hoặc theo dõi mục này — chúng tôi sẽ cập nhật sớm.
        </div>
      </div>
    </DefaultLayout>
  );
};

export default PublicTemplates;
