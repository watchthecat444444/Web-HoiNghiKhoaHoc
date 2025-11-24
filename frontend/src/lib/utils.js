import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Build absolute URL for assets served by backend (e.g., /uploads/papers/...)
export function assetUrl(p) {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  return `${base}${p.startsWith('/') ? '' : '/'}${p}`;
}
