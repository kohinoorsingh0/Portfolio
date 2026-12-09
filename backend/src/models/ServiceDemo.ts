import mongoose, { Schema, Document, Model } from "mongoose";
import { z } from "zod";

const isValidHttpUrl = (val: string): boolean => {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

// Zod Schema for validation
export const serviceDemoZodSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  category: z.string().trim().min(1, "Category is required"),
  description: z.string().trim().default(""),
  liveUrl: z
    .string()
    .trim()
    .min(1, "Live URL is required")
    .refine(isValidHttpUrl, {
      message: "Live URL must be a valid http:// or https:// URL",
    }),
  order: z.number().int("Order must be an integer").default(0),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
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
    category: {
      type: String,
      required: true,
      trim: true,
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
