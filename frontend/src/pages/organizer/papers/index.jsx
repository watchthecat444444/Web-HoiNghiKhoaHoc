import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const statusLabel = (paper) => {
  const s = paper.status;
  if (s === 'pending' && (paper.versionsCount || 0) > 1) return 'Đã sửa';
  switch (s) {
    case 'accepted': return 'Chấp nhận';
    case 'rejected': return 'Từ chối';
    case 'revision_requested': return 'Yêu cầu sửa';
    case 'under_review': return 'Đang phản biện';
    default: return 'Chờ xử lý';
  }
};

const OrganizerPapers = () => {
  const [papers, setPapers] = useState([]);
  useEffect(() => { (async () => { try { setPapers(await api.orgListPapers()); } catch {} })(); }, []);

  return (
    <DefaultLayout>
      <div className="max-w-7xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Quản lý bài báo</h1>

        <Card>
          <CardHeader>
            <CardTitle>Danh sách bài báo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Tiêu đề
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Tác giả
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                      Trạng thái
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {papers.map((paper) => (
                    <tr
                      key={paper.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm border-b">{paper.id}</td>
                      <td className="px-4 py-3 text-sm border-b">
                        {paper.title}
                      </td>
                      <td className="px-4 py-3 text-sm border-b">—</td>
                      <td className="px-4 py-3 text-sm border-b">
                        {(() => {
                          const label = statusLabel(paper);
                          let cls = "bg-gray-100 text-gray-700";
                          if (paper.status === 'accepted') cls = "bg-green-100 text-green-700";
                          else if (paper.status === 'under_review') cls = "bg-yellow-100 text-yellow-700";
                          else if (label === 'Đã sửa') cls = "bg-blue-100 text-blue-700";
                          return (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${cls}`}>
                              {label}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-4 py-3 text-sm border-b text-center space-x-2">
                        <Button asChild size="sm" variant="outline">
                          <a href={`/organizer/papers/${paper.id}`}>Chi tiết</a>
                        </Button>
                        <Button asChild size="sm">
                          <a href={`/organizer/papers/${paper.id}/assign`}>
                            Phân công
                          </a>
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

export default OrganizerPapers;
