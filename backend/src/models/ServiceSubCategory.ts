import mongoose, { Schema, Document, Model } from "mongoose";
import { z } from "zod";

// Sub-categories (business types) are data, not code — managed from Admin. The frontend falls back to the 6 defaults in demoCategories.ts when the API is unreachable.

const isValidHttpUrl = (val: string): boolean => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const serviceSubCategoryZodSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .max(100, "Slug cannot exceed 100 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must only contain lowercase letters, numbers, and hyphens"
    ),
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
  description: z
    .string()
    .trim()
    .max(200, "Description cannot exceed 200 characters")
    .default(""),
  imageUrl: z
    .string()
    .trim()
    .default("")
    .refine((val) => val === "" || isValidHttpUrl(val), {
      message: "Image URL must be a valid http:// or https:// URL",
    }),
  order: z.number().int("Order must be an integer").default(0),
});

export const serviceSubCategoryUpdateZodSchema =
  serviceSubCategoryZodSchema.omit({ slug: true });

export type IServiceSubCategory = z.infer<typeof serviceSubCategoryZodSchema>;

export interface IServiceSubCategoryDocument
  extends IServiceSubCategory,
    Document {
  createdAt: Date;
  updatedAt: Date;
}

const serviceSubCategorySchema = new Schema<IServiceSubCategoryDocument>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const ServiceSubCategory: Model<IServiceSubCategoryDocument> =
  mongoose.models.ServiceSubCategory ||
  mongoose.model<IServiceSubCategoryDocument>(
    "ServiceSubCategory",
    serviceSubCategorySchema
  );

export default ServiceSubCategory;
