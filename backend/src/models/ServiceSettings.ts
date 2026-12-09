import mongoose, { Schema, Document, Model } from "mongoose";
import { z } from "zod";

const isValidHttpOrRelativeUrl = (val: string): boolean => {
  if (!val) return false;
  if (val.startsWith("/") && !val.startsWith("//")) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const DEFAULT_INCLUDED_ITEMS: string[] = [
  "Mobile-perfect design that looks great on phones",
  "Your services and prices",
  "WhatsApp and call buttons",
  "Google Map to your shop",
  "Booking / enquiry form",
  "Fast loading",
  "Your photos and branding",
];

export const DEFAULT_PROCESS_STEPS: Array<{
  step: number;
  title: string;
  description: string;
}> = [
  {
    step: 1,
    title: "DM me on Instagram",
    description: "Tell me about your business.",
  },
  {
    step: 2,
    title: "Pick a demo you like",
    description: "Choose any of the live demos below.",
  },
  {
    step: 3,
    title: "I customise it",
    description: "Your name, services, prices, photos and timings.",
  },
  {
    step: 4,
    title: "You go live in 1–2 days",
    description: "Your website, live on the internet.",
  },
];

export const DEFAULT_PRICING_INCLUDES: string[] = [
  "1-page custom website",
  "2 revisions included",
];

export const DEFAULT_FAQS: Array<{
  question: string;
  answer: string;
}> = [
  {
    question: "How do I pay?",
    answer:
      "$50 advance via PayPal to start, $49 when your website is live. PayPal protects your payment.",
  },
  {
    question: "How long does it take?",
    answer: "1–2 days after I have your details.",
  },
  {
    question: "What do you need from me?",
    answer:
      "Your business name, services and prices, a few photos, and your WhatsApp number.",
  },
  {
    question: "What if I don't like the design?",
    answer:
      "Two revisions are included — and if you want something completely different, I can build you a fully custom website.",
  },
  {
    question: "Do I own the website?",
    answer: "Yes — it is yours, with your business name and your content.",
  },
];

export const DEFAULT_PRICING_TIERS: Array<{
  name: string;
  slug: string;
  tagline: string;
  priceInr: number;
  priceUsd: number;
  features: string[];
  popular: boolean;
  order: number;
}> = [
  {
    name: "Single Page",
    slug: "single-page",
    tagline: "One page, everything on it — scroll, read, message.",
    priceInr: 2999,
    priceUsd: 99,
    features: [
      "1-page custom website",
      "Mobile-perfect design",
      "WhatsApp and call buttons",
      "Google Map to your shop",
      "Booking / enquiry form",
      "2 revisions included",
    ],
    popular: true,
    order: 1,
  },
  {
    name: "Multi-Page",
    slug: "multi-page",
    tagline: "Up to 5 pages — Home, About, Services, Gallery, Contact.",
    priceInr: 4999,
    priceUsd: 149,
    features: [
      "Everything in Single Page",
      "Up to 5 pages",
      "Photo gallery",
      "2 revisions included",
    ],
    popular: false,
    order: 2,
  },
  {
    name: "Dynamic",
    slug: "dynamic",
    tagline:
      "Content that updates — gallery, offers and timings without code changes.",
    priceInr: 7999,
    priceUsd: 199,
    features: [
      "Everything in Multi-Page",
      "Dynamic sections (gallery, offers)",
      "Blog / updates section",
      "2 revisions included",
    ],
    popular: false,
    order: 3,
  },
  {
    name: "Full-Stack + Admin",
    slug: "full-stack",
    tagline:
      "Your own admin panel — edit text, photos and prices yourself.",
    priceInr: 12999,
    priceUsd: 299,
    features: [
      "Everything in Dynamic",
      "Admin panel to edit your site",
      "Database + login for you",
      "2 revisions included",
    ],
    popular: false,
    order: 4,
  },
];

export const DEFAULT_INTL_EXTRAS: string[] = [
  "Basic SEO setup",
  "1 month support",
];

export const DEFAULT_PAYMENT_INDIA =
  "50% advance via UPI to start, 50% on delivery.";

export const DEFAULT_PAYMENT_INTERNATIONAL =
  "50% advance via PayPal to start, 50% on delivery. PayPal protects your payment.";

export const DEFAULT_PRICING_NOTE =
  "All prices include 2 revisions. Domain not included — bring your own domain, or ask me to help you get one.";

const processStepZodSchema = z.object({
  step: z.number().int("Step must be an integer").min(1, "Step must be at least 1"),
  title: z
    .string()
    .trim()
    .min(1, "Step title is required")
    .max(200, "Step title cannot exceed 200 characters"),
  description: z
    .string()
    .trim()
    .min(1, "Step description is required")
    .max(200, "Step description cannot exceed 200 characters"),
});

const faqZodSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Question is required")
    .max(200, "Question cannot exceed 200 characters"),
  answer: z
    .string()
    .trim()
    .min(1, "Answer is required")
    .max(200, "Answer cannot exceed 200 characters"),
});

const arrayItemStringSchema = z
  .string()
  .trim()
  .min(1, "Item cannot be empty")
  .max(200, "Item cannot exceed 200 characters");

const pricingTierZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tier name is required")
    .max(100, "Tier name cannot exceed 100 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Tier slug is required")
    .max(100, "Tier slug cannot exceed 100 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Tier slug must only contain lowercase letters, numbers, and hyphens"
    ),
  tagline: z
    .string()
    .trim()
    .max(200, "Tier tagline cannot exceed 200 characters")
    .default(""),
  priceInr: z
    .number()
    .int("INR price must be an integer")
    .min(0, "INR price must be 0 or more"),
  priceUsd: z
    .number()
    .int("USD price must be an integer")
    .min(0, "USD price must be 0 or more"),
  features: z.array(arrayItemStringSchema).default([]),
  popular: z.boolean().default(false),
  order: z.number().int("Order must be an integer").default(0),
});

const urlOrRelativePathSchema = (errorMsg: string) =>
  z
    .string()
    .trim()
    .refine(isValidHttpOrRelativeUrl, { message: errorMsg });

// Zod Schema for validation
export const serviceSettingsZodSchema = z.object({
  heroEyebrow: z.string().trim().default("SERVICES"),
  heroTitle: z
    .string()
    .trim()
    .min(1, "Hero title is required")
    .default("Your business deserves a real website."),
  heroHighlightWord: z.string().trim().default("real"),
  heroSubtitle: z
    .string()
    .trim()
    .default(
      "A fast, modern website for your salon, cafe, clinic, gym or shop — customised with your business name, services and photos, live in 1–2 days."
    ),
  priceBadge: z.string().trim().default("$99 total"),
  includedTitle: z.string().trim().default("What's included"),
  includedItems: z.array(arrayItemStringSchema).default(DEFAULT_INCLUDED_ITEMS),
  processTitle: z.string().trim().default("How it works"),
  processSteps: z.array(processStepZodSchema).default(DEFAULT_PROCESS_STEPS),
  pricingTitle: z.string().trim().default("Pricing"),
  pricingTiers: z
    .array(pricingTierZodSchema)
    .refine(
      (tiers) => {
        const slugs = tiers.map((t) => t.slug);
        return new Set(slugs).size === slugs.length;
      },
      { message: "Tier slugs must be unique" }
    )
    .default(DEFAULT_PRICING_TIERS),
  intlExtras: z.array(arrayItemStringSchema).default(DEFAULT_INTL_EXTRAS),
  paymentIndia: z.string().trim().default(DEFAULT_PAYMENT_INDIA),
  paymentInternational: z.string().trim().default(DEFAULT_PAYMENT_INTERNATIONAL),
  pricingNote: z.string().trim().default(DEFAULT_PRICING_NOTE),
  // Deprecated: single-price fields, replaced by pricingTiers — kept for backward compatibility, do not use in new code
  pricingTotal: z.string().trim().default("$99 total"),
  pricingAdvance: z
    .string()
    .trim()
    .default("$50 advance via PayPal to start"),
  pricingOnDelivery: z
    .string()
    .trim()
    .default("$49 when your website is live"),
  pricingIncludes: z
    .array(arrayItemStringSchema)
    .default(DEFAULT_PRICING_INCLUDES),
  pricingDomainNote: z
    .string()
    .trim()
    .default(
      "Domain not included — bring your own domain, or ask me to help you get one."
    ),
  pricingLaunchNote: z
    .string()
    .trim()
    .default("$99 is the launch price for early clients."),
  faqTitle: z.string().trim().default("Questions, answered"),
  faqs: z.array(faqZodSchema).default(DEFAULT_FAQS),
  aboutLine: z
    .string()
    .trim()
    .default("Hi, I'm Kohinoor — a web developer from India."),
  ctaTitle: z.string().trim().default("Ready for your website?"),
  ctaSubtitle: z
    .string()
    .trim()
    .default("DM @digital_kohinoor on Instagram to start."),
  instagramUrl: urlOrRelativePathSchema(
    "Instagram URL must be a valid http(s) URL or root-relative path"
  ).default("https://www.instagram.com/digital_kohinoor/"),
  contactUrl: urlOrRelativePathSchema(
    "Contact URL must be a valid http(s) URL or root-relative path"
  ).default("/contact"),
});

export type IServiceSettings = z.infer<typeof serviceSettingsZodSchema>;

export interface IServiceSettingsDocument extends IServiceSettings, Document {
  createdAt: Date;
  updatedAt: Date;
}

const processStepSchema = new Schema(
  {
    step: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const faqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const pricingTierSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    tagline: { type: String, default: "", trim: true },
    priceInr: { type: Number, required: true, min: 0 },
    priceUsd: { type: Number, required: true, min: 0 },
    features: { type: [String], default: [] },
    popular: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const serviceSettingsSchema = new Schema<IServiceSettingsDocument>(
  {
    heroEyebrow: { type: String, default: "SERVICES", trim: true },
    heroTitle: {
      type: String,
      required: true,
      default: "Your business deserves a real website.",
      trim: true,
    },
    heroHighlightWord: { type: String, default: "real", trim: true },
    heroSubtitle: {
      type: String,
      default:
        "A fast, modern website for your salon, cafe, clinic, gym or shop — customised with your business name, services and photos, live in 1–2 days.",
      trim: true,
    },
    priceBadge: { type: String, default: "$99 total", trim: true },
    includedTitle: { type: String, default: "What's included", trim: true },
    includedItems: {
      type: [String],
      default: () => [...DEFAULT_INCLUDED_ITEMS],
    },
    processTitle: { type: String, default: "How it works", trim: true },
    processSteps: {
      type: [processStepSchema],
      default: () => DEFAULT_PROCESS_STEPS.map((s) => ({ ...s })),
    },
    pricingTitle: { type: String, default: "Pricing", trim: true },
    pricingTiers: {
      type: [pricingTierSchema],
      default: () =>
        DEFAULT_PRICING_TIERS.map((t) => ({
          ...t,
          features: [...t.features],
        })),
    },
    intlExtras: {
      type: [String],
      default: () => [...DEFAULT_INTL_EXTRAS],
    },
    paymentIndia: {
      type: String,
      default: DEFAULT_PAYMENT_INDIA,
      trim: true,
    },
    paymentInternational: {
      type: String,
      default: DEFAULT_PAYMENT_INTERNATIONAL,
      trim: true,
    },
    pricingNote: {
      type: String,
      default: DEFAULT_PRICING_NOTE,
      trim: true,
    },
    // Deprecated: single-price fields, replaced by pricingTiers — kept for backward compatibility, do not use in new code
    pricingTotal: { type: String, default: "$99 total", trim: true },
    pricingAdvance: {
      type: String,
      default: "$50 advance via PayPal to start",
      trim: true,
    },
    pricingOnDelivery: {
      type: String,
      default: "$49 when your website is live",
      trim: true,
    },
    pricingIncludes: {
      type: [String],
      default: () => [...DEFAULT_PRICING_INCLUDES],
    },
    pricingDomainNote: {
      type: String,
      default:
        "Domain not included — bring your own domain, or ask me to help you get one.",
      trim: true,
    },
    pricingLaunchNote: {
      type: String,
      default: "$99 is the launch price for early clients.",
      trim: true,
    },
    faqTitle: { type: String, default: "Questions, answered", trim: true },
    faqs: {
      type: [faqSchema],
      default: () => DEFAULT_FAQS.map((f) => ({ ...f })),
    },
    aboutLine: {
      type: String,
      default: "Hi, I'm Kohinoor — a web developer from India.",
      trim: true,
    },
    ctaTitle: {
      type: String,
      default: "Ready for your website?",
      trim: true,
    },
    ctaSubtitle: {
      type: String,
      default: "DM @digital_kohinoor on Instagram to start.",
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: "https://www.instagram.com/digital_kohinoor/",
      trim: true,
    },
    contactUrl: {
      type: String,
      default: "/contact",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const ServiceSettings: Model<IServiceSettingsDocument> =
  mongoose.models.ServiceSettings ||
  mongoose.model<IServiceSettingsDocument>(
    "ServiceSettings",
    serviceSettingsSchema
  );

export default ServiceSettings;
