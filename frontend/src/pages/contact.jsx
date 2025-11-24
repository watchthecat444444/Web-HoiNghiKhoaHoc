import React, { useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/appToast";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Hiện tại chưa có API gửi liên hệ; chỉ hiển thị thông báo
    setSubmitted(true);
    showToast({
      type: "success",
      message: "Cảm ơn bạn! Chúng tôi đã ghi nhận thông tin.",
    });
  };

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-6">Liên hệ Ban Tổ chức</h1>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin liên hệ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-gray-700">
              <p>
                Email: <a className="text-puerto-rico-600" href="2212403@dlu.edu.vn">2212403@dlu.edu.vn</a>
              </p>
              <p>
                Điện thoại: <span className="font-medium">(024) 3 123 4567</span>
              </p>
              <p>
                Địa chỉ: TP. Đà Lạt, Lâm Đồng, Việt Nam
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gửi câu hỏi</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <p className="text-sm text-gray-600">
                  Cảm ơn bạn! Chúng tôi đã ghi nhận thông tin.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Họ và tên</label>
                    <input
                      className="w-full border rounded-lg px-4 py-2"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      className="w-full border rounded-lg px-4 py-2"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@dlu.edu.vn"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Nội dung</label>
                    <textarea
                      rows={4}
                      className="w-full border rounded-lg px-4 py-2"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Câu hỏi của bạn..."
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit">Gửi</Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DefaultLayout>
  );
}
