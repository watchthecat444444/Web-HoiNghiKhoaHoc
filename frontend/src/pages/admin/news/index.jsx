import React, { useEffect, useMemo, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, Edit, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";
import ConfirmModal from "@/components/confirmModal";

const AdminNewsList = () => {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [revTarget, setRevTarget] = useState(null); // { id, title }
  const [revNote, setRevNote] = useState("");
  const [hideTarget, setHideTarget] = useState(null); // { id, title }
  const navigate = useNavigate();

  const location = useLocation();
  const basePath = location.pathname.startsWith('/secretary/news') ? '/secretary/news' : '/admin/news';
  const isSecretaryPath = location.pathname.startsWith('/secretary/news');

  const load = async () => {
    try {
      setError("");
      const r = await api.adminNewsList();
      setItems(Array.isArray(r) ? r : []);
    } catch (e) { setError(e?.message || 'Không tải được danh sách'); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((x) => !term || x.title.toLowerCase().includes(term));
  }, [items, q]);

  const handleHide = async () => {
    if (!hideTarget) return;
    try {
      setError("");
      await api.adminNewsDelete(hideTarget.id);
      await load();
      showToast({ type: "success", message: "Đã ẩn tin tức" });
    } catch (e) {
      const msg = e?.message || "Ẩn tin thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
      setHideTarget(null);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Xuất bản tin này?")) return;
    try {
      setError("");
      await api.adminNewsUpdate(id, { status: "published" });
      await load();
      showToast({ type: "success", message: "Đã xuất bản tin tức" });
    } catch (e) {
      const msg = e?.message || "Duyệt tin thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  const handleRequestRevision = async (id) => {
    const target = items.find((x) => x.id === id);
    setError("");
    setRevTarget(target ? { id: target.id, title: target.title } : { id });
    setRevNote("");
  };

  return (
    <DefaultLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">
            {isSecretaryPath ? "Soạn & gửi xét duyệt tin tức" : "Quản lý tin tức"}
          </h1>
          <Button onClick={() => navigate(`${basePath}/new`)}>
            <Plus className="w-4 h-4 mr-2" /> Soạn tin mới
          </Button>
        </div>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <Card>
          <CardHeader>
            <CardTitle>Danh sách</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-4">
              <input value={q} onChange={(e) => setQ(e.target.value)} className="border rounded-lg px-3 py-2 w-64" placeholder="Tìm theo tiêu đề" />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700 border-b max-w-xs">Tiêu đề</th>
                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700 border-b">Ảnh</th>
                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700 border-b">Trạng thái</th>
                    <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700 border-b">Cập nhật</th>
                    <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700 border-b w-40">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((n) => (
                    <tr key={n.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border-b max-w-xs">
                        <Link
                          to={`${basePath}/${n.id}`}
                          className="block truncate hover:underline"
                          title={n.title}
                        >
                          {n.title}
                        </Link>
                      </td>
                      <td className="px-4 py-2 border-b">{n.cover ? <img src={n.cover} alt="cover" className="h-10 w-16 object-cover rounded" /> : '-'}</td>
                      <td className="px-4 py-2 border-b text-sm">
                        {n.deleted ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                            Đã ẩn
                          </span>
                        ) : n.status === 'published' ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            Đã xuất bản
                          </span>
                        ) : null}
                        {n.status === 'pending_review' && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            Chờ xét duyệt
                          </span>
                        )}
                        {n.status === 'revision_requested' && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                            Yêu cầu sửa
                          </span>
                        )}
                        {n.status !== 'published' &&
                          n.status !== 'pending_review' &&
                          n.status !== 'revision_requested' && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-400">
                              —
                            </span>
                          )}
                      </td>
                      <td className="px-4 py-2 border-b text-sm">{new Date(n.updatedAt).toLocaleString()}</td>
                      <td className="px-4 py-2 border-b w-40">
                        <div className="flex items-center justify-center gap-2">
                          {isSecretaryPath ? (
                            n.status !== 'published' && (
                              <Button
                                asChild
                                size="icon"
                                variant="outline"
                                title="Sửa / gửi xét duyệt"
                              >
                                <Link to={`${basePath}/${n.id}`}>
                                  <Edit className="w-4 h-4" />
                                </Link>
                              </Button>
                            )
                          ) : (
                            <>
                              <Button
                                asChild
                                size="icon"
                                variant="outline"
                                title="Xem thử"
                              >
                                <Link to={`/admin/news/${n.id}/preview`}>
                                  <Eye className="w-4 h-4" />
                                </Link>
                              </Button>
                              <Button
                                size="icon"
                                variant="outline"
                                title="Duyệt & xuất bản"
                                onClick={() => handleApprove(n.id)}
                                disabled={n.status === 'published'}
                              >
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              </Button>
                              <Button
                                size="icon"
                                variant="outline"
                                title="Yêu cầu sửa"
                                onClick={() => handleRequestRevision(n.id)}
                              >
                                <AlertCircle className="w-4 h-4 text-amber-600" />
                              </Button>
                              {n.status === 'published' && (
                                <Button
                                  size="icon"
                                  variant="outline"
                                  title={n.deleted ? "Tắt ẩn" : "Ẩn khỏi trang công khai"}
                                  onClick={() => setHideTarget({ id: n.id, title: n.title, deleted: n.deleted })}
                                >
                                  {n.deleted ? (
                                    <Eye className="w-4 h-4 text-green-600" />
                                  ) : (
                                    <EyeOff className="w-4 h-4 text-gray-600" />
                                  )}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {revTarget && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-lg max-w-md w-full mx-4">
              <div className="px-5 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">
                  Yêu cầu sửa tin tức
                </h2>
                {revTarget.title && (
                  <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                    {revTarget.title}
                  </p>
                )}
              </div>
              <div className="px-5 py-4 space-y-3">
                <p className="text-sm text-gray-600">
                  Nhập nội dung yêu cầu chỉnh sửa.
                </p>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm min-h-[120px]"
                  placeholder="Ví dụ: Cần rút ngắn tiêu đề, bổ sung thông tin về thời gian, chỉnh sửa đoạn mô tả thứ hai..."
                  value={revNote}
                  onChange={(e) => setRevNote(e.target.value)}
                />
              </div>
              <div className="px-5 py-3 border-t flex justify-end gap-3 bg-gray-50 rounded-b-xl">
                <Button
                  variant="outline"
                  onClick={() => {
                    setRevTarget(null);
                    setRevNote("");
                  }}
                >
                  Hủy
                </Button>
                <Button
                  onClick={async () => {
                    try {
                      setError("");
                      await api.adminNewsUpdate(revTarget.id, {
                        status: "revision_requested",
                        reviewNote: revNote.trim(),
                      });
                      setRevTarget(null);
                      setRevNote("");
                      await load();
                    } catch (e) {
                      const msg = e?.message || "Gửi yêu cầu sửa thất bại";
                      setError(msg);
                      showToast({ type: "error", message: msg });
                    }
                  }}
                  disabled={!revNote.trim()}
                >
                  Gửi yêu cầu
                </Button>
              </div>
            </div>
          </div>
        )}
        {hideTarget && (
          <ConfirmModal
            open={!!hideTarget}
            title={hideTarget.deleted ? "Tắt ẩn tin tức" : "Ẩn tin tức"}
            description={
              hideTarget.title
                ? hideTarget.deleted
                  ? `Tin "${hideTarget.title}" sẽ được hiển thị lại trên trang công khai.`
                  : `Tin "${hideTarget.title}" sẽ được ẩn khỏi trang công khai nhưng vẫn hiển thị trong danh sách quản trị.`
                : hideTarget.deleted
                ? "Tin này sẽ được hiển thị lại trên trang công khai nếu đang ở trạng thái Đã xuất bản."
                : "Tin này sẽ được ẩn khỏi trang công khai nhưng vẫn hiển thị trong danh sách quản trị."
            }
            confirmText={hideTarget.deleted ? "Xác nhận" : "Ẩn tin"}
            cancelText="Huỷ"
            destructive={!hideTarget.deleted}
            onConfirm={async () => {
              try {
                setError("");
                if (hideTarget.deleted) {
                  await api.adminNewsUnhide(hideTarget.id);
                  showToast({ type: "success", message: "Đã bật hiển thị tin tức" });
                } else {
                  await api.adminNewsDelete(hideTarget.id);
                  showToast({ type: "success", message: "Đã ẩn tin tức" });
                }
                await load();
              } catch (e) {
                const msg = e?.message || (hideTarget.deleted ? "Bật hiển thị thất bại" : "Ẩn tin thất bại");
                setError(msg);
                showToast({ type: "error", message: msg });
              } finally {
                setHideTarget(null);
              }
            }}
            onCancel={() => setHideTarget(null)}
          />
        )}
      </div>
    </DefaultLayout>
  );
};

export default AdminNewsList;
