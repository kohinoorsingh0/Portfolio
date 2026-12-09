import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import rateLimit from "express-rate-limit";
import { connectDB } from "../config/db";
import ServiceSettings, {
  serviceSettingsZodSchema,
  DEFAULT_INCLUDED_ITEMS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_PRICING_INCLUDES,
  DEFAULT_FAQS,
  DEFAULT_PRICING_TIERS,
  DEFAULT_INTL_EXTRAS,
  DEFAULT_PAYMENT_INDIA,
  DEFAULT_PAYMENT_INTERNATIONAL,
  DEFAULT_PRICING_NOTE,
} from "../models/ServiceSettings";
import ServiceDemo, { serviceDemoZodSchema } from "../models/ServiceDemo";
import { requireAdmin } from "../middleware/auth";

const router = Router();

// 1. Rate limiter for admin services endpoints (300 requests / 15 minutes)
const adminServicesLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({ error: "Too many admin requests. Please slow down." });
  },
});

router.use(adminServicesLimiter);

// 2. Enforce admin authentication on all routes
router.use(requireAdmin);

const ensureDbConnected = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 1) {
    await connectDB();
  }
};

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Verified Real Content defaults (returned if ServiceSettings document does not exist yet)
const DEFAULT_SERVICE_SETTINGS = {
  heroEyebrow: "SERVICES",
  heroTitle: "Your business deserves a real website.",
  heroHighlightWord: "real",
  heroSubtitle:
    "A fast, modern website for your salon, cafe, clinic, gym or shop — customised with your business name, services and photos, live in 1–2 days.",
  priceBadge: "$99 total",
  includedTitle: "What's included",
  includedItems: DEFAULT_INCLUDED_ITEMS,
  processTitle: "How it works",
  processSteps: DEFAULT_PROCESS_STEPS,
  pricingTitle: "Pricing",
  pricingTiers: DEFAULT_PRICING_TIERS,
  intlExtras: DEFAULT_INTL_EXTRAS,
  paymentIndia: DEFAULT_PAYMENT_INDIA,
  paymentInternational: DEFAULT_PAYMENT_INTERNATIONAL,
  pricingNote: DEFAULT_PRICING_NOTE,
  pricingTotal: "$99 total",
  pricingAdvance: "$50 advance via PayPal to start",
  pricingOnDelivery: "$49 when your website is live",
  pricingIncludes: DEFAULT_PRICING_INCLUDES,
  pricingDomainNote:
    "Domain not included — bring your own domain, or ask me to help you get one.",
  pricingLaunchNote: "$99 is the launch price for early clients.",
  faqTitle: "Questions, answered",
  faqs: DEFAULT_FAQS,
  aboutLine: "Hi, I'm Kohinoor — a web developer from India.",
  ctaTitle: "Ready for your website?",
  ctaSubtitle: "DM @digital_kohinoor on Instagram to start.",
  instagramUrl: "https://www.instagram.com/digital_kohinoor/",
  contactUrl: "/contact",
};

/**
 * GET /api/admin/services
 * Retrieves the single ServiceSettings document (returns Real Content defaults if none exists)
 */
router.get("/services", async (_req: Request, res: Response) => {
  try {
    await ensureDbConnected();
    const settings = await ServiceSettings.findOne().select("-__v -_id").lean();
    if (settings) {
      return res.status(200).json(settings);
    }
    return res.status(200).json(DEFAULT_SERVICE_SETTINGS);
  } catch (error: unknown) {
    console.error("GET /api/admin/services error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to fetch services settings" });
  }
});

/**
 * PUT /api/admin/services
 * Updates (or upserts) the single ServiceSettings document
 */
router.put("/services", async (req: Request, res: Response) => {
  try {
    const parseResult = serviceSettingsZodSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    await ensureDbConnected();

    const updated = await ServiceSettings.findOneAndUpdate(
      {},
      { $set: parseResult.data },
      { new: true, upsert: true, runValidators: true }
    )
      .select("-__v -_id")
      .lean();

    return res.status(200).json({ ok: true, settings: updated });
  } catch (error: unknown) {
    console.error("PUT /api/admin/services error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to update services settings" });
  }
});

/**
 * GET /api/admin/services/demos
 * Returns all demos (including hidden ones), sorted by order ascending, then createdAt ascending
 */
router.get("/services/demos", async (_req: Request, res: Response) => {
  try {
    await ensureDbConnected();

    const demos = await ServiceDemo.find()
      .select("-__v")
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return res.status(200).json(demos);
  } catch (error: unknown) {
    console.error("GET /api/admin/services/demos error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to fetch service demos" });
  }
});

/**
 * POST /api/admin/services/demos
 * Creates a new service demo
 */
router.post("/services/demos", async (req: Request, res: Response) => {
  try {
    const parseResult = serviceDemoZodSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    await ensureDbConnected();

    const data = parseResult.data;

    // Check for duplicate liveUrl (case-insensitive exact match)
    const existing = await ServiceDemo.findOne({
      liveUrl: { $regex: new RegExp(`^${escapeRegex(data.liveUrl)}$`, "i") },
    });

    if (existing) {
      return res.status(409).json({
        error: `Demo with liveUrl "${data.liveUrl}" already exists`,
      });
    }

    const newDemo = await ServiceDemo.create(data);

    return res.status(201).json({
      ok: true,
      demo: {
        _id: newDemo._id,
        title: newDemo.title,
        category: newDemo.category,
        description: newDemo.description,
        liveUrl: newDemo.liveUrl,
        order: newDemo.order,
        featured: newDemo.featured,
        visible: newDemo.visible,
        createdAt: newDemo.createdAt,
        updatedAt: newDemo.updatedAt,
      },
    });
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000) {
      return res.status(409).json({
        error: "A demo with this liveUrl already exists",
      });
    }
    console.error("POST /api/admin/services/demos error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to create service demo" });
  }
});

/**
 * GET /api/admin/services/demos/:id
 * Retrieves a single service demo by ID
 */
router.get("/services/demos/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid demo ID format" });
    }

    await ensureDbConnected();

    const demo = await ServiceDemo.findById(id).select("-__v").lean();

    if (!demo) {
      return res.status(404).json({ error: "Demo not found" });
    }

    return res.status(200).json({
      ok: true,
      demo,
    });
  } catch (error: unknown) {
    console.error("GET /api/admin/services/demos/:id error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to fetch service demo" });
  }
});

/**
 * PUT /api/admin/services/demos/:id
 * Updates an existing service demo by ID
 */
router.put("/services/demos/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid demo ID format" });
    }

    const parseResult = serviceDemoZodSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.errors.map((e) => e.message),
      });
    }

    await ensureDbConnected();

    const data = parseResult.data;

    // Check liveUrl uniqueness excluding self (case-insensitive exact match)
    const conflict = await ServiceDemo.findOne({
      _id: { $ne: id },
      liveUrl: { $regex: new RegExp(`^${escapeRegex(data.liveUrl)}$`, "i") },
    });

    if (conflict) {
      return res.status(409).json({
        error: `Another demo with liveUrl "${data.liveUrl}" already exists`,
      });
    }

    const updated = await ServiceDemo.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    )
      .select("-__v")
      .lean();

    if (!updated) {
      return res.status(404).json({ error: "Demo not found" });
    }

    return res.status(200).json({
      ok: true,
      demo: updated,
    });
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000) {
      return res.status(409).json({
        error: "Another demo with this liveUrl already exists",
      });
    }
    console.error("PUT /api/admin/services/demos/:id error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to update service demo" });
  }
});

/**
 * DELETE /api/admin/services/demos/:id
 * Deletes a service demo by ID
 */
router.delete("/services/demos/:id", async (req: Request, res: Response) => {
  try {
    const rawId = req.params.id;
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid demo ID format" });
    }

    await ensureDbConnected();

    const deleted = await ServiceDemo.findByIdAndDelete(id).lean();

    if (!deleted) {
      return res.status(404).json({ error: "Demo not found" });
    }

    return res.status(200).json({
      ok: true,
      message: `Demo "${deleted.title}" deleted successfully`,
    });
  } catch (error: unknown) {
    console.error("DELETE /api/admin/services/demos/:id error:", (error as Error).message);
    return res.status(500).json({ error: "Failed to delete service demo" });
  }
});

export default router;
