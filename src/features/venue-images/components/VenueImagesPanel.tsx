'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ApiError } from '@/api/Fetcher';
import { resourceApi } from '@/features/resource/api/resourceApi';
import { ResourceResponse } from '@/features/resource/types';
import { ownerVenueImageApi } from '../api/venueImageApi';
import { VenueImageResponse } from '../types';
import { formatFileSize, resolvePublicImageUrl } from '../utils/imageUrl';

interface VenueImagesPanelProps {
  venueId: string;
}

const ACCEPTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024;

export function VenueImagesPanel({ venueId }: VenueImagesPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<VenueImageResponse[]>([]);
  const [resources, setResources] = useState<ResourceResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Upload state
  const [uploadResourceId, setUploadResourceId] = useState<string>('');
  const [uploadAltText, setUploadAltText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Filter & edit state
  const [scopeFilter, setScopeFilter] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAltText, setEditAltText] = useState('');
  const [editResourceId, setEditResourceId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [imgList, resList] = await Promise.all([
        ownerVenueImageApi.listByVenue(venueId),
        resourceApi.listByVenue(venueId).catch(() => []),
      ]);
      setImages(imgList);
      setResources(resList);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Không thể tải thư viện hình ảnh của cơ sở.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setActionError(null);
    setFeedback(null);

    const files = Array.from(fileList);
    for (const f of files) {
      if (!ACCEPTED_MIME_TYPES.has(f.type)) {
        setActionError(
          `File "${f.name}" không đúng định dạng. Chỉ hỗ trợ JPG, PNG hoặc WebP.`,
        );
        return;
      }
      if (f.size > MAX_CLIENT_FILE_BYTES) {
        setActionError(
          `File "${f.name}" vượt quá dung lượng tối đa 5MB (${formatFileSize(f.size)}).`,
        );
        return;
      }
    }

    setIsUploading(true);
    let uploadedCount = 0;
    try {
      for (const file of files) {
        const created = await ownerVenueImageApi.uploadImage(venueId, {
          file,
          resourceId: uploadResourceId || undefined,
          altText: uploadAltText.trim() || undefined,
        });
        setImages(prev => [...prev, created]);
        uploadedCount += 1;
      }
      setUploadAltText('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setFeedback(
        uploadedCount === 1
          ? 'Đã tải lên 1 hình ảnh thành công.'
          : `Đã tải lên ${uploadedCount} hình ảnh thành công.`,
      );
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể tải lên hình ảnh lúc này. Vui lòng thử lại.',
      );
      if (uploadedCount > 0) {
        await loadData();
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleSetAsCover = async (imageId: string) => {
    const remainingIds = images
      .filter(img => img.id !== imageId)
      .map(img => img.id);
    const nextOrder = [imageId, ...remainingIds];

    setActionError(null);
    setFeedback(null);
    setBusyKey(`cover-${imageId}`);
    try {
      const reordered = await ownerVenueImageApi.reorderImages(
        venueId,
        nextOrder,
      );
      setImages(reordered);
      setFeedback('Đã đặt hình ảnh làm ảnh bìa cơ sở.');
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể đổi thứ tự hình ảnh.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleMove = async (imageId: string, direction: -1 | 1) => {
    const currentIndex = images.findIndex(img => img.id === imageId);
    const targetIndex = currentIndex + direction;
    if (
      currentIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= images.length
    ) {
      return;
    }

    const nextIds = images.map(img => img.id);
    const [moved] = nextIds.splice(currentIndex, 1);
    nextIds.splice(targetIndex, 0, moved);

    setActionError(null);
    setFeedback(null);
    setBusyKey(`move-${imageId}`);
    try {
      const reordered = await ownerVenueImageApi.reorderImages(
        venueId,
        nextIds,
      );
      setImages(reordered);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể sắp xếp lại hình ảnh.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const openEdit = (img: VenueImageResponse) => {
    setEditingId(img.id);
    setEditAltText(img.altText ?? '');
    setEditResourceId(img.resourceId ?? '');
    setActionError(null);
  };

  const handleSaveEdit = async (imageId: string) => {
    setActionError(null);
    setFeedback(null);
    setBusyKey(`edit-${imageId}`);
    try {
      const updated = await ownerVenueImageApi.updateImage(venueId, imageId, {
        altText: editAltText.trim(),
        resourceId: editResourceId || undefined,
        clearResourceId: !editResourceId,
      });
      setImages(prev => prev.map(i => (i.id === updated.id ? updated : i)));
      setEditingId(null);
      setFeedback('Đã cập nhật thông tin hình ảnh.');
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Không thể cập nhật thông tin hình ảnh.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDelete = async (imageId: string) => {
    setActionError(null);
    setFeedback(null);
    setBusyKey(`del-${imageId}`);
    try {
      await ownerVenueImageApi.deleteImage(venueId, imageId);
      setImages(prev => prev.filter(i => i.id !== imageId));
      setConfirmDeleteId(null);
      setFeedback('Đã xóa hình ảnh khỏi thư viện cơ sở.');
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Không thể xóa hình ảnh.',
      );
    } finally {
      setBusyKey(null);
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Đang tải thư viện hình ảnh"
        className="space-y-4"
      >
        <div className="h-36 rounded-2xl bg-[#F1F5F9] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map(idx => (
            <div
              key={idx}
              className="h-56 rounded-2xl bg-[#F1F5F9] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-5 space-y-3"
      >
        <p className="text-[14px] font-bold text-[#B91C1C]">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadData()}
          className="h-[38px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-4 text-[13px] font-bold text-white cursor-pointer"
        >
          Thử lại
        </button>
      </div>
    );
  }

  const filteredImages =
    scopeFilter === 'ALL'
      ? images
      : scopeFilter === 'VENUE_ONLY'
        ? images.filter(img => !img.resourceId)
        : images.filter(img => img.resourceId === scopeFilter);

  return (
    <div className="space-y-6">
      {/* Header & Upload Dropzone */}
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-extrabold text-[#0F172A]">
              Thư viện hình ảnh cơ sở &amp; từng sân/phòng
            </h3>
            <p className="mt-1 text-[13px] text-[#475569]">
              Ảnh đầu tiên sẽ làm <strong>Ảnh bìa</strong> trên trang đặt lịch
              công khai và trang tìm kiếm. Hỗ trợ JPG, PNG, WebP (tối đa 5MB /
              ảnh, tối đa 30 ảnh).
            </p>
          </div>
          <span className="inline-flex rounded-full bg-[#EAF6FC] px-3 py-1 text-[12px] font-bold text-[#1E7EB0]">
            {images.length} / 30 ảnh
          </span>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-semibold text-[#B91C1C]"
          >
            {actionError}
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#047857]"
          >
            <span>{feedback}</span>
            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setFeedback(null)}
              className="text-[16px] font-bold cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="upload-image-scope"
              className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
            >
              Gắn cho sân / phòng (tùy chọn)
            </label>
            <select
              id="upload-image-scope"
              value={uploadResourceId}
              onChange={e => setUploadResourceId(e.target.value)}
              className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3 text-[13.5px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
            >
              <option value="">Ảnh chung của cơ sở</option>
              {resources.map(res => (
                <option key={res.id} value={res.id}>
                  {res.name} ({res.resourceTypeName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="upload-image-alt"
              className="block text-[12.5px] font-semibold text-[#0F172A] mb-1"
            >
              Mô tả ảnh (tùy chọn — tốt cho SEO)
            </label>
            <input
              id="upload-image-alt"
              type="text"
              maxLength={200}
              value={uploadAltText}
              onChange={e => setUploadAltText(e.target.value)}
              placeholder="VD: Mặt sân thảm chuẩn thi đấu, ánh sáng LED"
              className="w-full h-[40px] rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[13.5px] text-[#0F172A] focus:outline-none focus:border-[#329DD2]"
            />
          </div>
        </div>

        <div
          onDragOver={e => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={e => {
            e.preventDefault();
            setIsDragging(false);
            void handleFilesSelected(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-[#329DD2] bg-[#EAF6FC]/70'
              : 'border-[#CBD5E1] bg-white hover:border-[#329DD2]/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={e => void handleFilesSelected(e.target.files)}
          />
          <p className="text-[14px] font-extrabold text-[#0F172A]">
            {isUploading
              ? 'Đang tải ảnh lên...'
              : 'Kéo thả ảnh vào đây hoặc chọn từ máy tính'}
          </p>
          <p className="mt-1 text-[12.5px] text-[#64748B]">
            Chọn được nhiều ảnh cùng lúc · Định dạng JPG, PNG, WebP · Tối đa 5MB
          </p>
          <button
            type="button"
            disabled={isUploading || images.length >= 30}
            onClick={() => fileInputRef.current?.click()}
            className="mt-3.5 h-[40px] rounded-xl bg-[#329DD2] hover:bg-[#1E7EB0] px-5 text-[13.5px] font-bold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {isUploading ? 'Đang xử lý...' : '+ Chọn tệp hình ảnh'}
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      {images.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScopeFilter('ALL')}
            className={`h-[34px] rounded-full border px-3.5 text-[12.5px] font-bold cursor-pointer ${
              scopeFilter === 'ALL'
                ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            Tất cả ({images.length})
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter('VENUE_ONLY')}
            className={`h-[34px] rounded-full border px-3.5 text-[12.5px] font-bold cursor-pointer ${
              scopeFilter === 'VENUE_ONLY'
                ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            Ảnh chung cơ sở ({images.filter(i => !i.resourceId).length})
          </button>
          {resources.map(res => {
            const count = images.filter(i => i.resourceId === res.id).length;
            if (count === 0) return null;
            return (
              <button
                key={res.id}
                type="button"
                onClick={() => setScopeFilter(res.id)}
                className={`h-[34px] rounded-full border px-3.5 text-[12.5px] font-bold cursor-pointer ${
                  scopeFilter === res.id
                    ? 'border-[#329DD2] bg-[#EAF6FC] text-[#1E7EB0]'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                }`}
              >
                {res.name} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Gallery Grid */}
      {filteredImages.length === 0 ? (
        <div
          role="status"
          className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center space-y-1.5"
        >
          <p className="text-[15px] font-extrabold text-[#0F172A]">
            Chưa có hình ảnh nào trong mục này
          </p>
          <p className="text-[13px] text-[#64748B]">
            Tải lên ảnh mặt sân, khu vực lễ tân hoặc từng phòng học để trang đặt
            lịch thu hút khách hơn.
          </p>
        </div>
      ) : (
        <ul
          role="list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredImages.map(img => {
            const globalIndex = images.findIndex(item => item.id === img.id);
            const isCover = globalIndex === 0;
            const isEditing = editingId === img.id;

            return (
              <li
                key={img.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden shadow-2xs flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#F1F5F9]">
                  <Image
                    src={resolvePublicImageUrl(img.url)}
                    alt={img.altText || 'Hình ảnh cơ sở'}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {isCover && (
                      <span className="rounded-full bg-[#EB2F33] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                        Ảnh bìa
                      </span>
                    )}
                    <span className="rounded-full bg-[#0F172A]/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                      {img.resourceName || 'Ảnh cơ sở'}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        maxLength={200}
                        value={editAltText}
                        onChange={e => setEditAltText(e.target.value)}
                        placeholder="Mô tả ảnh..."
                        className="w-full h-[36px] rounded-lg border border-[#CBD5E1] px-2.5 text-[12.5px] text-[#0F172A]"
                      />
                      <select
                        value={editResourceId}
                        onChange={e => setEditResourceId(e.target.value)}
                        className="w-full h-[36px] rounded-lg border border-[#CBD5E1] px-2.5 text-[12.5px] font-semibold text-[#0F172A]"
                      >
                        <option value="">Ảnh chung của cơ sở</option>
                        {resources.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-[30px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[11.5px] font-semibold text-[#475569] cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={busyKey !== null}
                          onClick={() => void handleSaveEdit(img.id)}
                          className="h-[30px] rounded-lg bg-[#329DD2] hover:bg-[#1E7EB0] px-3 text-[11.5px] font-bold text-white cursor-pointer disabled:opacity-60"
                        >
                          Lưu
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <p className="text-[13px] font-bold text-[#0F172A] line-clamp-2">
                          {img.altText || 'Chưa có mô tả ảnh'}
                        </p>
                        <p className="text-[11.5px] text-[#64748B]">
                          #{globalIndex + 1} · {formatFileSize(img.sizeBytes)} ·{' '}
                          {img.contentType.replace('image/', '').toUpperCase()}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-1">
                          {!isCover && (
                            <button
                              type="button"
                              disabled={busyKey !== null}
                              onClick={() => void handleSetAsCover(img.id)}
                              className="h-[28px] rounded-lg bg-[#EAF6FC] hover:bg-[#D8EFFB] px-2 text-[11px] font-bold text-[#1E7EB0] cursor-pointer disabled:opacity-60"
                            >
                              Đặt bìa
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label="Di chuyển ảnh sang trái"
                            disabled={busyKey !== null || globalIndex <= 0}
                            onClick={() => void handleMove(img.id, -1)}
                            className="h-[28px] w-[28px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[12px] font-bold text-[#475569] cursor-pointer disabled:opacity-40"
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            aria-label="Di chuyển ảnh sang phải"
                            disabled={
                              busyKey !== null ||
                              globalIndex >= images.length - 1
                            }
                            onClick={() => void handleMove(img.id, 1)}
                            className="h-[28px] w-[28px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[12px] font-bold text-[#475569] cursor-pointer disabled:opacity-40"
                          >
                            →
                          </button>
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => openEdit(img)}
                            className="h-[28px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] px-2 text-[11px] font-semibold text-[#0F172A] cursor-pointer"
                          >
                            Sửa
                          </button>
                        </div>

                        {confirmDeleteId === img.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busyKey !== null}
                              onClick={() => void handleDelete(img.id)}
                              className="h-[28px] rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] px-2 text-[11px] font-bold text-white cursor-pointer"
                            >
                              Xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-[28px] rounded-lg border border-[#CBD5E1] bg-white px-2 text-[11px] font-semibold text-[#475569] cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => setConfirmDeleteId(img.id)}
                            className="h-[28px] rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] px-2 text-[11px] font-semibold text-[#B91C1C] cursor-pointer"
                          >
                            Xóa
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
