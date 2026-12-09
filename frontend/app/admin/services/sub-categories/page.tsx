"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminShell from "@/components/admin/AdminShell";
import { triggerRevalidation } from "@/lib/api";

export interface AdminSubCategoryItem {
  _id?: string;
  slug: string;
  name: string;
  description: string;
  imageUrl?: string;
  order: number;
  demoCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface SubCategoryFormState {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  order: number;
}

const DEFAULT_FORM: SubCategoryFormState = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  order: 1,
};

function toSlugSuggestion(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminSubCategoriesPage() {
  const [subCategories, setSubCategories] = useState<AdminSubCategoryItem[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalErrorDetails, setModalErrorDetails] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal state for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<AdminSubCategoryItem | null>(
    null
  );
  const [formData, setFormData] = useState<SubCategoryFormState>(DEFAULT_FORM);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Delete confirmation dialog state
  const [deletingSub, setDeletingSub] = useState<AdminSubCategoryItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const fetchSubCategories = async () => {
    try {
      setError(null);
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/sub-categories`,
        {
          credentials: "include",
        }
      );

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setSubCategories(Array.isArray(data) ? data : []);
      } else {
        setError("Failed to fetch sub-categories from server.");
      }
    } catch {
      setError("Network error loading sub-categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl]);

  const handleOpenAdd = () => {
    setEditingSub(null);
    const maxOrder = subCategories.reduce(
      (max, item) => Math.max(max, item.order || 0),
      0
    );
    setFormData({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      order: maxOrder + 1,
    });
    setSlugManuallyEdited(false);
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: AdminSubCategoryItem) => {
    setEditingSub(sub);
    setFormData({
      name: sub.name,
      slug: sub.slug,
      description: sub.description || "",
      imageUrl: sub.imageUrl || "",
      order: sub.order ?? 0,
    });
    setSlugManuallyEdited(true);
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSub(null);
    setModalError(null);
    setModalErrorDetails([]);
  };

  const handleNameChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug:
        !editingSub && !slugManuallyEdited
          ? toSlugSuggestion(value)
          : prev.slug,
    }));
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setModalError(
        "Invalid file type. Only JPG, PNG, and WEBP images are allowed."
      );
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setModalError("Image file size exceeds the 5MB limit.");
      e.target.value = "";
      return;
    }

    setUploadingImage(true);
    setModalError(null);
    setModalErrorDetails([]);

    try {
      const uploadPayload = new FormData();
      uploadPayload.append("file", file);

      const res = await fetch(`${apiUrl.replace(/\/$/, "")}/admin/upload`, {
        method: "POST",
        credentials: "include",
        body: uploadPayload,
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.url) {
        setFormData((prev) => ({ ...prev, imageUrl: data.url }));
      } else {
        setModalError(data.error || "Failed to upload image.");
      }
    } catch {
      setModalError("Network error uploading image.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);

    const trimmedName = formData.name.trim();
    const trimmedSlug = formData.slug.trim().toLowerCase();
    const trimmedDescription = formData.description.trim();
    const trimmedImageUrl = formData.imageUrl.trim();

    if (!trimmedName) {
      setModalError("Name is required.");
      return;
    }
    if (trimmedName.length > 100) {
      setModalError("Name cannot exceed 100 characters.");
      return;
    }

    if (!editingSub) {
      if (!trimmedSlug) {
        setModalError("Slug is required.");
        return;
      }
      if (!/^[a-z0-9-]+$/.test(trimmedSlug)) {
        setModalError(
          "Slug must only contain lowercase letters, numbers, and hyphens."
        );
        return;
      }
    }

    if (trimmedDescription.length > 200) {
      setModalError("Description cannot exceed 200 characters.");
      return;
    }

    if (trimmedImageUrl) {
      try {
        const parsedImage = new URL(trimmedImageUrl);
        if (
          parsedImage.protocol !== "http:" &&
          parsedImage.protocol !== "https:"
        ) {
          setModalError("Image URL must be a valid http:// or https:// URL.");
          return;
        }
      } catch {
        setModalError("Image URL must be a valid http:// or https:// URL.");
        return;
      }
    }

    setSaving(true);

    const parsedOrder = Number.isFinite(Number(formData.order))
      ? Math.trunc(Number(formData.order))
      : 0;

    const payload = editingSub
      ? {
          name: trimmedName,
          description: trimmedDescription,
          imageUrl: trimmedImageUrl,
          order: parsedOrder,
        }
      : {
          slug: trimmedSlug,
          name: trimmedName,
          description: trimmedDescription,
          imageUrl: trimmedImageUrl,
          order: parsedOrder,
        };

    try {
      const endpoint = editingSub
        ? `${apiUrl.replace(/\/$/, "")}/admin/services/sub-categories/${encodeURIComponent(
            editingSub.slug
          )}`
        : `${apiUrl.replace(/\/$/, "")}/admin/services/sub-categories`;

      const res = await fetch(endpoint, {
        method: editingSub ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok && data.subCategory) {
        const saved: AdminSubCategoryItem = data.subCategory;
        if (editingSub) {
          setSubCategories((prev) =>
            prev
              .map((item) => (item.slug === editingSub.slug ? saved : item))
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          );
          setSuccess(`Sub-category "${trimmedName}" updated successfully.`);
        } else {
          setSubCategories((prev) =>
            [...prev, saved].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          );
          setSuccess(`Sub-category "${trimmedName}" created successfully.`);
        }
        triggerRevalidation();
        setIsModalOpen(false);
        setEditingSub(null);
        setTimeout(() => setSuccess(null), 3500);
      } else {
        setModalError(
          data.error || "Failed to save sub-category. Please check your inputs."
        );
        if (Array.isArray(data.details) && data.details.length > 0) {
          setModalErrorDetails(data.details.map(String));
        }
      }
    } catch {
      setModalError("Network error saving sub-category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingSub) return;

    setIsDeleting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/sub-categories/${encodeURIComponent(
          deletingSub.slug
        )}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        triggerRevalidation();
        setSubCategories((prev) =>
          prev.filter((item) => item.slug !== deletingSub.slug)
        );
        setSuccess(
          `Sub-category "${deletingSub.name}" deleted successfully.`
        );
        setDeletingSub(null);
        setTimeout(() => setSuccess(null), 3500);
      } else {
        setError(data.error || "Failed to delete sub-category.");
        setDeletingSub(null);
      }
    } catch {
      setError("Network error deleting sub-category.");
      setDeletingSub(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <Link
              href="/admin/services"
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-muted dark:text-[#A8A8B8] hover:text-royal dark:hover:text-lime transition-colors"
            >
              <span>←</span>
              <span>Services Settings</span>
            </Link>
            <span className="text-muted/40" aria-hidden="true">
              /
            </span>
            <Link
              href="/admin/services/demos"
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-muted dark:text-[#A8A8B8] hover:text-royal dark:hover:text-lime transition-colors"
            >
              <span>Live Demos</span>
            </Link>
            <span className="text-muted/40" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-royal dark:text-[#7888FF] select-none">
              SUB-CATEGORIES
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-ink dark:text-cream">
            Demo Sub-Categories
          </h1>
          <p className="text-muted dark:text-[#A8A8B8] text-sm sm:text-base mt-1.5 max-w-2xl leading-relaxed">
            Manage business types (Salon, Cafe, Bakery, Clinic, etc.). New sub-categories appear automatically across all tier demo pages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full bg-coral hover:bg-[#E84E2E] text-white font-medium text-sm transition-all duration-200 shadow-sm active:scale-95 shrink-0 select-none cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span>Add Sub-Category</span>
        </button>
      </div>

      {/* Feedback Notifications */}
      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium flex items-center justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 text-sm font-bold ml-3 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium flex items-center justify-between"
        >
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="text-emerald-600 hover:text-emerald-800 text-sm font-bold ml-3 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {/* Sub-Categories List */}
      {loading ? (
        <div className="p-16 text-center text-muted font-mono text-sm bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10">
          Loading sub-categories…
        </div>
      ) : subCategories.length === 0 ? (
        <div className="p-12 sm:p-16 text-center bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10">
          <p className="text-muted dark:text-[#A8A8B8] font-mono text-sm mb-4">
            No sub-categories found in the database yet.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-royal text-white text-xs font-medium uppercase tracking-wider cursor-pointer"
          >
            Add first sub-category
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10 overflow-hidden shadow-sm">
          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] dark:bg-[#0B0F24] border-b border-black/5 dark:border-white/5 text-muted dark:text-[#A8A8B8] font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-5 font-semibold w-16 text-center">
                    Order
                  </th>
                  <th className="py-3.5 px-5 font-semibold">Category</th>
                  <th className="py-3.5 px-5 font-semibold">Slug</th>
                  <th className="py-3.5 px-5 font-semibold text-center">
                    Demos
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {subCategories.map((sub) => (
                  <tr
                    key={sub.slug}
                    className="hover:bg-black/[0.015] dark:hover:bg-white/[0.015] transition-colors"
                  >
                    <td className="py-4 px-5 text-center font-mono text-xs text-muted dark:text-[#A8A8B8]">
                      #{sub.order ?? 0}
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        {sub.imageUrl && (
                          <div className="relative w-16 aspect-[16/10] rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                            <Image
                              src={sub.imageUrl}
                              alt={`${sub.name} thumbnail`}
                              fill
                              sizes="64px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-ink dark:text-cream text-base">
                            {sub.name}
                          </div>
                          {sub.description && (
                            <div className="text-xs text-muted dark:text-[#A8A8B8] mt-0.5 line-clamp-1 max-w-md">
                              {sub.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-block font-mono text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-royal dark:bg-royal/20 dark:text-[#7888FF] border border-indigo-200 dark:border-royal/30">
                        {sub.slug}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-center">
                      <span className="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                        {sub.demoCount ?? 0}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(sub)}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold text-royal dark:text-[#7888FF] hover:bg-royal/10 dark:hover:bg-royal/20 transition-colors select-none cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingSub(sub)}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors select-none cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="sm:hidden divide-y divide-black/5 dark:divide-white/5">
            {subCategories.map((sub) => (
              <div key={sub.slug} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {sub.imageUrl && (
                      <div className="relative w-16 aspect-[16/10] rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                        <Image
                          src={sub.imageUrl}
                          alt={`${sub.name} thumbnail`}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-muted dark:text-[#A8A8B8] block mb-1">
                        Order #{sub.order ?? 0}
                      </span>
                      <h3 className="font-bold text-base text-ink dark:text-cream break-words">
                        {sub.name}
                      </h3>
                    </div>
                  </div>

                  <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50 shrink-0">
                    {sub.demoCount ?? 0} demos
                  </span>
                </div>

                <div>
                  <span className="inline-block font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 text-royal dark:bg-royal/20 dark:text-[#7888FF] border border-indigo-200 dark:border-royal/30">
                    {sub.slug}
                  </span>
                </div>

                {sub.description && (
                  <p className="text-xs text-muted dark:text-[#A8A8B8] leading-relaxed">
                    {sub.description}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(sub)}
                    className="flex-1 min-h-[44px] flex items-center justify-center py-2 rounded-xl text-xs font-semibold text-royal dark:text-[#7888FF] bg-royal/5 dark:bg-royal/15 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingSub(sub)}
                    className="flex-1 min-h-[44px] flex items-center justify-center py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#151C3B] rounded-3xl p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-6">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] block">
                  {editingSub ? "Modify Sub-Category" : "New Business Type"}
                </span>
                <h2
                  id="sub-modal-title"
                  className="text-xl sm:text-2xl font-black text-ink dark:text-cream tracking-tight mt-0.5"
                >
                  {editingSub
                    ? `Edit: ${editingSub.name}`
                    : "Add Sub-Category"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-muted hover:text-ink dark:text-[#A8A8B8] dark:hover:text-cream hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium space-y-1"
              >
                <p>{modalError}</p>
                {modalErrorDetails.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] space-y-0.5">
                    {modalErrorDetails.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-sub-name"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Name <span className="text-coral">*</span>
                </label>
                <input
                  id="field-sub-name"
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Bakery"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              {/* Slug */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-sub-slug"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Slug <span className="text-coral">*</span>
                </label>
                <input
                  id="field-sub-slug"
                  type="text"
                  required
                  maxLength={100}
                  disabled={Boolean(editingSub)}
                  value={formData.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setFormData((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }));
                  }}
                  placeholder="e.g. bakery"
                  className="w-full px-4 py-3 text-base font-mono rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal disabled:opacity-60 disabled:cursor-not-allowed"
                />
                <span className="font-mono text-[11px] text-muted dark:text-[#A8A8B8]">
                  {editingSub
                    ? "Slug cannot be changed after creation so existing URLs and demos stay valid."
                    : "Lowercase letters, numbers, and hyphens only (used in /services/demos/<tier>/<slug>)."}
                </span>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-sub-description"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Description
                </label>
                <textarea
                  id="field-sub-description"
                  rows={2}
                  maxLength={200}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="e.g. Bakeries & cake studios"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal leading-relaxed resize-y"
                />
              </div>

              {/* Order */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-sub-order"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Display Order
                </label>
                <input
                  id="field-sub-order"
                  type="number"
                  value={formData.order}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      order: parseInt(e.target.value, 10) || 0,
                    }))
                  }
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              {/* Card Image */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="field-sub-imageUrl"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Card image
                </label>

                {formData.imageUrl && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-40 aspect-[16/10] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                      <Image
                        src={formData.imageUrl}
                        alt="Sub-category preview"
                        fill
                        sizes="160px"
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, imageUrl: "" }))
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/60 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      Remove image
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <input
                    id="field-sub-imageFile"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingImage}
                    onChange={handleImageFileChange}
                    className="w-full text-base file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-ink file:text-cream dark:file:bg-cream dark:file:text-ink hover:file:opacity-90 text-muted dark:text-[#A8A8B8] cursor-pointer disabled:opacity-60"
                  />
                  <span className="font-mono text-[11px] text-muted dark:text-[#A8A8B8]">
                    {uploadingImage
                      ? "Uploading image..."
                      : "JPG, PNG, or WEBP (max 5MB)"}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="field-sub-imageUrl"
                    className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                  >
                    or paste image URL
                  </label>
                  <input
                    id="field-sub-imageUrl"
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://res.cloudinary.com/.../category.webp"
                    className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold text-muted hover:text-ink dark:text-[#A8A8B8] dark:hover:text-cream cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-coral hover:bg-[#E84E2E] text-white text-sm font-semibold shadow-sm transition-all duration-200 disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Saving..."
                    : editingSub
                    ? "Update Sub-Category"
                    : "Create Sub-Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingSub && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#151C3B] rounded-3xl p-6 sm:p-7 border border-black/10 dark:border-white/10 shadow-2xl">
            <h2
              id="sub-delete-title"
              className="text-xl font-black text-ink dark:text-cream mb-2"
            >
              Delete Sub-Category
            </h2>
            <p className="text-sm text-muted dark:text-[#A8A8B8] leading-relaxed mb-6">
              Are you sure you want to delete{" "}
              <strong className="text-ink dark:text-cream">
                {deletingSub.name}
              </strong>{" "}
              (<code className="font-mono text-xs">{deletingSub.slug}</code>)?
              {(deletingSub.demoCount ?? 0) > 0 && (
                <span className="block mt-2 text-red-600 dark:text-red-400 font-medium">
                  Note: {deletingSub.demoCount}{" "}
                  {deletingSub.demoCount === 1 ? "demo uses" : "demos use"} this
                  category — deletion will be blocked until those demos are
                  reassigned or removed.
                </span>
              )}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingSub(null)}
                disabled={isDeleting}
                className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold text-muted hover:text-ink dark:text-[#A8A8B8] dark:hover:text-cream cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
