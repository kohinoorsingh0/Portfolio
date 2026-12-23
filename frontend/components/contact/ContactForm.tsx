"use client";

import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { API_BASE_URL } from "@/lib/api";

interface FormState {
  name: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

// Matches backend Zod v3 z.string().email() regex exactly
const ZOD_EMAIL_REGEX =
  /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;

const SUBMIT_TIMEOUT_MS = 30000;
const WHATSAPP_URL = "https://wa.me/919350666578";

export default function ContactForm() {
  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [showWhatsappFallback, setShowWhatsappFallback] = useState(false);

  const submittingRef = useRef(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      newErrors.name = "Please enter your name.";
    } else if (trimmedName.length > 100) {
      newErrors.name = "Name cannot exceed 100 characters.";
    }

    if (!trimmedEmail) {
      newErrors.email = "Please enter your email address.";
    } else if (!ZOD_EMAIL_REGEX.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!trimmedMessage) {
      newErrors.message = "Please tell me about your idea.";
    } else if (trimmedMessage.length > 5000) {
      newErrors.message = "Message cannot exceed 5000 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submittingRef.current || status === "submitting") {
      return;
    }

    const isValid = validate();
    if (!isValid) {
      setStatus("idle");
      setServerMessage(null);
      setShowWhatsappFallback(false);
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");
    setServerMessage(null);
    setShowWhatsappFallback(false);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      controller.abort();
    }, SUBMIT_TIMEOUT_MS);

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
          _gotcha: honeypot,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success !== false) {
        setStatus("success");
        setServerMessage("Message sent. I will reply soon.");
        setShowWhatsappFallback(false);
        setFormData({ name: "", email: "", message: "" });
        setHoneypot("");
        setErrors({});
      } else if (res.status === 429) {
        setStatus("error");
        setServerMessage(
          data.error ||
            "Too many contact submissions. Please try again after 1 hour."
        );
        setShowWhatsappFallback(true);
      } else if (res.status === 400) {
        setStatus("error");
        setServerMessage(
          data.message ||
            data.error ||
            "Validation failed. Please check your details."
        );
        setShowWhatsappFallback(true);
      } else {
        setStatus("error");
        setServerMessage(null);
        setShowWhatsappFallback(true);
      }
    } catch {
      setStatus("error");
      setServerMessage(null);
      setShowWhatsappFallback(true);
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (status === "error" || status === "success") {
      setStatus("idle");
      setServerMessage(null);
      setShowWhatsappFallback(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[#FFF8F4] dark:bg-[#1E1B29] border border-[#14121F]/20 dark:border-white/10 rounded-[28px] p-6 sm:p-9 lg:p-10 shadow-[12px_14px_0_rgba(20,18,31,0.18)] dark:shadow-[12px_14px_0_rgba(0,0,0,0.35)] flex flex-col transition-colors duration-300"
    >
      {/* Form Heading */}
      <div className="border-b border-[#14121F]/15 dark:border-white/10 pb-5 mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-2 select-none">
        <span className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#14121F]/80 dark:text-cream/80">
          YOUR MESSAGE
        </span>
        <strong className="text-xs text-[#715044] dark:text-[#A8A8B8] font-medium">
          Usually replies within 24 hours
        </strong>
      </div>

      <div className="space-y-6">
        {/* Your Name */}
        <div>
          <label
            htmlFor="name"
            className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#491B11] dark:text-cream/90 mb-1.5"
          >
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Jane Doe"
            className={`w-full bg-transparent border-0 border-b-2 py-3 px-1 text-base text-ink dark:text-cream placeholder:text-ink/30 dark:placeholder:text-cream/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal dark:focus-visible:ring-lime rounded-sm transition-colors ${
              errors.name
                ? "border-red-600 focus:border-red-600"
                : "border-[#14121F]/40 dark:border-white/30 focus:border-[#111111] dark:focus:border-white"
            }`}
          />
          {errors.name && (
            <p className="font-mono text-xs text-red-700 dark:text-red-400 mt-1.5">
              {errors.name}
            </p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label
            htmlFor="email"
            className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#491B11] dark:text-cream/90 mb-1.5"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. jane@example.com"
            className={`w-full bg-transparent border-0 border-b-2 py-3 px-1 text-base text-ink dark:text-cream placeholder:text-ink/30 dark:placeholder:text-cream/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal dark:focus-visible:ring-lime rounded-sm transition-colors ${
              errors.email
                ? "border-red-600 focus:border-red-600"
                : "border-[#14121F]/40 dark:border-white/30 focus:border-[#111111] dark:focus:border-white"
            }`}
          />
          {errors.email && (
            <p className="font-mono text-xs text-red-700 dark:text-red-400 mt-1.5">
              {errors.email}
            </p>
          )}
        </div>

        {/* Tell me about your idea */}
        <div>
          <label
            htmlFor="message"
            className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#491B11] dark:text-cream/90 mb-1.5"
          >
            Tell me about your idea
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            placeholder="What are you building, what's the timeline, and how can I help?"
            className={`w-full bg-transparent border-0 border-b-2 py-3 px-1 text-base text-ink dark:text-cream placeholder:text-ink/30 dark:placeholder:text-cream/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal dark:focus-visible:ring-lime rounded-sm resize-none transition-colors ${
              errors.message
                ? "border-red-600 focus:border-red-600"
                : "border-[#14121F]/40 dark:border-white/30 focus:border-[#111111] dark:focus:border-white"
            }`}
          />
          {errors.message && (
            <p className="font-mono text-xs text-red-700 dark:text-red-400 mt-1.5">
              {errors.message}
            </p>
          )}
        </div>

        {/* Hidden Honeypot Field */}
        <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
          <label htmlFor="_gotcha">Leave this field blank</label>
          <input
            id="_gotcha"
            name="_gotcha"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
      </div>

      {/* Status Messages */}
      {status === "error" && (serverMessage || showWhatsappFallback) && (
        <div
          role="alert"
          className="mt-4 p-3.5 rounded-lg bg-red-100 dark:bg-red-950/60 border border-red-300 dark:border-red-800 space-y-1.5"
        >
          {serverMessage && (
            <p className="font-mono text-xs font-semibold text-red-700 dark:text-red-400">
              {serverMessage}
            </p>
          )}
          {showWhatsappFallback && (
            <p className="font-mono text-xs font-semibold text-red-700 dark:text-red-400">
              Something went wrong. WhatsApp me instead:{" "}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold hover:text-red-900 dark:hover:text-red-200 focus-visible:outline-2 focus-visible:outline-royal rounded-xs"
              >
                9350666578
              </a>
            </p>
          )}
        </div>
      )}

      {status === "success" && serverMessage && (
        <div
          role="status"
          className="mt-4 p-3.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800"
        >
          <p className="font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            ✓ {serverMessage}
          </p>
        </div>
      )}

      {/* Submit Button */}
      <div className="mt-8">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] gap-2.5 px-8 py-3.5 sm:py-4 rounded-full bg-[#111111] text-white hover:bg-black active:scale-[0.99] font-bold text-sm sm:text-base hover:-translate-y-0.5 transition-all duration-200 shadow-md cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-royal focus-visible:outline-offset-2"
        >
          <span>{status === "submitting" ? "Sending..." : "Send message"}</span>
          <span className="text-base" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </form>
  );
}
