import React, { useEffect, useMemo, useState } from "react";
import { FileText, Upload, Plus, X, ChevronDown, Brain, Cpu, Database, Shield, Tag } from "lucide-react";
import { api } from "@/lib/api";
import DefaultLayout from "@/components/layout/defaultLayout";
import { showToast } from "@/components/appToast";

const AuthorSubmit = () => {
  const [title, setTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [authors, setAuthors] = useState([""]);
  const [kwInput, setKwInput] = useState("");
  const [keyList, setKeyList] = useState([]);
  const [topic, setTopic] = useState("");
  const [openTopic, setOpenTopic] = useState(false);
  const [qTopic, setQTopic] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Prefill first author with current user's lastName + firstName
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await api.getMe();
        const u = r?.user || {};
        const combined = [u?.lastName, u?.firstName].filter(Boolean).join(" ").trim() || u?.name || "";
        if (mounted && combined) {
          setAuthors((prev) => {
            const next = [...prev];
            if (!next[0] || !String(next[0]).trim()) next[0] = combined;
            return next;
          });
        }
      } catch {}
    })();
    return () => { mounted = false; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const authorsValid = authors.map(a => a.trim()).filter(Boolean);
    if (!title || !abstract || authorsValid.length === 0 || !file) {
      showToast({ type: "error", message: "Vui lòng điền đầy đủ thông tin." });
    } else {
      try {
        setLoading(true);
        const fd = new FormData();
        fd.append("title", title);
        fd.append("abstract", abstract);
        fd.append("authors", authorsValid.join(", "));
        if (keyList.length) fd.append("keywords", keyList.join(", "));
        if (topic) fd.append("topic", topic);
        fd.append("file", file);
        await api.submitPaper(fd);
        showToast({
          type: "success",
          message: "Bài báo của bạn đã được gửi thành công!",
        });
        setTitle("");
        setAbstract("");
        setAuthors([""]);
        setKeyList([]);
        setKwInput("");
        setTopic("");
        setFile(null);
      } catch (e) {
        showToast({
          type: "error",
          message: e?.message || "Gửi bài thất bại",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const addAuthor = () => setAuthors([...authors, ""]);
  const removeAuthor = (idx) => setAuthors(authors.filter((_, i) => i !== idx));
  const updateAuthor = (idx, value) => setAuthors(authors.map((a, i) => (i === idx ? value : a)));

  const handleKwKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const v = kwInput.trim();
      if (v && !keyList.includes(v)) setKeyList([...keyList, v]);
      setKwInput("");
    }
  };
  const removeKw = (k) => setKeyList(keyList.filter((x) => x !== k));

  return (
    <DefaultLayout>
      <div className="max-w-5xl mx-auto py-10 px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Nộp bài báo</h1>
          <p className="text-gray-600 mt-1">Điền thông tin bài báo và tải tệp để gửi đến Ban tổ chức.</p>
        </div>

        <div className="bg-white border rounded-lg">
          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* Thông tin cơ bản */}
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-puerto-rico-600" /> Thông tin bài báo
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tiêu đề</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Nhập tiêu đề..."
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chủ đề/Lĩnh vực</label>
                  <button
                    type="button"
                    onClick={() => setOpenTopic((v) => !v)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 flex items-center justify-between hover:border-gray-400 bg-white"
                  >
                    <span className="flex items-center gap-2 text-left truncate">
                      {topic === 'AI' && <Brain className="w-4 h-4 text-gray-500" />}
                      {topic === 'IoT' && <Cpu className="w-4 h-4 text-gray-500" />}
                      {topic === 'Data Science' && <Database className="w-4 h-4 text-gray-500" />}
                      {topic === 'Security' && <Shield className="w-4 h-4 text-gray-500" />}
                      {(topic === 'Other' || !topic) && <Tag className="w-4 h-4 text-gray-400" />}
                      <span className="truncate">{topic || "-- Chọn chủ đề --"}</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${openTopic ? 'rotate-180' : ''}`} />
                  </button>
                  {openTopic && (
                    <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-xl">
                      <div className="p-2 border-b bg-gray-50 rounded-t-lg">
                        <input
                          autoFocus
                          value={qTopic}
                          onChange={(e) => setQTopic(e.target.value)}
                          placeholder="Tìm chủ đề..."
                          className="w-full py-2 px-3 text-sm border rounded-md bg-white outline-none"
                        />
                      </div>
                      <div className="max-h-60 overflow-auto py-1">
                        {(["AI","IoT","Data Science","Security","Other"]
                          .filter((t) => !qTopic.trim() || t.toLowerCase().includes(qTopic.trim().toLowerCase()))
                        ).map((t) => (
                          <button
                            type="button"
                            key={t}
                            onClick={() => { setTopic(t); setOpenTopic(false); }}
                            className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center gap-2 ${topic === t ? 'bg-puerto-rico-50' : ''}`}
                          >
                            {t === 'AI' && <Brain className="w-4 h-4 text-puerto-rico-600" />}
                            {t === 'IoT' && <Cpu className="w-4 h-4 text-puerto-rico-600" />}
                            {t === 'Data Science' && <Database className="w-4 h-4 text-puerto-rico-600" />}
                            {t === 'Security' && <Shield className="w-4 h-4 text-puerto-rico-600" />}
                            {t === 'Other' && <Tag className="w-4 h-4 text-puerto-rico-600" />}
                            <span className="truncate">{t}</span>
                          </button>
                        ))}
                        {(["AI","IoT","Data Science","Security","Other"]
                          .filter((t) => !qTopic.trim() || t.toLowerCase().includes(qTopic.trim().toLowerCase()))
                          .length === 0) && (
                          <div className="px-3 py-2 text-sm text-gray-500">Không tìm thấy chủ đề</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Tác giả & Từ khóa */}
            <section className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Danh sách tác giả</h3>
                <div className="space-y-2">
                  {authors.map((a, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={a}
                        onChange={(e) => updateAuthor(idx, e.target.value)}
                        className="flex-1 px-3 py-2 border rounded-lg"
                      placeholder={idx === 0 ? "Họ và tên đệm + Tên (VD: Nguyễn Văn An)" : `Tác giả #${idx + 1}`}
                    />
                      {authors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAuthor(idx)}
                          className="px-2 py-2 text-gray-500 hover:text-red-600"
                          aria-label="Xoá tác giả"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addAuthor}
                    className="inline-flex items-center text-sm text-puerto-rico-700 hover:underline"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Thêm tác giả
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Từ khóa</h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  {keyList.map((k) => (
                    <span key={k} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs">
                      {k}
                      <button type="button" onClick={() => removeKw(k)} aria-label="Xoá từ khoá" className="hover:text-red-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div>
                  <input
                    type="text"
                    value={kwInput}
                    onChange={(e) => setKwInput(e.target.value)}
                    onKeyDown={handleKwKeyDown}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Nhập từ khoá và nhấn Enter"
                  />
                </div>
              </div>
            </section>

            {/* Tóm tắt */}
            <section>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Tóm tắt</h3>
              <textarea
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="Nhập tóm tắt ngắn gọn..."
              />
            </section>

            {/* File */}
            <section>
              <h3 className="text-sm font-medium text-gray-900 mb-2">File bài báo (PDF/Word)</h3>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full border rounded-lg p-2"
              />
              {file && (
                <p className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-puerto-rico-600" />
                  <span>{file.name}</span>
                </p>
              )}
            </section>

            <div className="pt-2 border-t flex justify-center items-start">
              <div className="text-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="min-w-[160px] bg-puerto-rico-600 text-white py-2.5 px-4 rounded-lg hover:bg-puerto-rico-700 font-semibold disabled:opacity-60"
                >
                  {loading ? "Đang gửi..." : "Gửi bài báo"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AuthorSubmit;
