import mongoose, { Schema, Document, Model } from "mongoose";
import { z } from "zod";

// Sub-categories (business types) are data, not code — managed from Admin. The frontend falls back to the 6 defaults in demoCategories.ts when the API is unreachable.

// Stored document interface keeps all fields; request Zod schemas accept ONLY { name } because slug is auto-generated and order is auto-assigned on the server.
export const serviceSubCategoryZodSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name cannot exceed 100 characters"),
});

export const serviceSubCategoryUpdateZodSchema = serviceSubCategoryZodSchema;

export interface IServiceSubCategory {
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  order: number;
}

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
