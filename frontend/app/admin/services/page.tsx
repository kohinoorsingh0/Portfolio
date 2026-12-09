"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { triggerRevalidation } from "@/lib/api";

interface ProcessStepItem {
  step: number;
  title: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

interface ServiceSettingsForm {
  heroEyebrow: string;
  heroTitle: string;
  heroHighlightWord: string;
  heroSubtitle: string;
  priceBadge: string;
  includedTitle: string;
  includedItems: string[];
  processTitle: string;
  processSteps: ProcessStepItem[];
  pricingTitle: string;
  pricingTotal: string;
  pricingAdvance: string;
  pricingOnDelivery: string;
  pricingIncludes: string[];
  pricingDomainNote: string;
  pricingLaunchNote: string;
  faqTitle: string;
  faqs: FaqItem[];
  aboutLine: string;
  ctaTitle: string;
  ctaSubtitle: string;
  instagramUrl: string;
  contactUrl: string;
}

const INITIAL_FORM: ServiceSettingsForm = {
  heroEyebrow: "",
  heroTitle: "",
  heroHighlightWord: "",
  heroSubtitle: "",
  priceBadge: "",
  includedTitle: "",
  includedItems: [],
  processTitle: "",
  processSteps: [],
  pricingTitle: "",
  pricingTotal: "",
  pricingAdvance: "",
  pricingOnDelivery: "",
  pricingIncludes: [],
  pricingDomainNote: "",
  pricingLaunchNote: "",
  faqTitle: "",
  faqs: [],
  aboutLine: "",
  ctaTitle: "",
  ctaSubtitle: "",
  instagramUrl: "",
  contactUrl: "",
};

const isValidHttpUrl = (val: string): boolean => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const isValidHttpOrRelativeUrl = (val: string): boolean => {
  if (!val) return false;
  if (val.startsWith("/") && !val.startsWith("//")) return true;
  return isValidHttpUrl(val);
};

interface EditableStringListProps {
  idPrefix: string;
  label: string;
  items: string[];
  placeholder: string;
  addLabel: string;
  onChange: (nextItems: string[]) => void;
}

function EditableStringList({
  idPrefix,
  label,
  items,
  placeholder,
  addLabel,
  onChange,
}: EditableStringListProps) {
  const handleItemChange = (index: number, value: string) => {
    const next = [...items];
    next[index] = value;
    onChange(next);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const handleRemove = (index: number) => {
    onChange(items.filter((_, idx) => idx !== index));
  };

  const handleAdd = () => {
    onChange([...items, ""]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream">
          {label}
        </span>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-black/15 dark:border-white/15 bg-[#FAF8F5] dark:bg-[#0B0F24] hover:border-royal dark:hover:border-lime text-xs font-mono font-semibold text-ink dark:text-cream transition-colors cursor-pointer select-none"
        >
          <span aria-hidden="true">+</span>
          <span>{addLabel}</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs font-mono text-muted dark:text-[#A8A8B8] p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-dashed border-black/15 dark:border-white/15">
          No items yet. Click &ldquo;{addLabel}&rdquo; to add one.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => (
            <div
              key={`${idPrefix}-${idx}`}
              className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/10 dark:border-white/10"
            >
              <div className="flex-1 min-w-0">
                <label htmlFor={`${idPrefix}-${idx}`} className="sr-only">
                  {label} #{idx + 1}
                </label>
                <input
                  id={`${idPrefix}-${idx}`}
                  type="text"
                  maxLength={200}
                  value={item}
                  onChange={(e) => handleItemChange(idx, e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-3.5 py-2.5 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move item ${idx + 1} up`}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#121730] text-ink dark:text-cream hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-mono text-sm cursor-pointer"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label={`Move item ${idx + 1} down`}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#121730] text-ink dark:text-cream hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-mono text-sm cursor-pointer"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove item ${idx + 1}`}
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 flex items-center justify-center font-bold text-sm cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminServicesSettingsPage() {
  const [formData, setFormData] = useState<ServiceSettingsForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [success, setSuccess] = useState<string | null>(null);

  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    let isMounted = true;

    const fetchServicesSettings = async () => {
      try {
        const res = await fetch(`${apiUrl.replace(/\/$/, "")}/admin/services`, {
          credentials: "include",
        });

        if (res.status === 401) {
          window.location.href = "/admin/login";
          return;
        }

        if (res.ok) {
          const data = await res.json();
          if (isMounted && data) {
            setFormData({
              heroEyebrow: data.heroEyebrow || "",
              heroTitle: data.heroTitle || "",
              heroHighlightWord: data.heroHighlightWord || "",
              heroSubtitle: data.heroSubtitle || "",
              priceBadge: data.priceBadge || "",
              includedTitle: data.includedTitle || "",
              includedItems: Array.isArray(data.includedItems)
                ? data.includedItems
                : [],
              processTitle: data.processTitle || "",
              processSteps: Array.isArray(data.processSteps)
                ? data.processSteps.map((s: ProcessStepItem, idx: number) => ({
                    step: idx + 1,
                    title: s.title || "",
                    description: s.description || "",
                  }))
                : [],
              pricingTitle: data.pricingTitle || "",
              pricingTotal: data.pricingTotal || "",
              pricingAdvance: data.pricingAdvance || "",
              pricingOnDelivery: data.pricingOnDelivery || "",
              pricingIncludes: Array.isArray(data.pricingIncludes)
                ? data.pricingIncludes
                : [],
              pricingDomainNote: data.pricingDomainNote || "",
              pricingLaunchNote: data.pricingLaunchNote || "",
              faqTitle: data.faqTitle || "",
              faqs: Array.isArray(data.faqs)
                ? data.faqs.map((f: FaqItem) => ({
                    question: f.question || "",
                    answer: f.answer || "",
                  }))
                : [],
              aboutLine: data.aboutLine || "",
              ctaTitle: data.ctaTitle || "",
              ctaSubtitle: data.ctaSubtitle || "",
              instagramUrl: data.instagramUrl || "",
              contactUrl: data.contactUrl || "",
            });
          }
        } else {
          if (isMounted) {
            setError("Failed to load services settings from server.");
          }
        }
      } catch {
        if (isMounted) {
          setError("Failed to load services settings from server.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchServicesSettings();

    return () => {
      isMounted = false;
    };
  }, [apiUrl]);

  const handleStringChange = (
    field: keyof ServiceSettingsForm,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
    setErrorDetails([]);
    setSuccess(null);
  };

  // Process steps handlers
  const handleStepChange = (
    index: number,
    field: "title" | "description",
    value: string
  ) => {
    setFormData((prev) => {
      const next = prev.processSteps.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, processSteps: next };
    });
    setError(null);
    setErrorDetails([]);
    setSuccess(null);
  };

  const handleMoveStep = (index: number, direction: -1 | 1) => {
    setFormData((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.processSteps.length) return prev;
      const next = [...prev.processSteps];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return {
        ...prev,
        processSteps: next.map((s, idx) => ({ ...s, step: idx + 1 })),
      };
    });
  };

  const handleRemoveStep = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      processSteps: prev.processSteps
        .filter((_, idx) => idx !== index)
        .map((s, idx) => ({ ...s, step: idx + 1 })),
    }));
  };

  const handleAddStep = () => {
    setFormData((prev) => ({
      ...prev,
      processSteps: [
        ...prev.processSteps,
        {
          step: prev.processSteps.length + 1,
          title: "",
          description: "",
        },
      ],
    }));
  };

  // FAQ handlers
  const handleFaqChange = (
    index: number,
    field: "question" | "answer",
    value: string
  ) => {
    setFormData((prev) => {
      const next = prev.faqs.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, faqs: next };
    });
    setError(null);
    setErrorDetails([]);
    setSuccess(null);
  };

  const handleRemoveFaq = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, idx) => idx !== index),
    }));
  };

  const handleAddFaq = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: "", answer: "" }],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setErrorDetails([]);
    setSuccess(null);

    const validationIssues: string[] = [];

    const trimmedHeroTitle = formData.heroTitle.trim();
    if (!trimmedHeroTitle) {
      validationIssues.push("Hero title is required.");
    }

    const trimmedInstagramUrl = formData.instagramUrl.trim();
    if (!trimmedInstagramUrl || !isValidHttpUrl(trimmedInstagramUrl)) {
      validationIssues.push(
        "Instagram URL must be a valid http:// or https:// URL."
      );
    }

    const trimmedContactUrl = formData.contactUrl.trim();
    if (!trimmedContactUrl || !isValidHttpOrRelativeUrl(trimmedContactUrl)) {
      validationIssues.push(
        "Contact URL must be a valid http(s) URL or a root-relative path (e.g. /contact)."
      );
    }

    const cleanedIncludedItems = formData.includedItems.map((item) =>
      item.trim()
    );
    cleanedIncludedItems.forEach((item, idx) => {
      if (!item) {
        validationIssues.push(
          `What's included item #${idx + 1} cannot be empty.`
        );
      } else if (item.length > 200) {
        validationIssues.push(
          `What's included item #${idx + 1} cannot exceed 200 characters.`
        );
      }
    });

    const cleanedProcessSteps = formData.processSteps.map((s, idx) => ({
      step: idx + 1,
      title: s.title.trim(),
      description: s.description.trim(),
    }));
    cleanedProcessSteps.forEach((s, idx) => {
      if (!s.title) {
        validationIssues.push(`Process step #${idx + 1} title is required.`);
      } else if (s.title.length > 200) {
        validationIssues.push(
          `Process step #${idx + 1} title cannot exceed 200 characters.`
        );
      }
      if (!s.description) {
        validationIssues.push(
          `Process step #${idx + 1} description is required.`
        );
      } else if (s.description.length > 200) {
        validationIssues.push(
          `Process step #${idx + 1} description cannot exceed 200 characters.`
        );
      }
    });

    const cleanedPricingIncludes = formData.pricingIncludes.map((item) =>
      item.trim()
    );
    cleanedPricingIncludes.forEach((item, idx) => {
      if (!item) {
        validationIssues.push(`Pricing include #${idx + 1} cannot be empty.`);
      } else if (item.length > 200) {
        validationIssues.push(
          `Pricing include #${idx + 1} cannot exceed 200 characters.`
        );
      }
    });

    const cleanedFaqs = formData.faqs.map((f) => ({
      question: f.question.trim(),
      answer: f.answer.trim(),
    }));
    cleanedFaqs.forEach((f, idx) => {
      if (!f.question) {
        validationIssues.push(`FAQ #${idx + 1} question is required.`);
      } else if (f.question.length > 200) {
        validationIssues.push(
          `FAQ #${idx + 1} question cannot exceed 200 characters.`
        );
      }
      if (!f.answer) {
        validationIssues.push(`FAQ #${idx + 1} answer is required.`);
      } else if (f.answer.length > 200) {
        validationIssues.push(
          `FAQ #${idx + 1} answer cannot exceed 200 characters.`
        );
      }
    });

    if (validationIssues.length > 0) {
      setError(validationIssues[0]);
      setErrorDetails(validationIssues.slice(1));
      return;
    }

    setSaving(true);

    const payload: ServiceSettingsForm = {
      heroEyebrow: formData.heroEyebrow.trim(),
      heroTitle: trimmedHeroTitle,
      heroHighlightWord: formData.heroHighlightWord.trim(),
      heroSubtitle: formData.heroSubtitle.trim(),
      priceBadge: formData.priceBadge.trim(),
      includedTitle: formData.includedTitle.trim(),
      includedItems: cleanedIncludedItems,
      processTitle: formData.processTitle.trim(),
      processSteps: cleanedProcessSteps,
      pricingTitle: formData.pricingTitle.trim(),
      pricingTotal: formData.pricingTotal.trim(),
      pricingAdvance: formData.pricingAdvance.trim(),
      pricingOnDelivery: formData.pricingOnDelivery.trim(),
      pricingIncludes: cleanedPricingIncludes,
      pricingDomainNote: formData.pricingDomainNote.trim(),
      pricingLaunchNote: formData.pricingLaunchNote.trim(),
      faqTitle: formData.faqTitle.trim(),
      faqs: cleanedFaqs,
      aboutLine: formData.aboutLine.trim(),
      ctaTitle: formData.ctaTitle.trim(),
      ctaSubtitle: formData.ctaSubtitle.trim(),
      instagramUrl: trimmedInstagramUrl,
      contactUrl: trimmedContactUrl,
    };

    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, "")}/admin/services`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setSuccess("Services settings updated successfully! Changes are live.");
        triggerRevalidation();
        if (data.settings) {
          setFormData((prev) => ({
            ...prev,
            ...data.settings,
            processSteps: Array.isArray(data.settings.processSteps)
              ? data.settings.processSteps.map(
                  (s: ProcessStepItem, idx: number) => ({
                    step: idx + 1,
                    title: s.title || "",
                    description: s.description || "",
                  })
                )
              : prev.processSteps,
          }));
        }
      } else {
        setError(
          data.error || "Failed to update services settings. Please check your inputs."
        );
        if (Array.isArray(data.details) && data.details.length > 0) {
          setErrorDetails(data.details.map(String));
        }
      }
    } catch {
      setError("Network error updating services settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-royal dark:text-[#7888FF] mb-2 block select-none">
            SERVICES PAGE CMS
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-ink dark:text-cream">
            Services Settings
          </h1>
          <p className="text-muted dark:text-[#A8A8B8] text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
            Edit the copy, included deliverables, process steps, pricing details, FAQs, and CTA links shown on the Services page.
          </p>
        </div>

        <Link
          href="/admin/services/demos"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-full bg-coral hover:bg-[#E84E2E] text-white font-semibold text-sm transition-all duration-200 shadow-sm shrink-0 select-none"
        >
          Manage live demos →
        </Link>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium space-y-1.5"
        >
          <p>{error}</p>
          {errorDetails.length > 0 && (
            <ul className="list-disc pl-5 text-xs space-y-1">
              {errorDetails.map((detail, idx) => (
                <li key={idx}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium"
        >
          {success}
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-muted font-mono text-sm">
          Loading services configuration…
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* (a) Hero */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              1. Hero
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-heroEyebrow"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Hero Eyebrow
                </label>
                <input
                  id="field-heroEyebrow"
                  type="text"
                  value={formData.heroEyebrow}
                  onChange={(e) =>
                    handleStringChange("heroEyebrow", e.target.value)
                  }
                  placeholder="SERVICES"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-priceBadge"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Price Badge
                </label>
                <input
                  id="field-priceBadge"
                  type="text"
                  value={formData.priceBadge}
                  onChange={(e) =>
                    handleStringChange("priceBadge", e.target.value)
                  }
                  placeholder="$99 total"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="field-heroTitle"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Hero Title <span className="text-coral">*</span>
                </label>
                <input
                  id="field-heroTitle"
                  type="text"
                  required
                  value={formData.heroTitle}
                  onChange={(e) =>
                    handleStringChange("heroTitle", e.target.value)
                  }
                  placeholder="Your business deserves a real website."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="field-heroHighlightWord"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Hero Highlight Word
                </label>
                <input
                  id="field-heroHighlightWord"
                  type="text"
                  value={formData.heroHighlightWord}
                  onChange={(e) =>
                    handleStringChange("heroHighlightWord", e.target.value)
                  }
                  placeholder="real"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="field-heroSubtitle"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Hero Subtitle
                </label>
                <textarea
                  id="field-heroSubtitle"
                  rows={3}
                  value={formData.heroSubtitle}
                  onChange={(e) =>
                    handleStringChange("heroSubtitle", e.target.value)
                  }
                  placeholder="A fast, modern website for your salon, cafe, clinic, gym or shop..."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal leading-relaxed resize-y"
                />
              </div>
            </div>
          </div>

          {/* (b) What's included */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              2. What&apos;s Included
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="field-includedTitle"
                className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
              >
                Section Title
              </label>
              <input
                id="field-includedTitle"
                type="text"
                value={formData.includedTitle}
                onChange={(e) =>
                  handleStringChange("includedTitle", e.target.value)
                }
                placeholder="What's included"
                className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
              />
            </div>

            <EditableStringList
              idPrefix="included-item"
              label="Included Items"
              items={formData.includedItems}
              placeholder="e.g. Mobile-perfect design that looks great on phones"
              addLabel="Add Item"
              onChange={(nextItems) => {
                setFormData((prev) => ({ ...prev, includedItems: nextItems }));
                setError(null);
                setErrorDetails([]);
                setSuccess(null);
              }}
            />
          </div>

          {/* (c) How it works */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              3. How It Works
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="field-processTitle"
                className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
              >
                Section Title
              </label>
              <input
                id="field-processTitle"
                type="text"
                value={formData.processTitle}
                onChange={(e) =>
                  handleStringChange("processTitle", e.target.value)
                }
                placeholder="How it works"
                className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream">
                  Process Steps (Numbered Automatically)
                </span>
                <button
                  type="button"
                  onClick={handleAddStep}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-black/15 dark:border-white/15 bg-[#FAF8F5] dark:bg-[#0B0F24] hover:border-royal dark:hover:border-lime text-xs font-mono font-semibold text-ink dark:text-cream transition-colors cursor-pointer select-none"
                >
                  <span aria-hidden="true">+</span>
                  <span>Add Step</span>
                </button>
              </div>

              {formData.processSteps.length === 0 ? (
                <p className="text-xs font-mono text-muted dark:text-[#A8A8B8] p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-dashed border-black/15 dark:border-white/15">
                  No steps yet. Click &ldquo;Add Step&rdquo; to create one.
                </p>
              ) : (
                <div className="space-y-4">
                  {formData.processSteps.map((stepItem, idx) => (
                    <div
                      key={`process-step-${idx}`}
                      className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/10 dark:border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-royal dark:text-[#7888FF]">
                          Step {idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveStep(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move step ${idx + 1} up`}
                            className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#121730] text-ink dark:text-cream hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-mono text-sm cursor-pointer"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveStep(idx, 1)}
                            disabled={idx === formData.processSteps.length - 1}
                            aria-label={`Move step ${idx + 1} down`}
                            className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#121730] text-ink dark:text-cream hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center font-mono text-sm cursor-pointer"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveStep(idx)}
                            aria-label={`Remove step ${idx + 1}`}
                            className="min-w-[44px] min-h-[44px] rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 flex items-center justify-center font-bold text-sm cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor={`step-title-${idx}`}
                            className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                          >
                            Step Title
                          </label>
                          <input
                            id={`step-title-${idx}`}
                            type="text"
                            maxLength={200}
                            value={stepItem.title}
                            onChange={(e) =>
                              handleStepChange(idx, "title", e.target.value)
                            }
                            placeholder="e.g. DM me on Instagram"
                            className="w-full px-3.5 py-2.5 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor={`step-desc-${idx}`}
                            className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                          >
                            Step Description
                          </label>
                          <input
                            id={`step-desc-${idx}`}
                            type="text"
                            maxLength={200}
                            value={stepItem.description}
                            onChange={(e) =>
                              handleStepChange(
                                idx,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="e.g. Tell me about your business."
                            className="w-full px-3.5 py-2.5 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* (d) Pricing */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              4. Pricing
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingTitle"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Pricing Title
                </label>
                <input
                  id="field-pricingTitle"
                  type="text"
                  value={formData.pricingTitle}
                  onChange={(e) =>
                    handleStringChange("pricingTitle", e.target.value)
                  }
                  placeholder="Pricing"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingTotal"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Total Price Label
                </label>
                <input
                  id="field-pricingTotal"
                  type="text"
                  value={formData.pricingTotal}
                  onChange={(e) =>
                    handleStringChange("pricingTotal", e.target.value)
                  }
                  placeholder="$99 total"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingAdvance"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Advance Payment Copy
                </label>
                <input
                  id="field-pricingAdvance"
                  type="text"
                  value={formData.pricingAdvance}
                  onChange={(e) =>
                    handleStringChange("pricingAdvance", e.target.value)
                  }
                  placeholder="$50 advance via PayPal to start"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingOnDelivery"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  On Delivery Payment Copy
                </label>
                <input
                  id="field-pricingOnDelivery"
                  type="text"
                  value={formData.pricingOnDelivery}
                  onChange={(e) =>
                    handleStringChange("pricingOnDelivery", e.target.value)
                  }
                  placeholder="$49 when your website is live"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
            </div>

            <EditableStringList
              idPrefix="pricing-include"
              label="Pricing Includes"
              items={formData.pricingIncludes}
              placeholder="e.g. 1-page custom website"
              addLabel="Add Pricing Item"
              onChange={(nextItems) => {
                setFormData((prev) => ({
                  ...prev,
                  pricingIncludes: nextItems,
                }));
                setError(null);
                setErrorDetails([]);
                setSuccess(null);
              }}
            />

            <div className="grid grid-cols-1 gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingDomainNote"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Domain Note
                </label>
                <input
                  id="field-pricingDomainNote"
                  type="text"
                  value={formData.pricingDomainNote}
                  onChange={(e) =>
                    handleStringChange("pricingDomainNote", e.target.value)
                  }
                  placeholder="Domain not included — bring your own domain, or ask me to help you get one."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-pricingLaunchNote"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Launch Price Note
                </label>
                <input
                  id="field-pricingLaunchNote"
                  type="text"
                  value={formData.pricingLaunchNote}
                  onChange={(e) =>
                    handleStringChange("pricingLaunchNote", e.target.value)
                  }
                  placeholder="$99 is the launch price for early clients."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
            </div>
          </div>

          {/* (e) FAQ */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              5. FAQ
            </h2>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="field-faqTitle"
                className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
              >
                FAQ Section Title
              </label>
              <input
                id="field-faqTitle"
                type="text"
                value={formData.faqTitle}
                onChange={(e) => handleStringChange("faqTitle", e.target.value)}
                placeholder="Questions, answered"
                className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream">
                  Questions &amp; Answers
                </span>
                <button
                  type="button"
                  onClick={handleAddFaq}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-black/15 dark:border-white/15 bg-[#FAF8F5] dark:bg-[#0B0F24] hover:border-royal dark:hover:border-lime text-xs font-mono font-semibold text-ink dark:text-cream transition-colors cursor-pointer select-none"
                >
                  <span aria-hidden="true">+</span>
                  <span>Add FAQ</span>
                </button>
              </div>

              {formData.faqs.length === 0 ? (
                <p className="text-xs font-mono text-muted dark:text-[#A8A8B8] p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-dashed border-black/15 dark:border-white/15">
                  No FAQs yet. Click &ldquo;Add FAQ&rdquo; to add one.
                </p>
              ) : (
                <div className="space-y-4">
                  {formData.faqs.map((faq, idx) => (
                    <div
                      key={`faq-item-${idx}`}
                      className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/10 dark:border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-royal dark:text-[#7888FF]">
                          FAQ #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFaq(idx)}
                          aria-label={`Remove FAQ ${idx + 1}`}
                          className="min-w-[44px] min-h-[44px] rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 flex items-center justify-center font-bold text-sm cursor-pointer"
                        >
                          ×
                        </button>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`faq-question-${idx}`}
                          className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                        >
                          Question
                        </label>
                        <input
                          id={`faq-question-${idx}`}
                          type="text"
                          maxLength={200}
                          value={faq.question}
                          onChange={(e) =>
                            handleFaqChange(idx, "question", e.target.value)
                          }
                          placeholder="e.g. How do I pay?"
                          className="w-full px-3.5 py-2.5 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`faq-answer-${idx}`}
                          className="font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#A8A8B8]"
                        >
                          Answer
                        </label>
                        <textarea
                          id={`faq-answer-${idx}`}
                          rows={2}
                          maxLength={200}
                          value={faq.answer}
                          onChange={(e) =>
                            handleFaqChange(idx, "answer", e.target.value)
                          }
                          placeholder="e.g. $50 advance via PayPal to start, $49 when your website is live."
                          className="w-full px-3.5 py-2.5 text-base rounded-xl bg-white dark:bg-[#121730] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal leading-relaxed resize-y"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* (f) About + CTA */}
          <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#121730] border border-black/10 dark:border-white/10 space-y-6">
            <h2 className="text-lg font-bold text-ink dark:text-cream border-b border-black/5 dark:border-white/5 pb-3">
              6. About &amp; CTA
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor="field-aboutLine"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  About Line
                </label>
                <input
                  id="field-aboutLine"
                  type="text"
                  value={formData.aboutLine}
                  onChange={(e) =>
                    handleStringChange("aboutLine", e.target.value)
                  }
                  placeholder="Hi, I'm Kohinoor — a web developer from India."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-ctaTitle"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  CTA Title
                </label>
                <input
                  id="field-ctaTitle"
                  type="text"
                  value={formData.ctaTitle}
                  onChange={(e) =>
                    handleStringChange("ctaTitle", e.target.value)
                  }
                  placeholder="Ready for your website?"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-ctaSubtitle"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  CTA Subtitle
                </label>
                <input
                  id="field-ctaSubtitle"
                  type="text"
                  value={formData.ctaSubtitle}
                  onChange={(e) =>
                    handleStringChange("ctaSubtitle", e.target.value)
                  }
                  placeholder="DM @digital_kohinoor on Instagram to start."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-instagramUrl"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Instagram URL <span className="text-coral">*</span>
                </label>
                <input
                  id="field-instagramUrl"
                  type="url"
                  required
                  value={formData.instagramUrl}
                  onChange={(e) =>
                    handleStringChange("instagramUrl", e.target.value)
                  }
                  placeholder="https://www.instagram.com/digital_kohinoor/"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="field-contactUrl"
                  className="font-mono text-xs uppercase tracking-wider font-semibold text-ink dark:text-cream"
                >
                  Contact URL <span className="text-coral">*</span>
                </label>
                <input
                  id="field-contactUrl"
                  type="text"
                  required
                  value={formData.contactUrl}
                  onChange={(e) =>
                    handleStringChange("contactUrl", e.target.value)
                  }
                  placeholder="/contact"
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#FAF8F5] dark:bg-[#0B0F24] border border-black/15 dark:border-white/15 text-ink dark:text-cream focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] px-8 py-3.5 rounded-full bg-royal text-white font-bold text-sm sm:text-base hover:bg-royal/90 dark:bg-lime dark:text-ink dark:hover:bg-lime/90 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
            >
              {saving ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-current"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Saving…</span>
                </>
              ) : (
                <span>Save Services Settings →</span>
              )}
            </button>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
