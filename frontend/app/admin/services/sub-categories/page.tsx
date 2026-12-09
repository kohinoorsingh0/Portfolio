"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { triggerRevalidation } from "@/lib/api";

export interface AdminSubCategoryItem {
  _id?: string;
  slug: string;
  name: string;
  description?: string;
  imageUrl?: string;
  order: number;
  demoCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

function deriveSlugPreview(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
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

  // Modal state for Add / Edit (name-only)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<AdminSubCategoryItem | null>(
    null
  );
  const [nameInput, setNameInput] = useState("");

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
    setNameInput("");
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sub: AdminSubCategoryItem) => {
    setEditingSub(sub);
    setNameInput(sub.name);
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSub(null);
    setNameInput("");
    setModalError(null);
    setModalErrorDetails([]);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);

    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setModalError("Name is required.");
      return;
    }
    if (trimmedName.length > 100) {
      setModalError("Name cannot exceed 100 characters.");
      return;
    }
    if (!editingSub && !deriveSlugPreview(trimmedName)) {
      setModalError("Name must contain letters or numbers to generate a slug.");
      return;
    }

    setSaving(true);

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
        body: JSON.stringify({ name: trimmedName }),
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
        setNameInput("");
        setTimeout(() => setSuccess(null), 3500);
      } else {
        setModalError(
          data.error || "Failed to save sub-category. Please check your input."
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

  const previewSlug = deriveSlugPreview(nameInput);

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
            Manage business types (Salon, Cafe, Bakery, Clinic, etc.) used for demo filter pills and the demo Category dropdown.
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
                  <th className="py-3.5 px-5 font-semibold">Name</th>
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
                    <td className="py-4 px-5 font-bold text-ink dark:text-cream text-base">
                      {sub.name}
                    </td>

                    <td className="py-4 px-5 text-center">
                      <span className="inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                        {sub.demoCount ?? 0} demos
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
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-base text-ink dark:text-cream break-words">
                    {sub.name}
                  </h3>

                  <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50 shrink-0">
                    {sub.demoCount ?? 0} demos
                  </span>
                </div>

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

      {/* ADD / EDIT MODAL (Name only) */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#151C3B] rounded-3xl p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-6">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] block">
                  {editingSub ? "Rename Sub-Category" : "New Business Type"}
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
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Bakery"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
                <p className="font-mono text-xs text-muted dark:text-[#A8A8B8] mt-1">
                  {editingSub ? (
                    <>
                      Slug:{" "}
                      <span className="font-semibold text-ink dark:text-cream">
                        {editingSub.slug}
                      </span>{" "}
                      (badlega nahi)
                    </>
                  ) : (
                    <>
                      Slug banega:{" "}
                      <span className="font-semibold text-ink dark:text-cream">
                        {previewSlug || "—"}
                      </span>
                    </>
                  )}
                </p>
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
                  disabled={saving}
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
              </strong>
              ?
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
