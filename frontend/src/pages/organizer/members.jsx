import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Mail, CheckCircle2, Hourglass } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";
import ConfirmModal from "@/components/confirmModal";

const OrganizerMembersPage = () => {
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [creatingFor, setCreatingFor] = useState(null);
  const [myOrgName, setMyOrgName] = useState("");
  const [removeTarget, setRemoveTarget] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        const [u, req, me] = await Promise.all([
          api.orgOrgUsers(),
          api.orgMembershipRequests(),
          api.getMe(),
        ]);
        setUsers(Array.isArray(u) ? u : []);
        setRequests(Array.isArray(req) ? req : []);
        const org =
          me?.user?.organization && String(me.user.organization).trim();
        setMyOrgName(org || "");
      } catch (e) {
        setError(e?.message || "Không tải được dữ liệu");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const currentMembers = useMemo(
    () => users.filter((u) => u.organization && u.organization === myOrgName),
    [users, myOrgName]
  );

  // Chỉ có thể đề nghị thêm những người chưa thuộc tổ chức nào
  const others = useMemo(
    () => users.filter((u) => !u.organization),
    [users]
  );

  const pendingByUserId = useMemo(() => {
    const map = new Map();
    for (const r of requests) {
      if (r.status === "pending") {
        map.set(r.userId, r);
      }
    }
    return map;
  }, [requests]);

  const handleRequest = async (user) => {
    try {
      setCreatingFor(user.id);
      await api.orgCreateMembershipRequest(user.id);
      const list = await api.orgMembershipRequests();
      setRequests(Array.isArray(list) ? list : []);
      showToast({
        type: "success",
        message: `Đã gửi yêu cầu thêm ${user.name} vào tổ chức`,
      });
    } catch (e) {
      const msg = e?.message || "Gửi yêu cầu thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
      setCreatingFor(null);
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-2">Thành viên tổ chức</h1>
        <p className="text-gray-600 mb-6 text-sm">
          Thêm tác giả và reviewer vào tổ chức của bạn. Yêu cầu sẽ được gửi đến
          quản trị viên để phê duyệt.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>
              Tổ chức hiện tại:{" "}
              <span className="font-semibold">
                {myOrgName || "Chưa được gán tổ chức"}
              </span>
            </CardTitle>
          </CardHeader>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Thành viên hiện tại</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && currentMembers.length === 0 ? (
              <p className="text-sm text-gray-500">Đang tải...</p>
            ) : currentMembers.length === 0 ? (
              <p className="text-sm text-gray-500">
                Chưa có thành viên nào trong tổ chức.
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
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentMembers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 border-b text-sm">{u.name}</td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.email || "—"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.role === "reviewer" ? "Reviewer" : "Tác giả"}
                        </td>
                        <td className="px-4 py-3 border-b text-center text-sm">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRemoveTarget(u)}
                          >
                            Xoá khỏi tổ chức
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Đề nghị thêm thành viên</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && others.length === 0 ? (
              <p className="text-sm text-gray-500">Đang tải...</p>
            ) : others.length === 0 ? (
              <p className="text-sm text-gray-500">
                Không còn tác giả hoặc reviewer nào bên ngoài tổ chức.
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
                        Tổ chức hiện tại
                      </th>
                      <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                        Trạng thái
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {others.map((u) => {
                      const req = pendingByUserId.get(u.id);
                      const isPending = !!req;
                      return (
                        <tr key={u.id} className="hover:bg-gray-50">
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
                            {u.organization || "Cá nhân / Khác"}
                          </td>
                          <td className="px-4 py-3 border-b text-center text-sm">
                            {isPending ? (
                              <span className="inline-flex items-center text-amber-600 text-xs">
                                <Hourglass className="w-3 h-3 mr-1" />
                                Chờ admin duyệt
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={creatingFor === u.id || !myOrgName}
                                onClick={() => handleRequest(u)}
                              >
                                Thêm vào tổ chức
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-puerto-rico-600" />
              Yêu cầu đã gửi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {requests.length === 0 ? (
              <p className="text-sm text-gray-500">
                Chưa có yêu cầu nào được gửi.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-gray-700">
                {requests.map((r) => (
                  <li key={r.id} className="flex items-start gap-2">
                    <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <div>
                        Thêm <strong>{r.userName}</strong> (
                        {r.userRole === "reviewer" ? "Reviewer" : "Tác giả"}) vào{" "}
                        <strong>{r.organization}</strong> —{" "}
                        <span
                          className={
                            r.status === "pending"
                              ? "text-amber-600"
                              : r.status === "approved"
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {r.status === "pending"
                            ? "Đang chờ duyệt"
                            : r.status === "approved"
                            ? "Đã duyệt"
                            : "Đã từ chối"}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Gửi lúc:{" "}
                        {new Date(r.createdAt).toLocaleString("vi-VN")}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
      {removeTarget && (
        <ConfirmModal
          open={!!removeTarget}
          title="Xoá khỏi tổ chức"
          description={`Bạn có chắc muốn xoá "${removeTarget.name}" khỏi tổ chức hiện tại? Người dùng sẽ trở về trạng thái không thuộc tổ chức nào.`}
          confirmText="Xoá"
          cancelText="Huỷ"
          destructive
          onConfirm={async () => {
            try {
              await api.orgRemoveMember(removeTarget.id);
              const [uList, reqList, me] = await Promise.all([
                api.orgOrgUsers(),
                api.orgMembershipRequests(),
                api.getMe(),
              ]);
              setUsers(Array.isArray(uList) ? uList : []);
              setRequests(Array.isArray(reqList) ? reqList : []);
              const org =
                me?.user?.organization &&
                String(me.user.organization).trim();
              setMyOrgName(org || "");
              showToast({
                type: "success",
                message: "Đã xoá khỏi tổ chức",
              });
            } catch (e) {
              const msg = e?.message || "Xoá khỏi tổ chức thất bại";
              setError(msg);
              showToast({ type: "error", message: msg });
            } finally {
              setRemoveTarget(null);
            }
          }}
          onCancel={() => setRemoveTarget(null)}
        />
      )}
    </DefaultLayout>
  );
};

export default OrganizerMembersPage;
