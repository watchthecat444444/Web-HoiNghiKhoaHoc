import React, { useEffect, useState } from "react";
import DefaultLayout from "@/components/layout/defaultLayout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Bell, Trash2 } from "lucide-react";
import { api } from "@/lib/api";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const r = await api.notifications();
      setNotifications(r);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.notificationDelete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch {
      // ignore
    }
  };

  return (
    <DefaultLayout>
      <div className="max-w-4xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-8">Thông báo</h1>

        {loading && notifications.length === 0 ? (
          <p className="text-gray-500">Đang tải...</p>
        ) : notifications.length === 0 ? (
          <p className="text-gray-500">Không có thông báo nào.</p>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <Card key={n.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="flex items-center">
                    <Bell className="w-5 h-5 mr-2 text-puerto-rico-500" />
                    {n.type === "review" && "Kết quả phản biện"}
                    {n.type === "schedule" && "Lịch trình"}
                    {n.type === "general" && "Thông báo chung"}
                    {!n.type && "Thông báo"}
                  </CardTitle>
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-red-500"
                    title="Xoá thông báo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{n.message}</p>
                  <p className="text-xs text-gray-500 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DefaultLayout>
  );
};

export default NotificationsPage;
