import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const ChangePasswordPage = () => {
  const [provider, setProvider] = useState("local");
  const [form, setForm] = useState({
    password: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await api.getMe();
        if (mounted) setProvider(r?.user?.provider || "local");
      } catch {}
    })();
    return () => { mounted = false; };
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (provider === "google") {
        showToast({ type: "error", message: "Tài khoản Google không thể đổi mật khẩu tại đây." });
        return;
      }
      if (!form.password) throw new Error("Vui lòng nhập mật khẩu hiện tại");
      if (!form.newPassword) throw new Error("Vui lòng nhập mật khẩu mới");
      if (form.newPassword.length < 6) throw new Error("Mật khẩu mới tối thiểu 6 ký tự");
      if (form.newPassword !== form.confirmNewPassword) throw new Error("Xác nhận mật khẩu mới không khớp");

      setLoading(true);
      await api.changePassword({ currentPassword: form.password, newPassword: form.newPassword });
      showToast({ type: "success", message: "Đổi mật khẩu thành công" });
      setForm({ password: "", newPassword: "", confirmNewPassword: "" });
    } catch (e2) {
      const msg = e2?.message || "Có lỗi xảy ra";
      showToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-3xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-2">Đổi mật khẩu</h1>
        <p className="text-gray-600 mb-8">Cập nhật mật khẩu đăng nhập của bạn.</p>

        <Card>
          <CardHeader>
            <CardTitle>Mật khẩu</CardTitle>
          </CardHeader>
          <CardContent>
            {provider === "google" && (
              <div className="mb-4 p-3 rounded-lg bg-yellow-50 text-yellow-700 text-sm">
                Tài khoản Google không thể đổi mật khẩu tại đây.
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  disabled={loading || provider === "google"}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Mật khẩu mới</label>
                <input
                  type="password"
                  name="newPassword"
                  value={form.newPassword}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  disabled={loading || provider === "google"}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  name="confirmNewPassword"
                  value={form.confirmNewPassword}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  disabled={loading || provider === "google"}
                />
              </div>
              <div className="flex justify-end pt-2 items-start">
                <div className="text-right">
                  <Button type="submit" disabled={loading || provider === "google"}>
                    {loading ? "Đang lưu..." : "Lưu thay đổi"}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default ChangePasswordPage;
