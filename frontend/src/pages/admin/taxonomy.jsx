import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, BookOpen, Save, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const AdminTaxonomyPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orgOptions, setOrgOptions] = useState([]);
  const [fieldOptions, setFieldOptions] = useState([]);
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        const [usersData, orgs, fields, reqs] = await Promise.all([
          api.adminListUsers(),
          api.adminListOrgs(),
          api.adminListFields(),
          api.adminListMembershipRequests(),
        ]);
        setUsers(Array.isArray(usersData) ? usersData : []);
        setOrgOptions(Array.isArray(orgs) ? orgs : []);
        setFieldOptions(Array.isArray(fields) ? fields : []);
        setRequests(Array.isArray(reqs) ? reqs : []);
      } catch (e) {
        setError(e?.message || "Không tải được dữ liệu người dùng");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const organizers = useMemo(
    () => users.filter((u) => u.role === "organizer"),
    [users]
  );

  const reviewersAuthors = useMemo(
    () => users.filter((u) => u.role === "reviewer" || u.role === "author"),
    [users]
  );

  const handleChange = (id, field, value) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
    // Auto-save meta immediately on change
    const user = users.find((u) => u.id === id);
    const next = { ...(user || {}), [field]: value };
    const mode = field === "organization" ? "organization" : "field";
    void handleSave(next, mode);
  };

  const handleSave = async (user, mode) => {
    try {
      setError("");
      const payload =
        mode === "organization"
          ? { organization: user.organization || "" }
          : { field: user.field || "" };
      await api.adminUpdateUserMeta(user.id, payload);
      showToast({
        type: "success",
        message:
          mode === "organization"
            ? "Đã cập nhật tổ chức cho người dùng"
            : "Đã cập nhật ngành nghiên cứu cho người dùng",
      });
    } catch (e) {
      const msg =
        e?.message ||
        (mode === "organization"
          ? "Cập nhật tổ chức thất bại"
          : "Cập nhật ngành nghiên cứu thất bại");
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
    }
  };

  const handleCreateOrg = async () => {
    const name = orgName.trim();
    if (!name) return;
    try {
      const created = await api.adminCreateOrg(name);
      setOrgOptions((prev) => {
        const exists = prev.some(
          (o) => o.name.toLowerCase() === created.name.toLowerCase()
        );
        return exists ? prev : [...prev, created].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
      });
      showToast({
        type: "success",
        message: "Đã thêm tổ chức mới",
      });
      setOrgName("");
      setOrgModalOpen(false);
    } catch (e) {
      const msg = e?.message || "Thêm tổ chức thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const handleCreateField = async () => {
    const name = fieldName.trim();
    if (!name) return;
    try {
      const created = await api.adminCreateField(name);
      setFieldOptions((prev) => {
        const exists = prev.some(
          (f) => f.name.toLowerCase() === created.name.toLowerCase()
        );
        return exists ? prev : [...prev, created].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
      });
      showToast({
        type: "success",
        message: "Đã thêm ngành nghiên cứu mới",
      });
      setFieldName("");
      setFieldModalOpen(false);
    } catch (e) {
      const msg = e?.message || "Thêm ngành nghiên cứu thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-2">
          Quản lý Tổ chức & Ngành nghiên cứu
        </h1>
        <p className="text-gray-600 mb-6 text-sm">
          Trang này giúp bạn quản lý thông tin tổ chức của Ban tổ chức và ngành
          nghiên cứu của tác giả, reviewer để phục vụ phân công và thống kê.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Tổ chức cho Organizer */}
        <Card className="mb-8">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-puerto-rico-600" />
              Tổ chức của Ban tổ chức
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && organizers.length === 0 ? (
              <p className="text-gray-500 text-sm">Đang tải...</p>
            ) : organizers.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Chưa có người dùng nào thuộc Ban tổ chức.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Tài khoản
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Tổ chức
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizers.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 border-b text-sm">
                          {u.name}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.email || "—"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          <div className="flex items-center gap-2">
                            <select
                              value={u.organization || ""}
                              onChange={(e) =>
                                handleChange(
                                  u.id,
                                  "organization",
                                  e.target.value
                                )
                              }
                              className="border rounded-lg px-2 py-1 text-sm bg-white flex-1"
                            >
                              <option value="">-- Chưa chọn --</option>
                              {orgOptions.map((o) => (
                                <option key={o.id} value={o.name}>
                                  {o.name}
                                </option>
                              ))}
                            </select>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={() => {
                                setOrgName("");
                                setOrgModalOpen(true);
                              }}
                              title="Thêm tổ chức mới"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ngành nghiên cứu cho Author & Reviewer */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-puerto-rico-600" />
              Ngành nghiên cứu (Tác giả & Reviewer)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && reviewersAuthors.length === 0 ? (
              <p className="text-gray-500 text-sm">Đang tải...</p>
            ) : reviewersAuthors.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Chưa có tác giả hoặc reviewer nào.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Tài khoản
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Vai trò
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Ngành nghiên cứu
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewersAuthors.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 border-b text-sm">
                          {u.name}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.email || "—"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.role === "reviewer" ? "Reviewer" : "Tác giả"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          <div className="flex items-center gap-2">
                            <select
                              value={u.field || ""}
                              onChange={(e) =>
                                handleChange(u.id, "field", e.target.value)
                              }
                              className="border rounded-lg px-2 py-1 text-sm bg-white flex-1"
                            >
                              <option value="">-- Chưa chọn --</option>
                              {fieldOptions.map((f) => (
                                <option key={f.id} value={f.name}>
                                  {f.name}
                                </option>
                              ))}
                            </select>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={() => {
                                setFieldName("");
                                setFieldModalOpen(true);
                              }}
                              title="Thêm ngành nghiên cứu mới"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Yêu cầu thêm thành viên tổ chức */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Yêu cầu thêm thành viên vào tổ chức</CardTitle>
          </CardHeader>
          <CardContent>
            {requests.length === 0 ? (
              <p className="text-sm text-gray-500">
                Không có yêu cầu nào đang chờ duyệt.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Tổ chức
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Người đề nghị
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Thành viên
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Vai trò
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Thời gian
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 border-b text-sm">
                          {r.organization}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {r.organizerName}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {r.userName}{" "}
                          <span className="text-xs text-gray-500">
                            {r.userEmail && `(${r.userEmail})`}
                          </span>
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {r.userRole === "reviewer" ? "Reviewer" : "Tác giả"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {new Date(r.createdAt).toLocaleString("vi-VN")}
                        </td>
                        <td className="px-4 py-3 border-b text-center">
                          <div className="inline-flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                try {
                                  await api.adminDecideMembershipRequest(
                                    r.id,
                                    "approved"
                                  );
                                  const next = await api.adminListMembershipRequests();
                                  setRequests(
                                    Array.isArray(next) ? next : []
                                  );
                                  showToast({
                                    type: "success",
                                    message: "Đã duyệt yêu cầu",
                                  });
                                } catch (e) {
                                  const msg =
                                    e?.message || "Duyệt yêu cầu thất bại";
                                  setError(msg);
                                  showToast({
                                    type: "error",
                                    message: msg,
                                  });
                                }
                              }}
                            >
                              Duyệt
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                try {
                                  await api.adminDecideMembershipRequest(
                                    r.id,
                                    "rejected"
                                  );
                                  const next = await api.adminListMembershipRequests();
                                  setRequests(
                                    Array.isArray(next) ? next : []
                                  );
                                  showToast({
                                    type: "success",
                                    message: "Đã từ chối yêu cầu",
                                  });
                                } catch (e) {
                                  const msg =
                                    e?.message || "Từ chối yêu cầu thất bại";
                                  setError(msg);
                                  showToast({
                                    type: "error",
                                    message: msg,
                                  });
                                }
                              }}
                            >
                              Từ chối
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {/* Modal thêm tổ chức */}
      {orgModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="border-b px-4 py-3">
              <h2 className="text-lg font-semibold">Thêm tổ chức mới</h2>
            </div>
            <div className="px-4 py-3 space-y-2">
              <label className="block text-sm font-medium mb-1">
                Tên tổ chức
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Ví dụ: Trường ĐH CNTT, Viện ABC..."
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOrgModalOpen(false);
                  setOrgName("");
                }}
              >
                Hủy
              </Button>
              <Button
                type="button"
                onClick={handleCreateOrg}
                disabled={!orgName.trim()}
              >
                Thêm
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal thêm ngành nghiên cứu */}
      {fieldModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="border-b px-4 py-3">
              <h2 className="text-lg font-semibold">
                Thêm ngành nghiên cứu mới
              </h2>
            </div>
            <div className="px-4 py-3 space-y-2">
              <label className="block text-sm font-medium mb-1">
                Tên ngành nghiên cứu
              </label>
              <input
                type="text"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Ví dụ: AI, Data Mining, An ninh mạng..."
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFieldModalOpen(false);
                  setFieldName("");
                }}
              >
                Hủy
              </Button>
              <Button
                type="button"
                onClick={handleCreateField}
                disabled={!fieldName.trim()}
              >
                Thêm
              </Button>
            </div>
          </div>
        </div>
      )}
    </DefaultLayout>
  );
};

export default AdminTaxonomyPage;
