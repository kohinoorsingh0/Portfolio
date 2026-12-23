"use client";

import { useState, useEffect, useMemo, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminShell from "@/components/admin/AdminShell";
import {
  triggerRevalidation,
  getSubCategories,
  FALLBACK_SUB_CATEGORIES,
  ServiceSubCategoryData,
} from "@/lib/api";
import { PACKAGES } from "@/lib/demoCategories";

export interface ServiceDemoItem {
  _id: string;
  title: string;
  package: string;
  category: string;
  description: string;
  liveUrl: string;
  imageUrl?: string;
  desktopImage?: string;
  tabletImage?: string;
  mobileImage?: string;
  order: number;
  featured: boolean;
  visible: boolean;
  showInGallery?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface DemoFormState {
  title: string;
  package: string;
  category: string;
  description: string;
  liveUrl: string;
  imageUrl: string;
  desktopImage: string;
  tabletImage: string;
  mobileImage: string;
  order: number;
  featured: boolean;
  visible: boolean;
  showInGallery: boolean;
}

const DEFAULT_FORM: DemoFormState = {
  title: "",
  package: "",
  category: "",
  description: "",
  liveUrl: "",
  imageUrl: "",
  desktopImage: "",
  tabletImage: "",
  mobileImage: "",
  order: 1,
  featured: false,
  visible: true,
  showInGallery: true,
};

type DemoImageField = "desktopImage" | "tabletImage" | "mobileImage" | "imageUrl";

const DEVICE_UPLOAD_FIELDS: Array<{
  field: DemoImageField;
  label: string;
  placeholder: string;
}> = [
  {
    field: "desktopImage",
    label: "Desktop",
    placeholder: "https://res.cloudinary.com/.../desktop.webp",
  },
  {
    field: "tabletImage",
    label: "Tablet",
    placeholder: "https://res.cloudinary.com/.../tablet.webp",
  },
  {
    field: "mobileImage",
    label: "Mobile",
    placeholder: "https://res.cloudinary.com/.../mobile.webp",
  },
];

export default function AdminServiceDemosPage() {
  const [demos, setDemos] = useState<ServiceDemoItem[]>([]);
  const [subCategories, setSubCategories] = useState<ServiceSubCategoryData[]>(
    FALLBACK_SUB_CATEGORIES
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalErrorDetails, setModalErrorDetails] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  // Category filter tab: "All" or a dynamic category from existing demos
  const [selectedFilter, setSelectedFilter] = useState<string>("All");

  // Modal state for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDemo, setEditingDemo] = useState<ServiceDemoItem | null>(null);
  const [formData, setFormData] = useState<DemoFormState>(DEFAULT_FORM);
  const [uploadingField, setUploadingField] = useState<DemoImageField | null>(
    null
  );

  // Delete confirmation dialog state
  const [deletingDemo, setDeletingDemo] = useState<ServiceDemoItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const fetchDemos = async () => {
    try {
      setError(null);
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/demos`,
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
        setDemos(Array.isArray(data) ? data : []);
      } else {
        setError("Failed to fetch live demos from server.");
      }
    } catch {
      setError("Network error loading live demos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemos();
    getSubCategories().then(setSubCategories);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl]);

  const handleOpenAdd = () => {
    setEditingDemo(null);
    const maxOrder = demos.reduce((max, d) => Math.max(max, d.order || 0), 0);
    setFormData({
      title: "",
      package: "",
      category: selectedFilter !== "All" ? selectedFilter : "",
      description: "",
      liveUrl: "",
      imageUrl: "",
      desktopImage: "",
      tabletImage: "",
      mobileImage: "",
      order: maxOrder + 1,
      featured: false,
      visible: true,
      showInGallery: true,
    });
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (demo: ServiceDemoItem) => {
    setEditingDemo(demo);
    setFormData({
      title: demo.title,
      package: demo.package || "",
      category: demo.category,
      description: demo.description || "",
      liveUrl: demo.liveUrl,
      imageUrl: demo.imageUrl || "",
      desktopImage: demo.desktopImage || "",
      tabletImage: demo.tabletImage || "",
      mobileImage: demo.mobileImage || "",
      order: demo.order,
      featured: Boolean(demo.featured),
      visible: demo.visible !== false,
      showInGallery: demo.showInGallery !== false,
    });
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);
    setIsModalOpen(true);
  };

  const handleImageFileChange = async (
    field: DemoImageField,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setModalError("Invalid file type. Only JPG, PNG, and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setModalError("Screenshot file size exceeds the 5MB limit.");
      e.target.value = "";
      return;
    }

    setUploadingField(field);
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
        setFormData((prev) => ({ ...prev, [field]: data.url }));
      } else {
        setModalError(data.error || "Failed to upload screenshot image.");
      }
    } catch {
      setModalError("Network error uploading screenshot image.");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingDemo(null);
    setModalError(null);
    setModalErrorDetails([]);
  };

  const handleToggleVisibility = async (demo: ServiceDemoItem) => {
    const updatedVisible = !demo.visible;
    setDemos((prev) =>
      prev.map((d) =>
        d._id === demo._id ? { ...d, visible: updatedVisible } : d
      )
    );

    try {
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/demos/${demo._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: demo.title,
            package: demo.package || "single-page",
            category: demo.category,
            description: demo.description || "",
            liveUrl: demo.liveUrl,
            imageUrl: demo.imageUrl || "",
            desktopImage: demo.desktopImage || "",
            tabletImage: demo.tabletImage || "",
            mobileImage: demo.mobileImage || "",
            order: demo.order,
            featured: Boolean(demo.featured),
            visible: updatedVisible,
            showInGallery: demo.showInGallery !== false,
          }),
        }
      );

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!res.ok) {
        setDemos((prev) =>
          prev.map((d) =>
            d._id === demo._id ? { ...d, visible: demo.visible } : d
          )
        );
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to update visibility toggle.");
      } else {
        triggerRevalidation();
        setSuccess(
          `"${demo.title}" is now ${updatedVisible ? "visible" : "hidden"}.`
        );
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch {
      setDemos((prev) =>
        prev.map((d) =>
          d._id === demo._id ? { ...d, visible: demo.visible } : d
        )
      );
      setError("Network error updating visibility.");
    }
  };

  const handleToggleGallery = async (demo: ServiceDemoItem) => {
    const currentlyInGallery = demo.showInGallery !== false;
    const updatedInGallery = !currentlyInGallery;

    setDemos((prev) =>
      prev.map((d) =>
        d._id === demo._id ? { ...d, showInGallery: updatedInGallery } : d
      )
    );

    try {
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/demos/${demo._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: demo.title,
            package: demo.package || "single-page",
            category: demo.category,
            description: demo.description || "",
            liveUrl: demo.liveUrl,
            imageUrl: demo.imageUrl || "",
            desktopImage: demo.desktopImage || "",
            tabletImage: demo.tabletImage || "",
            mobileImage: demo.mobileImage || "",
            order: demo.order,
            featured: Boolean(demo.featured),
            visible: demo.visible !== false,
            showInGallery: updatedInGallery,
          }),
        }
      );

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      if (!res.ok) {
        setDemos((prev) =>
          prev.map((d) =>
            d._id === demo._id ? { ...d, showInGallery: currentlyInGallery } : d
          )
        );
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to update gallery visibility.");
      } else {
        triggerRevalidation();
        setSuccess(
          `"${demo.title}" is now ${
            updatedInGallery ? "shown in gallery" : "removed from gallery"
          }.`
        );
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch {
      setDemos((prev) =>
        prev.map((d) =>
          d._id === demo._id ? { ...d, showInGallery: currentlyInGallery } : d
        )
      );
      setError("Network error updating gallery visibility.");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setModalError(null);
    setModalErrorDetails([]);
    setSuccess(null);

    const trimmedTitle = formData.title.trim();
    const trimmedPackage = formData.package.trim();
    const trimmedCategory = formData.category.trim();
    const trimmedDescription = formData.description.trim();
    const trimmedLiveUrl = formData.liveUrl.trim();
    const trimmedImageUrl = formData.imageUrl.trim();
    const trimmedDesktopImage = formData.desktopImage.trim();
    const trimmedTabletImage = formData.tabletImage.trim();
    const trimmedMobileImage = formData.mobileImage.trim();

    if (!trimmedTitle) {
      setModalError("Title is required.");
      return;
    }
    if (!trimmedPackage) {
      setModalError("Package is required.");
      return;
    }
    if (!trimmedCategory) {
      setModalError("Category is required.");
      return;
    }
    if (!trimmedLiveUrl || !trimmedLiveUrl.startsWith("https://")) {
      setModalError("Live URL is required and must start with https://");
      return;
    }
    try {
      const parsed = new URL(trimmedLiveUrl);
      if (parsed.protocol !== "https:") {
        setModalError("Live URL must be a valid https:// URL.");
        return;
      }
    } catch {
      setModalError("Live URL must be a valid https:// URL.");
      return;
    }

    for (const [label, urlVal] of [
      ["Desktop image URL", trimmedDesktopImage],
      ["Tablet image URL", trimmedTabletImage],
      ["Mobile image URL", trimmedMobileImage],
      ["Fallback screenshot URL", trimmedImageUrl],
    ] as const) {
      if (urlVal) {
        try {
          const parsedImage = new URL(urlVal);
          if (
            parsedImage.protocol !== "http:" &&
            parsedImage.protocol !== "https:"
          ) {
            setModalError(`${label} must be a valid http:// or https:// URL.`);
            return;
          }
        } catch {
          setModalError(`${label} must be a valid http:// or https:// URL.`);
          return;
        }
      }
    }

    setSaving(true);

    const payload = {
      title: trimmedTitle,
      package: trimmedPackage,
      category: trimmedCategory,
      description: trimmedDescription,
      liveUrl: trimmedLiveUrl,
      imageUrl: trimmedImageUrl,
      desktopImage: trimmedDesktopImage,
      tabletImage: trimmedTabletImage,
      mobileImage: trimmedMobileImage,
      order: Number.isFinite(Number(formData.order))
        ? Math.trunc(Number(formData.order))
        : 0,
      featured: Boolean(formData.featured),
      visible: Boolean(formData.visible),
      showInGallery: Boolean(formData.showInGallery),
    };

    try {
      const endpoint = editingDemo
        ? `${apiUrl.replace(/\/$/, "")}/admin/services/demos/${editingDemo._id}`
        : `${apiUrl.replace(/\/$/, "")}/admin/services/demos`;

      const method = editingDemo ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        const savedDemo: ServiceDemoItem = {
          ...data.demo,
          package: data.demo?.package || payload.package,
          imageUrl: data.demo?.imageUrl ?? payload.imageUrl,
          desktopImage: data.demo?.desktopImage ?? payload.desktopImage,
          tabletImage: data.demo?.tabletImage ?? payload.tabletImage,
          mobileImage: data.demo?.mobileImage ?? payload.mobileImage,
          showInGallery: data.demo?.showInGallery ?? payload.showInGallery,
        };
        if (editingDemo) {
          setDemos((prev) =>
            prev.map((d) => (d._id === editingDemo._id ? savedDemo : d))
          );
          setSuccess(`Demo "${trimmedTitle}" updated successfully.`);
        } else {
          setDemos((prev) => [...prev, savedDemo]);
          setSuccess(`Demo "${trimmedTitle}" created successfully.`);
        }
        triggerRevalidation();
        setIsModalOpen(false);
        setEditingDemo(null);
        setTimeout(() => setSuccess(null), 3500);
      } else {
        setModalError(
          data.error || "Failed to save demo. Please check your inputs."
        );
        if (Array.isArray(data.details) && data.details.length > 0) {
          setModalErrorDetails(data.details.map(String));
        }
      }
    } catch {
      setModalError("Network error saving demo.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDemo) return;

    setIsDeleting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(
        `${apiUrl.replace(/\/$/, "")}/admin/services/demos/${deletingDemo._id}`,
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
        setDemos((prev) => prev.filter((d) => d._id !== deletingDemo._id));
        setSuccess(`Demo "${deletingDemo.title}" was permanently deleted.`);
        setDeletingDemo(null);
        setTimeout(() => setSuccess(null), 3500);
      } else {
        setError(data.error || "Failed to delete demo.");
      }
    } catch {
      setError("Network error deleting demo.");
    } finally {
      setIsDeleting(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    demos.forEach((d) => {
      if (d.category?.trim()) set.add(d.category.trim());
    });
    return Array.from(set);
  }, [demos]);

  const filteredDemos = useMemo(() => {
    let list = [...demos];
    if (selectedFilter !== "All") {
      list = list.filter(
        (d) => d.category.toLowerCase() === selectedFilter.toLowerCase()
      );
    }
    return list.sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [demos, selectedFilter]);

  const stats = useMemo(() => {
    const total = demos.length;
    const featured = demos.filter((d) => d.featured).length;
    const galleryCount = demos.filter(
      (d) => d.visible !== false && d.showInGallery !== false
    ).length;
    const visibleCount = demos.filter((d) => d.visible).length;
    const hiddenCount = total - visibleCount;
    return { total, featured, galleryCount, visibleCount, hiddenCount };
  }, [demos]);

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
              href="/admin/services/sub-categories"
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-muted dark:text-[#A8A8B8] hover:text-royal dark:hover:text-lime transition-colors"
            >
              <span>Sub-Categories</span>
            </Link>
            <span className="text-muted/40" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-royal dark:text-[#7888FF] select-none">
              LIVE DEMOS
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-ink dark:text-cream">
            Live Demos Management
          </h1>
          <p className="text-muted dark:text-[#A8A8B8] text-sm sm:text-base mt-1.5 max-w-2xl leading-relaxed">
            Add, organize, and toggle visibility for live business website demos displayed on your Services page.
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
          <span>Add New Demo</span>
        </button>
      </div>

      {/* Stats Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10">
          <span className="block font-mono text-[10px] uppercase font-bold tracking-wider text-muted dark:text-[#A8A8B8]">
            Total Demos
          </span>
          <span className="text-2xl font-black text-ink dark:text-cream mt-0.5 block">
            {stats.total}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10">
          <span className="block font-mono text-[10px] uppercase font-bold tracking-wider text-royal dark:text-[#7888FF]">
            Featured
          </span>
          <span className="text-2xl font-black text-ink dark:text-cream mt-0.5 block">
            {stats.featured}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10">
          <span className="block font-mono text-[10px] uppercase font-bold tracking-wider text-coral">
            In Gallery
          </span>
          <span className="text-2xl font-black text-ink dark:text-cream mt-0.5 block">
            {stats.galleryCount}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10">
          <span className="block font-mono text-[10px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">
            Visible
          </span>
          <span className="text-2xl font-black text-ink dark:text-cream mt-0.5 block">
            {stats.visibleCount}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10">
          <span className="block font-mono text-[10px] uppercase font-bold tracking-wider text-zinc-500 dark:text-zinc-400">
            Hidden
          </span>
          <span className="text-2xl font-black text-ink dark:text-cream mt-0.5 block">
            {stats.hiddenCount}
          </span>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium flex items-center justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-500 hover:text-red-700 text-sm font-bold ml-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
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
            className="text-emerald-600 hover:text-emerald-800 text-sm font-bold ml-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {/* Category Filter Tabs */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {["All", ...categories].map((cat) => {
            const active = selectedFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-mono text-xs font-semibold tracking-wider transition-all select-none cursor-pointer ${
                  active
                    ? "bg-royal text-white shadow-sm"
                    : "bg-white dark:bg-[#121730] text-muted dark:text-[#A8A8B8] border border-black/10 dark:border-white/10 hover:text-ink dark:hover:text-cream"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Demos List */}
      {loading ? (
        <div className="p-16 text-center text-muted font-mono text-sm bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10">
          Loading live demos…
        </div>
      ) : filteredDemos.length === 0 ? (
        <div className="p-12 sm:p-16 text-center bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10">
          <p className="text-muted dark:text-[#A8A8B8] font-mono text-sm mb-4">
            {demos.length === 0
              ? "No live demos added yet."
              : `No demos found in category "${selectedFilter}".`}
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-royal text-white text-xs font-medium uppercase tracking-wider cursor-pointer"
          >
            Add first demo
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121730] rounded-3xl border border-black/10 dark:border-white/10 overflow-hidden shadow-sm">
          {/* Desktop Table View (sm:block) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF8F5] dark:bg-[#0B0F24] border-b border-black/5 dark:border-white/5 text-muted dark:text-[#A8A8B8] font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-5 font-semibold w-16 text-center">
                    Order
                  </th>
                  <th className="py-3.5 px-5 font-semibold">Title</th>
                  <th className="py-3.5 px-5 font-semibold">Package &amp; Category</th>
                  <th className="py-3.5 px-5 font-semibold">Live URL</th>
                  <th className="py-3.5 px-5 font-semibold text-center">
                    Featured
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-center">
                    Gallery
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-center">
                    Visible
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 dark:divide-white/5">
                {filteredDemos.map((demo) => (
                  <tr
                    key={demo._id}
                    className="hover:bg-black/[0.015] dark:hover:bg-white/[0.015] transition-colors"
                  >
                    <td className="py-4 px-5 text-center font-mono text-xs text-muted dark:text-[#A8A8B8]">
                      #{demo.order}
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        {(demo.desktopImage ||
                          demo.imageUrl ||
                          demo.tabletImage ||
                          demo.mobileImage) && (
                          <div className="relative w-16 aspect-[16/10] rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                            <Image
                              src={
                                demo.desktopImage ||
                                demo.imageUrl ||
                                demo.tabletImage ||
                                demo.mobileImage ||
                                ""
                              }
                              alt={`${demo.title} screenshot`}
                              fill
                              sizes="64px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-ink dark:text-cream text-base">
                            {demo.title}
                          </div>
                          {demo.description && (
                            <div className="text-xs text-muted dark:text-[#A8A8B8] mt-0.5 line-clamp-1 max-w-xs">
                              {demo.description}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block font-mono text-[11px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                          {PACKAGES.find((p) => p.slug === demo.package)?.name ||
                            demo.package ||
                            "Single Page"}
                        </span>
                        <span className="inline-block font-mono text-[11px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-royal dark:bg-royal/20 dark:text-[#7888FF] border border-indigo-200 dark:border-royal/30">
                          {subCategories.find((c) => c.slug === demo.category)
                            ?.name || demo.category}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-5 max-w-[240px]">
                      <a
                        href={demo.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-royal dark:text-[#7888FF] hover:underline truncate block"
                        title={demo.liveUrl}
                      >
                        {demo.liveUrl}
                      </a>
                    </td>

                    <td className="py-4 px-5 text-center">
                      {demo.featured ? (
                        <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                          Featured
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-muted dark:text-[#A8A8B8]">
                          —
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleGallery(demo)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full font-mono text-xs font-medium border transition-colors select-none cursor-pointer ${
                          demo.showInGallery !== false
                            ? "bg-lime/25 dark:bg-lime/15 text-ink dark:text-lime border-lime/60"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                        }`}
                        title="Click to toggle gallery visibility"
                      >
                        {demo.showInGallery !== false
                          ? "In gallery"
                          : "Not in gallery"}
                      </button>
                    </td>

                    <td className="py-4 px-5 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(demo)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full font-mono text-xs font-medium border transition-colors select-none cursor-pointer ${
                          demo.visible
                            ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                        }`}
                        title="Click to toggle visibility"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            demo.visible ? "bg-emerald-500" : "bg-zinc-400"
                          }`}
                        />
                        {demo.visible ? "Visible" : "Hidden"}
                      </button>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(demo)}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-semibold text-royal dark:text-[#7888FF] hover:bg-royal/10 dark:hover:bg-royal/20 transition-colors select-none cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDemo(demo)}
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

          {/* Mobile Card View (<sm:block) */}
          <div className="sm:hidden divide-y divide-black/5 dark:divide-white/5">
            {filteredDemos.map((demo) => (
              <div key={demo._id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {(demo.desktopImage ||
                      demo.imageUrl ||
                      demo.tabletImage ||
                      demo.mobileImage) && (
                      <div className="relative w-16 aspect-[16/10] rounded-lg overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                        <Image
                          src={
                            demo.desktopImage ||
                            demo.imageUrl ||
                            demo.tabletImage ||
                            demo.mobileImage ||
                            ""
                          }
                          alt={`${demo.title} screenshot`}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-muted dark:text-[#A8A8B8] block mb-1">
                        Order #{demo.order}
                      </span>
                      <h3 className="font-bold text-base text-ink dark:text-cream break-words">
                        {demo.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(demo)}
                    className={`inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-full font-mono text-[11px] font-medium border shrink-0 cursor-pointer ${
                      demo.visible
                        ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        demo.visible ? "bg-emerald-500" : "bg-zinc-400"
                      }`}
                    />
                    {demo.visible ? "Visible" : "Hidden"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                    {PACKAGES.find((p) => p.slug === demo.package)?.name ||
                      demo.package ||
                      "Single Page"}
                  </span>
                  <span className="font-mono text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-royal dark:bg-royal/20 dark:text-[#7888FF] border border-indigo-200 dark:border-royal/30">
                    {subCategories.find((c) => c.slug === demo.category)
                      ?.name || demo.category}
                  </span>
                  {demo.featured && (
                    <span className="font-mono text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-lime/30 text-ink dark:bg-lime/20 dark:text-lime border border-lime/50">
                      Featured
                    </span>
                  )}
                </div>

                <a
                  href={demo.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-royal dark:text-[#7888FF] hover:underline break-all block"
                >
                  {demo.liveUrl}
                </a>

                {demo.description && (
                  <p className="text-xs text-muted dark:text-[#A8A8B8] leading-relaxed">
                    {demo.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleGallery(demo)}
                    className={`inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-full font-mono text-[11px] font-medium border cursor-pointer ${
                      demo.showInGallery !== false
                        ? "bg-lime/25 dark:bg-lime/15 text-ink dark:text-lime border-lime/60"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700"
                    }`}
                  >
                    {demo.showInGallery !== false
                      ? "In gallery"
                      : "Not in gallery"}
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(demo)}
                    className="flex-1 min-h-[44px] flex items-center justify-center py-2 rounded-xl text-xs font-semibold text-center text-royal dark:text-[#7888FF] bg-royal/5 dark:bg-royal/15 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingDemo(demo)}
                    className="flex-1 min-h-[44px] flex items-center justify-center py-2 rounded-xl text-xs font-semibold text-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ADD / EDIT MODAL                                               */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#151C3B] rounded-3xl p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-6">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-royal dark:text-[#7888FF] block">
                  {editingDemo ? "Modify Demo" : "New Live Demo"}
                </span>
                <h2
                  id="demo-modal-title"
                  className="text-xl sm:text-2xl font-black text-ink dark:text-cream tracking-tight mt-0.5"
                >
                  {editingDemo ? `Edit: ${editingDemo.title}` : "Add Live Demo"}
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
                className="mb-5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium space-y-1"
              >
                <p>{modalError}</p>
                {modalErrorDetails.length > 0 && (
                  <ul className="list-disc pl-5 text-xs space-y-0.5">
                    {modalErrorDetails.map((detail, idx) => (
                      <li key={idx}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-demo-title"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Demo Title <span className="text-coral">*</span>
                </label>
                <input
                  id="field-demo-title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Glow Studio Salon"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              {/* Package (Fixed Dropdown) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-demo-package"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Package (Tier) <span className="text-coral">*</span>
                </label>
                <select
                  id="field-demo-package"
                  required
                  value={formData.package}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      package: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  <option value="">Select package…</option>
                  {PACKAGES.map((pkg) => (
                    <option key={pkg.slug} value={pkg.slug}>
                      {pkg.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category (Fixed Dropdown) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-demo-category"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Category (Business Type) <span className="text-coral">*</span>
                </label>
                <select
                  id="field-demo-category"
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  <option value="">Select category…</option>
                  {subCategories.map((sub) => (
                    <option key={sub.slug} value={sub.slug}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Live URL */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-demo-liveUrl"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Live URL <span className="text-coral">*</span>
                </label>
                <input
                  id="field-demo-liveUrl"
                  type="url"
                  required
                  value={formData.liveUrl}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      liveUrl: e.target.value,
                    }))
                  }
                  placeholder="https://example.com/demo"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
                <span className="font-mono text-[11px] text-muted dark:text-[#A8A8B8]">
                  Must start with https:// and be unique across all demos.
                </span>
              </div>

              {/* Device Screenshots: Desktop / Tablet / Mobile + Legacy fallback */}
              <div className="space-y-4">
                {DEVICE_UPLOAD_FIELDS.map(({ field, label, placeholder }) => {
                  const val = formData[field];
                  const isUploadingThis = uploadingField === field;

                  return (
                    <div
                      key={field}
                      className="flex flex-col gap-2 p-3.5 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/10 dark:border-white/10"
                    >
                      <label
                        htmlFor={`field-demo-${field}`}
                        className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                      >
                        {label}
                      </label>

                      {val && (
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="relative w-36 aspect-[16/10] rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 shrink-0">
                            <Image
                              src={val}
                              alt={`${label} preview`}
                              fill
                              sizes="144px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({ ...prev, [field]: "" }))
                            }
                            className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/60 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          >
                            Remove image
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col gap-1.5">
                        <input
                          id={`field-demo-${field}-file`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={uploadingField !== null}
                          onChange={(e) => handleImageFileChange(field, e)}
                          className="w-full text-base file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-ink file:text-cream dark:file:bg-cream dark:file:text-ink hover:file:opacity-90 text-muted dark:text-[#A8A8B8] cursor-pointer disabled:opacity-60"
                        />
                        <span className="font-mono text-[11px] text-muted dark:text-[#A8A8B8]">
                          {isUploadingThis
                            ? `Uploading ${label.toLowerCase()} screenshot...`
                            : "JPG, PNG, or WEBP (max 5MB)"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`field-demo-${field}`}
                          className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                        >
                          or paste {label.toLowerCase()} URL
                        </label>
                        <input
                          id={`field-demo-${field}`}
                          type="url"
                          value={val}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              [field]: e.target.value,
                            }))
                          }
                          placeholder={placeholder}
                          className="w-full px-4 py-3 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Fallback screenshot URL (kept for backward compatibility) */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="field-demo-imageUrl"
                    className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                  >
                    Legacy fallback screenshot URL (optional)
                  </label>
                  <input
                    id="field-demo-imageUrl"
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://res.cloudinary.com/.../screenshot.webp"
                    className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                  />
                </div>
              </div>

              {/* Show in gallery checkbox (placed directly under Screenshot field) */}
              <div className="flex items-center gap-3 min-h-[48px] p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15">
                <input
                  id="field-demo-showInGallery"
                  type="checkbox"
                  checked={formData.showInGallery}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      showInGallery: e.target.checked,
                    }))
                  }
                  className="w-5 h-5 rounded border-black/20 text-royal focus:ring-royal cursor-pointer shrink-0"
                />
                <label
                  htmlFor="field-demo-showInGallery"
                  className="text-sm font-semibold text-ink dark:text-cream cursor-pointer select-none"
                >
                  Show in gallery (top of Services page)
                </label>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-demo-description"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Description
                </label>
                <textarea
                  id="field-demo-description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Brief note about what this demo showcases..."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal leading-relaxed resize-y"
                />
              </div>

              {/* Order + Featured + Visible */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="field-demo-order"
                    className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                  >
                    Order
                  </label>
                  <input
                    id="field-demo-order"
                    type="number"
                    min="0"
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

                <div className="flex items-center gap-3 min-h-[48px] p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15">
                  <input
                    id="field-demo-featured"
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        featured: e.target.checked,
                      }))
                    }
                    className="w-5 h-5 rounded border-black/20 text-royal focus:ring-royal cursor-pointer"
                  />
                  <label
                    htmlFor="field-demo-featured"
                    className="text-sm font-semibold text-ink dark:text-cream cursor-pointer select-none"
                  >
                    Featured
                  </label>
                </div>

                <div className="flex items-center gap-3 min-h-[48px] p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15">
                  <input
                    id="field-demo-visible"
                    type="checkbox"
                    checked={formData.visible}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        visible: e.target.checked,
                      }))
                    }
                    className="w-5 h-5 rounded border-black/20 text-royal focus:ring-royal cursor-pointer"
                  />
                  <label
                    htmlFor="field-demo-visible"
                    className="text-sm font-semibold text-ink dark:text-cream cursor-pointer select-none"
                  >
                    Visible
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-black/15 dark:border-white/15 text-muted dark:text-[#A8A8B8] hover:text-ink dark:hover:text-cream text-sm font-medium transition-colors select-none cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingField !== null}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-coral hover:bg-[#E84E2E] text-white text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 select-none cursor-pointer"
                >
                  {saving
                    ? "Saving…"
                    : editingDemo
                    ? "Save Changes"
                    : "Create Demo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* DELETE CONFIRMATION DIALOG                                     */}
      {/* ============================================================== */}
      {deletingDemo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-demo-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#151C3B] rounded-3xl p-6 sm:p-8 border border-black/10 dark:border-white/10 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>

            <h3
              id="delete-demo-dialog-title"
              className="text-xl font-black text-ink dark:text-cream tracking-tight"
            >
              Confirm Demo Deletion
            </h3>
            <p className="text-muted dark:text-[#A8A8B8] text-sm mt-2 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-ink dark:text-cream">
                &ldquo;{deletingDemo.title}&rdquo;
              </strong>{" "}
              ({deletingDemo.category})? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-black/5 dark:border-white/5">
              <button
                type="button"
                onClick={() => setDeletingDemo(null)}
                disabled={isDeleting}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-black/15 dark:border-white/15 text-muted dark:text-[#A8A8B8] hover:text-ink dark:hover:text-cream text-sm font-medium transition-colors select-none cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50 select-none cursor-pointer"
              >
                {isDeleting ? "Deleting…" : "Delete Demo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
