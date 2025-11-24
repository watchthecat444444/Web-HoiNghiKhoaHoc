import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { api } from "@/lib/api";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [savingRoleId, setSavingRoleId] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        const r = await api.adminListUsers();
        setUsers(Array.isArray(r) ? r : []);
      } catch (e) { setError(e?.message || 'Không tải được danh sách'); }
    })();
  }, []);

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

  const handleChangeRole = async (userId, nextRole) => {
    if (!nextRole) return;
    setSavingRoleId(userId);
    try {
      setError("");
      const res = await api.adminUpdateUserRole(userId, nextRole);
      const updatedRole = res?.role || nextRole;
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: updatedRole } : u))
      );
    } catch (e) {
      setError(e?.message || "Cập nhật vai trò thất bại");
    } finally {
      setSavingRoleId(null);
    }
  };
  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Quản lý người dùng</h1>
        <div className="mb-4" />

        <Card>
          <CardHeader>
            <CardTitle>Danh sách người dùng</CardTitle>
          </CardHeader>
          <CardContent>
            {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Họ tên
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Vai trò
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 border-b">{user.id}</td>
                      <td className="px-4 py-3 border-b">{user.name}</td>
                      <td className="px-4 py-3 border-b">{user.email}</td>
                      <td className="px-4 py-3 border-b">
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.id, e.target.value)}
                          disabled={savingRoleId === user.id}
                          className="border rounded-lg px-2 py-1 text-sm bg-white"
                        >
                          <option value="author">{roleLabel("author")}</option>
                          <option value="reviewer">{roleLabel("reviewer")}</option>
                          <option value="secretary">{roleLabel("secretary")}</option>
                          <option value="organizer">{roleLabel("organizer")}</option>
                          <option value="admin">{roleLabel("admin")}</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 border-b text-center">
                        <Button
                          asChild
                          size="icon"
                          variant="outline"
                          title="Xem chi tiết"
                        >
                          <Link to={`/admin/users/${user.id}`}>
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default AdminUsers;
