import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ConfirmModal from "@/components/confirmModal";
import { User, Mail, Shield, Phone, Building2, BookOpen, ListChecks, FileText, CalendarClock } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const AdminUserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await api.adminGetUser(id);
        setUser(r);
      } catch (e) { setError(e?.message || 'Không tải được người dùng'); }
    })();
  }, [id]);

  const handleDelete = async () => {
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await api.adminDeleteUser(id);
      showToast({ type: "success", message: "Đã xoá người dùng" });
      navigate("/admin/users");
    } catch (e) {
      setError(e?.message || 'Xoá thất bại');
      showToast({ type: "error", message: e?.message || "Xoá thất bại" });
    }
  };

  const roleLabel = (role) => {
    switch (role) {
      case "admin": return "Quản trị viên";
      case "secretary": return "Ban thư ký";
      case "organizer": return "Ban tổ chức";
      case "reviewer": return "Reviewer";
      case "author": return "Tác giả";
      default: return role || "Không rõ";
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-3xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Chi tiết người dùng</h1>
        <Card>
          <CardHeader>
            <CardTitle>Thông tin tài khoản</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="flex items-center text-gray-700">
              <User className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Tài khoản:</span>&nbsp; {user?.username || user?.name}
            </p>
            {(user?.firstName || user?.lastName) && (
              <p className="flex items-center text-gray-700">
                <User className="w-5 h-5 mr-2 text-gray-500" />
                <span className="font-medium">Họ tên:</span>&nbsp;
                {[user?.lastName, user?.firstName].filter(Boolean).join(" ")}
              </p>
            )}
            <p className="flex items-center text-gray-700">
              <Mail className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Email:</span>&nbsp; {user?.email || "—"}
            </p>
            {user?.createdAt && (
              <p className="flex items-center text-gray-700">
                <CalendarClock className="w-5 h-5 mr-2 text-gray-500" />
                <span className="font-medium">Ngày tạo:</span>&nbsp;
                {new Date(user.createdAt).toLocaleString()}
              </p>
            )}
            <div className="text-gray-700">
              <label className="flex items-center text-sm font-medium mb-2">
                <Shield className="w-5 h-5 mr-2 text-gray-500" /> Vai trò
              </label>
              <p className="px-3 py-2 border rounded-lg bg-gray-50 inline-block">
                {roleLabel(user?.role)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Thông tin chi tiết</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-gray-700">
            <p className="flex items-center">
              <Phone className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Số điện thoại:</span>&nbsp;
              {user?.phone || "Chưa cập nhật"}
            </p>
            <p className="flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Cơ quan / Đơn vị:</span>&nbsp;
              {user?.organization || "Chưa cập nhật"}
            </p>
            <p className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Lĩnh vực:</span>&nbsp;
              {user?.field || "Chưa cập nhật"}
            </p>
            <p className="flex items-center">
              <ListChecks className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium">Chuyên môn:</span>&nbsp;
              {Array.isArray(user?.expertise) && user.expertise.length > 0
                ? user.expertise.join(", ")
                : "Chưa cập nhật"}
            </p>
            <div className="flex items-start">
              <FileText className="w-5 h-5 mr-2 mt-1 text-gray-500" />
              <div>
                <div className="font-medium mb-1">Giới thiệu</div>
                <p className="text-sm whitespace-pre-line">
                  {user?.bio || "Chưa có thông tin giới thiệu."}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hành động */}
        <div className="flex gap-4 mt-6 items-start flex-wrap">
          {error && (
            <div className="p-2 bg-red-50 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          <Button variant="destructive" onClick={handleDelete}>
            Xóa người dùng
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/users")}>
            Quay lại
          </Button>
        </div>
      <ConfirmModal
        open={confirmOpen}
        title="Xoá người dùng"
        description="Bạn có chắc muốn xoá người dùng này? Thao tác không thể hoàn tác."
        confirmText="Xoá"
        cancelText="Huỷ"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
      </div>
    </DefaultLayout>
  );
};

export default AdminUserDetail;
