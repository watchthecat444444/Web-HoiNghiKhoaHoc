import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { api } from "@/lib/api";

const OrganizerMemberListPage = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [myOrgName, setMyOrgName] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        const [u, me] = await Promise.all([api.orgOrgUsers(), api.getMe()]);
        setUsers(Array.isArray(u) ? u : []);
        const org =
          me?.user?.organization && String(me.user.organization).trim();
        setMyOrgName(org || "");
      } catch (e) {
        setError(e?.message || "Không tải được danh sách thành viên");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const members = useMemo(
    () =>
      users.filter(
        (u) => u.organization && u.organization === myOrgName
      ),
    [users, myOrgName]
  );

  const renderKpi = (u) => {
    const kpi = u.kpi || {};
    if (u.role === "author") {
      const total = kpi.papersTotal ?? 0;
      const accepted = kpi.papersAccepted ?? 0;
      const rejected = kpi.papersRejected ?? 0;
      const underReview = kpi.papersUnderReview ?? 0;
      const revisionRequested = kpi.papersRevisionRequested ?? 0;
      return (
        <span className="text-xs text-gray-700">
          Bài: {total} &mdash; Chấp nhận: {accepted}, Từ chối: {rejected},{" "}
          Đang phản biện: {underReview}, Yêu cầu sửa: {revisionRequested}
        </span>
      );
    }
    if (u.role === "reviewer") {
      const total = kpi.assignmentsTotal ?? 0;
      const completed = kpi.assignmentsCompleted ?? 0;
      const pending = kpi.assignmentsPending ?? Math.max(total - completed, 0);
      return (
        <span className="text-xs text-gray-700">
          Phân công: {total} &mdash; Hoàn thành: {completed}, Đang xử lý:{" "}
          {pending}
        </span>
      );
    }
    return <span className="text-xs text-gray-400">Không có KPI</span>;
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-2">Danh sách thành viên</h1>
        <p className="text-gray-600 mb-6 text-sm">
          Thông tin tác giả và reviewer thuộc tổ chức của bạn.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>
              Tổ chức:{" "}
              <span className="font-semibold">
                {myOrgName || "Chưa được gán tổ chức"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && members.length === 0 ? (
              <p className="text-gray-500 text-sm">Đang tải...</p>
            ) : !myOrgName ? (
              <p className="text-gray-500 text-sm">
                Tài khoản tổ chức của bạn chưa được admin gán Tổ chức. Vui lòng
                liên hệ admin để cấu hình trước khi xem danh sách thành viên.
              </p>
            ) : members.length === 0 ? (
              <p className="text-gray-500 text-sm">
                Chưa có tác giả hoặc reviewer nào thuộc tổ chức này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Thành viên
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        Vai trò
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                        KPI
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 border-b flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-gray-500" />
                          <span>{u.name}</span>
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.email || "—"}
                        </td>
                        <td className="px-4 py-3 border-b text-sm">
                          {u.role === "reviewer"
                            ? "Reviewer"
                            : u.role === "author"
                            ? "Tác giả"
                            : u.role}
                        </td>
                        <td className="px-4 py-3 border-b">
                          {renderKpi(u)}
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
    </DefaultLayout>
  );
};

export default OrganizerMemberListPage;
