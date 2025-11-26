import React, { useState } from "react";
import { Lock, Mail, User, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import logoFull from "@/assets/logo-full.png";
import { api } from "@/lib/api";
import { routeForUser } from "@/lib/auth";
import { useNavigate } from "react-router-dom";
import GoogleLoginButton from "@/components/auth/googleLoginButton";

const Register = () => {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // Backend nhận {username, password, email, firstName, lastName}
      // Dùng email là username, đồng thời lưu họ tên
      await api.register({
        username: email,
        password,
        email,
        firstName,
        lastName,
      });
      // Backend đã tự đăng nhập, lấy session và điều hướng theo role
      const s = await api.session();
      navigate(routeForUser(s.user));
    } catch (err) {
      setError(err.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-100">
        <div className="text-center mb-8">
          <img src={logoFull} alt="Hội Nghị Khoa Học 2025" className="h-12 w-auto mx-auto mb-2" />
          <h2 className="text-2xl font-bold text-gray-900">Đăng ký</h2>
          <p className="text-gray-600">
            Tạo tài khoản để tham gia Hội Nghị Khoa Học 2025
          </p>
      </div>
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Họ & tên đệm + Tên */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Họ và tên đệm
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 transition-colors"
                  placeholder="Nguyễn Văn"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 transition-colors"
                  placeholder="A"
                />
              </div>
            </div>
          </div>

          {/* Email */}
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
              />
            </div>
          </div>

          {/* Mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mật khẩu
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Xác nhận mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-puerto-rico-500 focus:border-puerto-rico-500 transition-colors"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-puerto-rico-600 to-puerto-rico-700 text-white py-2.5 rounded-lg hover:from-puerto-rico-700 hover:to-puerto-rico-800 focus:ring-2 focus:ring-puerto-rico-500 focus:ring-offset-2 transition-all duration-200 font-semibold disabled:opacity-60"
          >
            {loading ? "Đang xử lý..." : "Đăng ký"}
          </button>
        </form>

        {/* Google sign-in below submit button */}
        <div className="mt-4">
          <div className="flex items-center gap-3 text-sm text-gray-500 my-4">
            <div className="flex-1 h-px bg-gray-200" />
            <span>Hoặc</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          <div className="flex justify-center">
            <GoogleLoginButton
              text="signup_with"
              onSuccess={async (idToken) => {
                try {
                await api.googleLogin(idToken);
                const s = await api.session();
                navigate(routeForUser(s.user));
              } catch (e) {
                  setError(e?.message || 'Đăng nhập Google thất bại');
                }
              }}
            />
          </div>
        </div>

        <div className="text-center mt-6 text-gray-600">
          Đã có tài khoản?{" "}
          <Link to="/login" className="text-puerto-rico-600 hover:text-puerto-rico-700 font-medium">
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
