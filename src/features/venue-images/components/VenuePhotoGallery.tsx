'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { VenueImageResponse } from '../types';
import { resolvePublicImageUrl } from '../utils/imageUrl';

interface VenuePhotoGalleryProps {
  venueName: string;
  images: VenueImageResponse[];
}

export function VenuePhotoGallery({
  venueName,
  images,
}: VenuePhotoGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex(prev =>
          prev === null ? null : (prev + 1) % images.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex(prev =>
          prev === null ? null : (prev - 1 + images.length) % images.length,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [images.length, lightboxIndex]);

  if (!images || images.length === 0) {
    return null;
  }

  const cover = images[0];
  const sideThumbnails = images.slice(1, 5);
  const remainingCount = Math.max(0, images.length - 5);
  const activePhoto =
    lightboxIndex !== null ? images[lightboxIndex] ?? null : null;

  return (
    <section
      aria-label={`Hình ảnh ${venueName}`}
      className="mx-auto max-w-[1240px] px-5 sm:px-6 pt-6"
    >
      <div
        className={`grid gap-2.5 ${
          sideThumbnails.length > 0
            ? 'grid-cols-1 md:grid-cols-[1.65fr_1fr]'
            : 'grid-cols-1'
        }`}
      >
        {/* Cover Image */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="group relative aspect-[16/10] md:aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#E2E8F0] cursor-pointer text-left"
        >
          <Image
            src={resolvePublicImageUrl(cover.url)}
            alt={cover.altText || `Ảnh cơ sở ${venueName}`}
            fill
            unoptimized
            priority
            sizes="(max-width: 768px) 100vw, 65vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/65 via-[#0F172A]/15 to-transparent p-4 flex items-end justify-between gap-3">
            <span className="text-[13px] font-bold text-white drop-shadow-xs line-clamp-1">
              {cover.altText || venueName}
            </span>
            <span className="shrink-0 rounded-full bg-white/90 px-3 py-1 text-[11.5px] font-bold text-[#0F172A]">
              Xem tất cả ({images.length} ảnh)
            </span>
          </div>
        </button>

        {/* Secondary Mosaic Thumbnails */}
        {sideThumbnails.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {sideThumbnails.map((img, idx) => {
              const actualIndex = idx + 1;
              const isLastWithMore =
                idx === sideThumbnails.length - 1 && remainingCount > 0;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(actualIndex)}
                  className="group relative aspect-[16/10] md:aspect-auto md:min-h-[140px] w-full overflow-hidden rounded-2xl bg-[#E2E8F0] cursor-pointer"
                >
                  <Image
                    src={resolvePublicImageUrl(img.url)}
                    alt={img.altText || `Ảnh ${actualIndex + 1} của ${venueName}`}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {img.resourceName && !isLastWithMore && (
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#0F172A]/75 px-2.5 py-0.5 text-[10.5px] font-bold text-white backdrop-blur-xs">
                      {img.resourceName}
                    </span>
                  )}
                  {isLastWithMore && (
                    <div className="absolute inset-0 bg-[#0F172A]/55 flex items-center justify-center">
                      <span className="text-[18px] font-extrabold text-white">
                        +{remainingCount} ảnh
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem hình ảnh ${venueName}`}
          className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-xs flex flex-col items-center justify-center p-4"
          onClick={e => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="w-full max-w-[960px] flex items-center justify-between text-white pb-3">
            <div className="min-w-0">
              <p className="text-[14px] font-bold truncate">
                {activePhoto.altText || venueName}
                {activePhoto.resourceName
                  ? ` · ${activePhoto.resourceName}`
                  : ''}
              </p>
              <p className="text-[12px] text-white/70">
                Ảnh {lightboxIndex + 1} / {images.length}
              </p>
            </div>
            <button
              type="button"
              aria-label="Đóng xem ảnh"
              onClick={() => setLightboxIndex(null)}
              className="h-10 w-10 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[20px] font-bold cursor-pointer"
            >
              ×
            </button>
          </div>

          <div className="relative w-full max-w-[960px] h-[68vh] rounded-2xl overflow-hidden bg-black/40">
            <Image
              src={resolvePublicImageUrl(activePhoto.url)}
              alt={activePhoto.altText || venueName}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + images.length) % images.length,
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/20 hover:bg-white/35 text-white text-[20px] font-bold cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Ảnh tiếp theo"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % images.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/20 hover:bg-white/35 text-white text-[20px] font-bold cursor-pointer"
                >
                  ›
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
