import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, API_BASE } from "@/lib/api";

export default function Slider({ interval = 4000, height = "h-64 md:h-96", rounded = "rounded-2xl", useNews = false, max = 5, items }) {
  // Load all images from assets/slider using Vite's glob import
  const entries = useMemo(() => {
    const mods = import.meta.glob("@/assets/slider/*.{png,jpg,jpeg,webp}", { eager: true, import: "default" });
    // Sort by path for a stable order
    return Object.entries(mods).sort(([a], [b]) => a.localeCompare(b));
  }, []);

  const imagesFallback = entries.map(([, url]) => ({ src: url }));
  const [newsSlides, setNewsSlides] = useState([]);

  useEffect(() => {
    let mounted = true;
    if (!useNews) return;
    (async () => {
      try {
        const list = await api.newsList();
        const withCovers = (Array.isArray(list) ? list : [])
          .filter((n) => n.cover)
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, max)
          .map((n) => ({
            src: /^https?:\/\//i.test(n.cover) ? n.cover : `${API_BASE}${n.cover.startsWith('/') ? '' : '/'}${n.cover}`,
            to: `/news/${n.id}`,
            title: n.title,
          }));
        if (mounted) setNewsSlides(withCovers);
      } catch {
        if (mounted) setNewsSlides([]);
      }
    })();
    return () => { mounted = false; };
  }, [useNews, max]);

  const slides = items && items.length ? items : (useNews ? newsSlides : imagesFallback);
  const [index, setIndex] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, interval);
    return () => clearInterval(timer.current);
  }, [slides.length, interval]);

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  if (!slides.length) {
    return null;
  }

  return (
    <div className={`relative w-full ${height} ${rounded} overflow-hidden bg-gray-100`}>
      {/* Slides */}
      <div
        className="flex h-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((s, i) => (
          <div className="relative min-w-full h-full" key={i}>
            {s.to ? (
              <Link to={s.to} className="block h-full">
                <img src={s.src} alt={s.title || `slide-${i + 1}`} className="w-full h-full object-cover" />
              </Link>
            ) : (
              <img src={s.src} alt={`slide-${i + 1}`} className="w-full h-full object-cover" />
            )}
            {s.title && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 py-3 sm:px-6 sm:py-4">
                <p className="text-base sm:text-lg font-semibold text-white line-clamp-2">
                  {s.title}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <button
            aria-label="Prev"
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-gray-800 px-3 py-2 rounded-full shadow"
          >
            ‹
          </button>
          <button
            aria-label="Next"
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white text-gray-800 px-3 py-2 rounded-full shadow"
          >
            ›
          </button>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  i === index ? "bg-puerto-rico-600 w-5" : "bg-white/70 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
