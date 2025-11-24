import React, { useCallback, useState } from "react";
import Cropper from "react-easy-crop";

function getImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (e) => reject(e));
    img.setAttribute('crossOrigin', 'anonymous');
    img.src = url;
  });
}


export default function ImageCropperModal({ src, onCancel, onConfirm }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);

  const onCropComplete = useCallback((_croppedArea, croppedAreaPixels) => {
    // react-easy-crop provides pixels; convert to percentages ourselves
    const { width, height, x, y } = croppedAreaPixels;
    setCroppedArea({ width, height, x, y });
  }, []);

  // We adjust helper to accept pixel crop
  const confirm = async () => {
    if (!croppedArea) return;
    // Build a temporary function using pixels
    const image = await getImage(src);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const size = Math.min(croppedArea.width, croppedArea.height);
    canvas.width = size;
    canvas.height = size;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      image,
      croppedArea.x,
      croppedArea.y,
      size,
      size,
      0,
      0,
      size,
      size
    );
    canvas.toBlob((blob) => {
      onConfirm(blob);
    }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-xl rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Cắt ảnh đại diện</h3>
          <p className="text-xs text-gray-500">Kéo để chọn vùng cắt. Ảnh sẽ là hình vuông.</p>
        </div>
        <div className="relative h-80 bg-black">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            objectFit="contain"
          />
        </div>
        <div className="p-4 border-t flex items-center justify-between">
          <div className="flex-1 mr-4">
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={onCancel} className="px-4 py-2 rounded-md border hover:bg-gray-50">Hủy</button>
            <button onClick={confirm} className="px-4 py-2 rounded-md bg-puerto-rico-600 text-white hover:bg-puerto-rico-700">Lưu</button>
          </div>
        </div>
      </div>
    </div>
  );
}
