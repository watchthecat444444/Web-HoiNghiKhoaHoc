import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { useParams, Link } from "react-router-dom";
import { Calendar, User } from "lucide-react";
import { api } from "@/lib/api";

const AdminNewsPreview = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setError("");
        const r = await api.adminNewsGet(id);
        if (!r) {
          setError("Không tìm thấy tin tức");
          return;
        }
        setArticle({
          title: r.title || "",
          summary: r.summary || "",
          content: r.content || "",
          cover: r.cover || "",
          blocks: Array.isArray(r.blocks) ? r.blocks : [],
          author: "Ban tổ chức",
          date: r.publishedAt || new Date(),
        });
      } catch (e) {
        setError(e?.message || "Không tải được tin tức");
      }
    })();
  }, [id]);

  return (
    <DefaultLayout>
      <div className="min-h-screen bg-gradient-to-br from-puerto-rico-50 via-white to-purple-50 p-6">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl border border-gray-100 overflow-hidden">
          {error && (
            <div className="p-6 text-sm text-red-600">{error}</div>
          )}
          {!error && !article && (
            <div className="p-6 text-sm text-gray-600">Đang tải...</div>
          )}
          {article && (
            <>
              {article.cover && (
                <img
                  src={article.cover}
                  alt="cover"
                  className="w-full h-64 object-cover"
                />
              )}
              <div className="p-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {article.title}
                </h1>

                <div className="flex items-center space-x-6 text-gray-500 text-sm mb-6">
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {article.date
                        ? new Date(article.date).toLocaleDateString()
                        : ""}
                    </span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>{article.author}</span>
                  </span>
                </div>

                <div className="prose max-w-none">
                  {Array.isArray(article.blocks) &&
                  article.blocks.length > 0 ? (
                    <div className="space-y-6">
                      {article.blocks.map((b, i) =>
                        b.type === "image" ? (
                          <figure key={i} className="m-0">
                            {b.url && (
                              <img
                                src={b.url}
                                alt={b.caption || `image-${i + 1}`}
                                className="w-full rounded-lg border"
                              />
                            )}
                            {b.caption && (
                              <figcaption className="text-sm text-gray-500 mt-2 text-center">
                                {b.caption}
                              </figcaption>
                            )}
                          </figure>
                        ) : (
                          <p
                            key={i}
                            className="text-gray-700 leading-relaxed whitespace-pre-line"
                          >
                            {b.text || ""}
                          </p>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {article.content}
                    </p>
                  )}
                </div>

                <div className="mt-8">
                  <Link
                    to="/admin/news"
                    className="inline-block text-puerto-rico-600 hover:text-puerto-rico-700 font-medium"
                  >
                    ← Quay lại quản lý tin tức
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AdminNewsPreview;

