import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ChevronDown, CheckCircle, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { showToast } from "@/components/appToast";

const AdminNewsEdit = () => {
  const { id } = useParams();
  const isNew = id === 'new' || !id;
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/secretary/news') ? '/secretary/news' : '/admin/news';
  const isSecretaryPath = location.pathname.startsWith('/secretary/news');
  const [form, setForm] = useState({ title: "", summary: "", content: "", status: "draft", coverUrl: "" });
  const [blocks, setBlocks] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [error, setError] = useState("");
  const [openStatus, setOpenStatus] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const isReadOnly = isSecretaryPath && form.status === "published";

  useEffect(() => {
    (async () => {
      if (!isNew) {
        try {
          const r = await api.adminNewsGet(id);
          setForm({ title: r.title || '', summary: r.summary || '', content: r.content || '', status: r.status || 'draft', coverUrl: r.cover || '' });
          setBlocks(Array.isArray(r.blocks) ? r.blocks : []);
          setReviewNote(r.reviewNote || "");
        } catch (e) { setError(e?.message || 'Không tải được tin tức'); }
      }
    })();
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Blocks editor helpers
  const addTextBlock = () => setBlocks([...blocks, { type: 'text', text: '' }]);
  const addImageBlock = () => setBlocks([...blocks, { type: 'image', url: '', caption: '' }]);
  const updateBlock = (idx, patch) => setBlocks(blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  const removeBlock = (idx) => setBlocks(blocks.filter((_, i) => i !== idx));
  const moveBlock = (idx, dir) => {
    const ni = idx + dir;
    if (ni < 0 || ni >= blocks.length) return;
    const copy = blocks.slice();
    const [item] = copy.splice(idx, 1);
    copy.splice(ni, 0, item);
    setBlocks(copy);
  };

  const handleUploadInlineImage = async (idx, file) => {
    try {
      if (!file) return;
      const r = await api.adminNewsUpload(file);
      updateBlock(idx, { url: r.url });
    } catch (e) {
      setError(e?.message || 'Tải ảnh thất bại');
    }
  };

  const handleSave = async () => {
    try {
      setError("");
      if (isReadOnly) {
        setError("Bạn không được sửa tin đã xuất bản");
        return;
      }
      if (!form.title) { setError('Vui lòng nhập tiêu đề'); return; }
      const statusToSend = isSecretaryPath ? "pending_review" : form.status;
      if (coverFile) {
        const fd = new FormData();
        fd.append('title', form.title);
        if (form.summary) fd.append('summary', form.summary);
        if (form.content) fd.append('content', form.content);
        if (statusToSend) fd.append('status', statusToSend);
        if (!isSecretaryPath && typeof reviewNote === 'string') fd.append('reviewNote', reviewNote);
        if (blocks && blocks.length) fd.append('blocks', JSON.stringify(blocks));
        fd.append('coverFile', coverFile);
        if (isNew) await api.adminNewsCreate(fd); else await api.adminNewsUpdate(id, fd);
      } else {
        const payload = { ...form, status: statusToSend };
        if (blocks && blocks.length) payload.blocks = blocks;
        if (!isSecretaryPath && typeof reviewNote === 'string') payload.reviewNote = reviewNote;
        if (!payload.coverUrl) delete payload.coverUrl;
        if (isNew) await api.adminNewsCreate(payload); else await api.adminNewsUpdate(id, payload);
      }
      const msg = isSecretaryPath ? "Đã gửi tin để xét duyệt" : "Đã lưu tin tức";
      showToast({ type: "success", message: msg });
      setTimeout(() => navigate(basePath), 800);
    } catch (e) {
      const msg = e?.message || "Lưu thất bại";
      setError(msg);
      showToast({ type: "error", message: msg });
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-4xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">{isNew ? 'Tạo tin tức' : 'Chỉnh sửa tin tức'}</h1>
        <Card>
          <CardHeader>
            <CardTitle>Thông tin tin tức</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Tiêu đề</label>
              <input name="title" value={form.title} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" disabled={isReadOnly} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tóm tắt</label>
              <textarea name="summary" value={form.summary} onChange={handleChange} rows={3} className="w-full border rounded-lg px-3 py-2" disabled={isReadOnly} />
            </div>
            <div>
              <div className="mb-2">
                <label className="block text-sm font-medium">Nội dung dạng khối (văn bản + ảnh)</label>
              </div>
              <div className="space-y-4">
                {blocks.map((b, idx) => (
                  <div key={idx} className="border rounded-lg p-3 bg-gray-50/50">
                    <div className="flex items-center justify-between mb-2 text-sm text-gray-600">
                      <div className="font-medium">#{idx + 1} {b.type === 'text' ? 'Đoạn văn' : 'Ảnh'}</div>
                      <div className="flex gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => moveBlock(idx, -1)}>Lên</Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => moveBlock(idx, 1)}>Xuống</Button>
                        <Button type="button" size="sm" variant="destructive" onClick={() => removeBlock(idx)}>Xoá</Button>
                      </div>
                    </div>
                    {b.type === 'text' ? (
                      <textarea
                        className="w-full border rounded-lg px-3 py-2"
                        rows={4}
                        value={b.text || ''}
                        onChange={(e) => updateBlock(idx, { text: e.target.value })}
                        placeholder="Nhập nội dung đoạn văn..."
                      />
                    ) : (
                      <div className="grid md:grid-cols-2 gap-3 items-start">
                        <div className="space-y-2">
                          <label className="block text-sm">Ảnh (URL)</label>
                          <input
                            className="w-full border rounded-lg px-3 py-2"
                            value={b.url || ''}
                            onChange={(e) => updateBlock(idx, { url: e.target.value })}
                            placeholder="https://... hoặc tải file ở bên"
                          />
                          <label className="block text-sm">Chú thích (tuỳ chọn)</label>
                          <input
                            className="w-full border rounded-lg px-3 py-2"
                            value={b.caption || ''}
                            onChange={(e) => updateBlock(idx, { caption: e.target.value })}
                            placeholder="Chú thích ảnh"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-sm">Hoặc tải file ảnh</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadInlineImage(idx, e.target.files?.[0])}
                          />
                          {(b.url) && (
                            <img src={b.url} alt={b.caption || 'image'} className="max-h-48 rounded border" />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {blocks.length === 0 && (
                  <div className="text-sm text-gray-500">Chưa có nội dung. Hãy thêm đoạn văn hoặc ảnh.</div>
                )}
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" onClick={addTextBlock} disabled={isReadOnly}>+ Thêm đoạn văn</Button>
                <Button type="button" variant="outline" onClick={addImageBlock} disabled={isReadOnly}>+ Thêm ảnh</Button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Ảnh (URL)</label>
                <input name="coverUrl" value={form.coverUrl} onChange={handleChange} className="w-full border rounded-lg px-3 py-2" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Hoặc tải file ảnh</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="w-full" />
              </div>
            </div>
            {(form.coverUrl || coverFile) && (
              <div>
                <label className="block text-sm font-medium mb-1">Xem trước</label>
                <img
                  src={coverFile ? URL.createObjectURL(coverFile) : form.coverUrl}
                  alt="preview"
                  className="max-h-48 rounded border"
                />
              </div>
            )}
            {!isSecretaryPath && (
              <div className="relative">
                <label className="block text-sm font-medium mb-1">Trạng thái</label>
                <button
                  type="button"
                  onClick={() => setOpenStatus((v) => !v)}
                  className="w-full border rounded-lg px-3 py-2 flex items-center justify-between hover:border-gray-400 bg-white"
                  disabled={isReadOnly}
                >
                  <span className="flex items-center gap-2 text-left truncate">
                    {form.status === 'published' ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <FileText className="w-4 h-4 text-gray-500" />
                    )}
                    <span className="truncate">
                      {form.status === 'published'
                        ? 'Đã xuất bản'
                        : form.status === 'pending_review'
                        ? 'Chờ xét duyệt'
                        : form.status === 'revision_requested'
                        ? 'Yêu cầu sửa'
                        : 'Bản nháp'}
                    </span>
                  </span>
                  <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${openStatus ? 'rotate-180' : ''}`} />
                </button>
                {openStatus && (
                  <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl py-1">
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${form.status==='draft' ? 'bg-puerto-rico-50' : ''}`}
                      onClick={() => { setForm((f) => ({ ...f, status: 'draft' })); setOpenStatus(false); }}
                    >
                      <FileText className="w-4 h-4 text-puerto-rico-600" /> Bản nháp
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${form.status==='pending_review' ? 'bg-puerto-rico-50' : ''}`}
                      onClick={() => { setForm((f) => ({ ...f, status: 'pending_review' })); setOpenStatus(false); }}
                    >
                      <CheckCircle className="w-4 h-4 text-puerto-rico-600" /> Chờ xét duyệt
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${form.status==='revision_requested' ? 'bg-puerto-rico-50' : ''}`}
                      onClick={() => { setForm((f) => ({ ...f, status: 'revision_requested' })); setOpenStatus(false); }}
                    >
                      <CheckCircle className="w-4 h-4 text-amber-600" /> Yêu cầu sửa
                    </button>
                    <button
                      type="button"
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${form.status==='published' ? 'bg-puerto-rico-50' : ''}`}
                      onClick={() => { setForm((f) => ({ ...f, status: 'published' })); setOpenStatus(false); }}
                    >
                      <CheckCircle className="w-4 h-4 text-green-600" /> Xuất bản
                    </button>
                  </div>
                )}
              </div>
            )}
            {!isSecretaryPath && (
              <div>
                <label className="block text-sm font-medium mb-1">
                  Ghi chú yêu cầu sửa (gửi cho Ban thư ký)
                </label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  rows={3}
                  placeholder="Nhập nội dung yêu cầu chỉnh sửa."
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                />
              </div>
            )}
            {isSecretaryPath && reviewNote && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-sm text-amber-800">
                <div className="font-semibold mb-1">Ghi chú từ Admin/Ban tổ chức</div>
                <div className="whitespace-pre-wrap">{reviewNote}</div>
              </div>
            )}
            <div className="flex gap-3 justify-end items-start flex-wrap">
              <Button variant="outline" onClick={() => navigate(basePath)}>Huỷ</Button>
              <div>
                <Button onClick={handleSave} disabled={isReadOnly}>
                  {isSecretaryPath ? 'Gửi' : 'Lưu'}
                </Button>
                {error && (
                  <div className="mt-2 p-2 bg-red-50 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DefaultLayout>
  );
};

export default AdminNewsEdit;
