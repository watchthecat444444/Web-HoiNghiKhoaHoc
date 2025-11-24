import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

let toastCounter = 0;

export function showToast({ type = "info", message } = {}) {
  if (!message) return;
  const id = ++toastCounter;
  window.dispatchEvent(
    new CustomEvent("app:toast", {
      detail: { id, type, message },
    })
  );
}

export default function AppToastContainer() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      const { type, message } = e.detail || {};
      setToast({ type, message });
    };
    window.addEventListener("app:toast", handler);
    return () => window.removeEventListener("app:toast", handler);
  }, []);

  if (!toast) return null;

  const isError = toast.type === "error";
  const isSuccess = toast.type === "success";
  const accent =
    isError ? "bg-red-500" : isSuccess ? "bg-emerald-500" : "bg-slate-500";
  const Icon = isError ? AlertTriangle : isSuccess ? CheckCircle2 : Info;
  const title = isError ? "Có lỗi xảy ra" : isSuccess ? "Thành công" : "Thông báo";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      <div className="pointer-events-auto px-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 px-5 py-4 flex items-start gap-3 max-w-sm mx-auto">
          <div className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full ${accent}`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-gray-900">
              {title}
            </div>
            <div className="mt-1 text-sm text-gray-700">
              {toast.message}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-xs font-semibold uppercase tracking-wide text-gray-400 hover:text-gray-600"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
