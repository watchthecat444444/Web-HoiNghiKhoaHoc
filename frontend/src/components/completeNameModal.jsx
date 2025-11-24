import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function CompleteNameModal({ open, defaultFirst = "", defaultLast = "", onSave, onClose }) {
  const [firstName, setFirstName] = useState(defaultFirst || "");
  const [lastName, setLastName] = useState(defaultLast || "");
  const [error, setError] = useState("");
  useEffect(() => {
    setFirstName(defaultFirst || "");
    setLastName(defaultLast || "");
  }, [defaultFirst, defaultLast, open]);

  if (!open) return null;

  const handleSave = async () => {
    if (!firstName.trim()) { setError("Vui lòng nhập Tên"); return; }
    setError("");
    await onSave({ firstName: firstName.trim(), lastName: lastName.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Hoàn thiện họ tên</h3>
          <p className="text-xs text-gray-500">Vui lòng xác nhận họ tên để hiển thị trong hệ thống.</p>
        </div>
        <div className="p-4 space-y-4">
          {error && <div className="p-2 text-sm rounded bg-red-50 text-red-700">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1">Họ và tên đệm</label>
            <input className="w-full border rounded-lg px-3 py-2" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Nguyễn Văn" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tên</label>
            <input className="w-full border rounded-lg px-3 py-2" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="An" />
          </div>
        </div>
        <div className="p-4 border-t flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Để sau</Button>
          <Button onClick={handleSave}>Xác nhận</Button>
        </div>
      </div>
    </div>
  );
}

