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

export const DEFAULT_SUB_CATEGORIES: IServiceSubCategory[] = [
  {
    slug: "salon",
    name: "Salon",
    description: "Salons & beauty studios",
    imageUrl: "",
    order: 1,
  },
  {
    slug: "cafe",
    name: "Cafe",
    description: "Cafes, bakeries & restaurants",
    imageUrl: "",
    order: 2,
  },
  {
    slug: "clinic",
    name: "Clinic",
    description: "Dental & medical clinics",
    imageUrl: "",
    order: 3,
  },
  {
    slug: "gym",
    name: "Gym",
    description: "Gyms & fitness studios",
    imageUrl: "",
    order: 4,
  },
  {
    slug: "coaching",
    name: "Coaching",
    description: "Coaching & IELTS institutes",
    imageUrl: "",
    order: 5,
  },
  {
    slug: "furniture",
    name: "Furniture",
    description: "Furniture stores",
    imageUrl: "",
    order: 6,
  },
];

export const ServiceSubCategory: Model<IServiceSubCategoryDocument> =
  mongoose.models.ServiceSubCategory ||
  mongoose.model<IServiceSubCategoryDocument>(
    "ServiceSubCategory",
    serviceSubCategorySchema
  );

/**
 * Inserts DEFAULT_SUB_CATEGORIES via idempotent upserts ($setOnInsert) only when the collection is empty.
 * Never deletes or overwrites existing rows.
 */
export async function ensureDefaultSubCategories(): Promise<void> {
  const existingCount = await ServiceSubCategory.countDocuments();
  if (existingCount > 0) {
    return;
  }

  await ServiceSubCategory.bulkWrite(
    DEFAULT_SUB_CATEGORIES.map((item) => ({
      updateOne: {
        filter: { slug: item.slug },
        update: { $setOnInsert: item },
        upsert: true,
      },
    })),
    { ordered: false }
  );
}

export default ServiceSubCategory;
