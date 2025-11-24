import React, { useMemo, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useMemo(() => params.get("token") || "", [params]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return setError("Liên kết không hợp lệ hoặc đã hết hạn.");
    if (!password || password.length < 6) return setError("Mật khẩu tối thiểu 6 ký tự.");
    if (password !== confirm) return setError("Nhập lại mật khẩu chưa khớp.");
    try {
      setError("");
      await api.resetPassword({ token, password });
      setMessage("Đặt lại mật khẩu thành công. Chuyển về trang đăng nhập...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🔐</div>
          <h2 className="text-2xl font-bold text-gray-900">Đặt lại mật khẩu</h2>
          <p className="text-gray-600">Nhập mật khẩu mới cho tài khoản của bạn</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu mới</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nhập lại mật khẩu</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-puerto-rico-600 to-puerto-rico-700 text-white py-2.5 rounded-lg hover:from-puerto-rico-700 hover:to-puerto-rico-800 focus:ring-2 focus:ring-puerto-rico-500 focus:ring-offset-2 transition-all duration-200 font-semibold"
          >
            Xác nhận
          </button>
          {message && (
            <div className="mt-3 p-2 bg-green-50 text-green-600 rounded-lg text-sm text-center">{message}</div>
          )}
          {error && !message && (
            <div className="mt-3 p-2 bg-red-50 text-red-600 rounded-lg text-sm text-center">{error}</div>
          )}
        </form>

        <div className="text-center mt-6 text-gray-600">
          <Link to="/login" className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
