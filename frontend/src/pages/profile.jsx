import React, { useEffect, useRef, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api, API_BASE } from "@/lib/api";
import { showToast } from "@/components/appToast";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import ImageCropperModal from "@/components/imageCropperModal";

const ProfilePage = () => {
  const [form, setForm] = useState({
    username: "",
    role: "",
    provider: "local",
    avatar: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    organization: "",
    field: "",
  });

  const [loading, setLoading] = useState(false);

  const roleLabel = (role) => {
    switch (role) {
      case "admin":
        return "Quản trị viên";
      case "secretary":
        return "Ban thư ký";
      case "organizer":
        return "Ban tổ chức";
      case "reviewer":
        return "Reviewer";
      case "author":
        return "Tác giả";
      default:
        return role || "Không rõ";
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await api.getMe();
        const u = r?.user || {};
        if (mounted) setForm((f) => ({
          ...f,
          username: u.username || "",
          role: u.role || "",
          provider: u.provider || "local",
          firstName: u.firstName || "",
          lastName: u.lastName || "",
          email: u.email || "",
          avatar: u.avatar ? (String(u.avatar).startsWith('http') ? u.avatar : `${API_BASE}${u.avatar}`) : "",
          phone: u.phone || "",
          organization: u.organization || "",
          field: u.field || "",
        }));
      } catch (e) {
        if (mounted) {
          const msg = e?.message || "Không tải được hồ sơ";
          showToast({ type: "error", message: msg });
        }
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const [cropSrc, setCropSrc] = useState("");
  const [cropOpen, setCropOpen] = useState(false);
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCropSrc(url);
    setCropOpen(true);
  };
  const handleCropCancel = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc("");
    setCropOpen(false);
  };
  const handleCropConfirm = async (blob) => {
    try {
      setUploading(true);
      const fd = new FormData();
      const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
      fd.append('avatar', file);
      const r = await api.uploadAvatar(fd);
      const rel = r?.avatar || "";
      const url = rel ? (String(rel).startsWith('http') ? rel : `${API_BASE}${rel}`) : "";
      const withBust = url ? `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}` : url;
      setForm((f) => ({ ...f, avatar: withBust || f.avatar }));
      const msg = "Cập nhật ảnh đại diện thành công";
      showToast({ type: "success", message: msg });
      window.dispatchEvent(new CustomEvent('profileUpdated'));
    } catch (err) {
      const msg = err?.message || "Tải ảnh thất bại";
      showToast({ type: "error", message: msg });
    } finally {
      setUploading(false);
      if (cropSrc) URL.revokeObjectURL(cropSrc);
      setCropSrc("");
      setCropOpen(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const handleDeleteAvatar = async () => {
    try {
      setUploading(true);
      await api.deleteAvatar();
      setForm((f) => ({ ...f, avatar: "" }));
      const msg = "Đã xoá ảnh đại diện";
      showToast({ type: "success", message: msg });
      window.dispatchEvent(new CustomEvent('profileUpdated'));
    } catch (err) {
      const msg = err?.message || "Không xoá được ảnh";
      showToast({ type: "error", message: msg });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!form.firstName.trim()) throw new Error("Vui lòng nhập Tên");
      const emailOk = /.+@.+\..+/.test(form.email);
      if (!emailOk) throw new Error("Email không hợp lệ");

      await api.updateMe({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        organization: form.organization,
        field: form.field,
      });

      const msg = "Cập nhật hồ sơ thành công";
      showToast({ type: "success", message: msg });
    } catch (e) {
      const msg = e?.message || "Có lỗi xảy ra";
      showToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-3xl mx-auto py-10 px-4">
        {cropOpen && (
          <ImageCropperModal src={cropSrc} onCancel={handleCropCancel} onConfirm={handleCropConfirm} />
        )}
        <h1 className="text-3xl font-bold mb-2">Hồ sơ cá nhân</h1>
        <p className="text-gray-600 mb-8">Quản lý thông tin tài khoản, email và mật khẩu.</p>

        {/* Thông báo di chuyển xuống dưới nút lưu */}

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={form.avatar} alt={form.firstName || form.username} />
                <AvatarFallback className="bg-puerto-rico-100 text-puerto-rico-700">
                  {(form.firstName || form.username || "?").toString().charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <label className="block text-sm font-medium mb-2">Ảnh đại diện</label>
                <div className="flex items-center gap-3">
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} disabled={uploading} />
                  <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? "Đang tải..." : "Chọn ảnh"}
                  </Button>
                  <Button type="button" variant="destructive" onClick={handleDeleteAvatar} disabled={uploading || !form.avatar}>
                    Xoá
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Hỗ trợ JPG, PNG.</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Tên đăng nhập</label>
                <input type="text" value={form.username} className="w-full border rounded-lg px-3 py-2 bg-gray-50" disabled />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Vai trò</label>
                <input
                  type="text"
                  value={roleLabel(form.role)}
                  className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                  disabled
                />
              </div>
            </div>
            {form.role === "organizer" ? (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tên tổ chức
                </label>
                <input
                  type="text"
                  name="organization"
                  value={form.organization}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  disabled
                />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Họ và tên đệm
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2"
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tên
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2"
                    disabled={loading}
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={`w-full border rounded-lg px-3 py-2 ${form.provider === 'google' ? 'bg-gray-50' : ''}`}
              disabled={loading || form.provider === 'google'} />
              {form.provider === 'google' && (
                <p className="mt-1 text-xs text-gray-500">Tài khoản Google không thể đổi email tại đây.</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Số điện thoại</label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              disabled={loading} />
            </div>
            {form.role === "author" || form.role === "reviewer" ? (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tổ chức
                </label>
                <input
                  type="text"
                  value={form.organization || "Cá nhân"}
                  className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                  disabled
                />
              </div>
            ) : form.role === "secretary" ? (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Tổ chức
                </label>
                <input
                  type="text"
                  value={form.organization || "Chưa cập nhật"}
                  className="w-full border rounded-lg px-3 py-2 bg-gray-50"
                  disabled
                />
              </div>
            ) : (
              form.role !== "admin" &&
              form.role !== "organizer" && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tổ chức
                  </label>
                  <input
                    type="text"
                    name="organization"
                    value={form.organization}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2"
                    disabled={loading}
                  />
                </div>
              )
            )}
            {form.role !== "admin" &&
              form.role !== "organizer" &&
              form.role !== "secretary" && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Ngành nghiên cứu
                </label>
                <input
                  type="text"
                  name="field"
                  value={form.field}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2"
                  disabled={loading || form.role === "author" || form.role === "reviewer"}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Đổi mật khẩu đã tách sang trang riêng */}

        <div className="flex justify-end mt-6 items-start">
          <div className="text-right">
            <Button onClick={handleSave} disabled={loading}>{loading ? "Đang lưu..." : "Lưu thay đổi"}</Button>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default ProfilePage;
