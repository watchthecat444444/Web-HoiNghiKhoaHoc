import React, { useState } from "react";
import { Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      showToast({ type: "error", message: "Vui lòng nhập email." });
      return;
    }
    try {
      setLoading(true);
      await api.forgotPassword(email);
      showToast({
        type: "success",
        message: "Hướng dẫn đặt lại mật khẩu đã được gửi vào Email của bạn!",
      });
    } catch (err) {
      const msg = err?.message || "Có lỗi xảy ra";
      showToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🔑</div>
          <h2 className="text-2xl font-bold text-gray-900">Quên mật khẩu</h2>
          <p className="text-gray-600">
            Nhập email của bạn để đặt lại mật khẩu
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 transition-colors"
                placeholder="example@dlu.edu.vn"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-puerto-rico-600 to-puerto-rico-700 text-white py-2.5 rounded-lg hover:from-puerto-rico-700 hover:to-puerto-rico-800 focus:ring-2 focus:ring-puerto-rico-500 focus:ring-offset-2 transition-all duration-200 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Đang gửi..." : "Gửi yêu cầu"}
          </button>
        </form>

        <div className="text-center mt-6 text-gray-600">
          <Link to="/login" className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium">
            ← Quay lại đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
