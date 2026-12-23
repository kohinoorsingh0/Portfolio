import mongoose, { Schema, Document, Model } from "mongoose";
import { z } from "zod";

export const DEMO_PACKAGES = [
  "single-page",
  "multi-page",
  "full-stack",
] as const;

// Fallback list for the frontend when the sub-categories API is unreachable.
export const DEMO_CATEGORIES = [
  "salon",
  "cafe",
  "clinic",
  "gym",
  "coaching",
  "furniture",
] as const;

const isValidHttpUrl = (val: string): boolean => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .default("")
  .refine((val) => val === "" || isValidHttpUrl(val), {
    message: "Image URL must be a valid http:// or https:// URL",
  });

// package = pricing tier (the category). category = business type (the sub-category). Both are fixed enums so the URL slugs always match a real page.
export const serviceDemoZodSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  package: z.enum(DEMO_PACKAGES, {
    errorMap: () => ({
      message:
        "Package must be single-page, multi-page, or full-stack",
    }),
  }),
  category: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Category is required")
    .regex(
      /^[a-z0-9-]+$/,
      "Category must only contain lowercase letters, numbers, and hyphens"
    ),
  description: z.string().trim().default(""),
  liveUrl: z
    .string()
    .trim()
    .min(1, "Live URL is required")
    .refine(isValidHttpUrl, {
      message: "Live URL must be a valid http:// or https:// URL",
    }),
  imageUrl: optionalHttpUrlSchema,
  desktopImage: optionalHttpUrlSchema,
  tabletImage: optionalHttpUrlSchema,
  mobileImage: optionalHttpUrlSchema,
  // showInGallery = appears in the "Our work" gallery on /services. featured = sorts first + badge. visible = hidden everywhere. Three separate switches.
  order: z.number().int("Order must be an integer").default(0),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
  showInGallery: z.boolean().default(true),
});

export type IServiceDemo = z.infer<typeof serviceDemoZodSchema>;

export interface IServiceDemoDocument extends IServiceDemo, Document {
  createdAt: Date;
  updatedAt: Date;
}

const serviceDemoSchema = new Schema<IServiceDemoDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    // package = pricing tier (the category). category = business type (the sub-category). Both are fixed enums so the URL slugs always match a real page.
    package: {
      type: String,
      required: true,
      enum: DEMO_PACKAGES,
      default: "single-page",
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    liveUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    desktopImage: {
      type: String,
      default: "",
      trim: true,
    },
    tabletImage: {
      type: String,
      default: "",
      trim: true,
    },
    mobileImage: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    visible: {
      type: Boolean,
      default: true,
    },
    showInGallery: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique index on liveUrl
serviceDemoSchema.index({ liveUrl: 1 }, { unique: true });

export const ServiceDemo: Model<IServiceDemoDocument> =
  mongoose.models.ServiceDemo ||
  mongoose.model<IServiceDemoDocument>("ServiceDemo", serviceDemoSchema);

export default ServiceDemo;
