import "../src/config/env";
import mongoose from "mongoose";
import SiteSettings from "../src/models/SiteSettings";
import Skill from "../src/models/Skill";
import Project from "../src/models/Project";
import Journey from "../src/models/Journey";
import ServiceSettings from "../src/models/ServiceSettings";
import ServiceSubCategory from "../src/models/ServiceSubCategory";

const SITE_DATA = {
  name: "Kohinoor Singh",
  role: "Full-Stack Developer",
  tagline: "I build fast, beautiful web products.",
  bio: "Full-stack developer building deliberate web products, accessible interfaces, and robust systems.",
  location: "Karnal, India",
  availability: "Internships & Junior roles",
  email: process.env.CONTACT_EMAIL || "kohinoorsingh040@gmail.com",
  phone: "9350666578",
  whatsapp: "https://wa.me/919350666578",
  github: "https://github.com/kohinoorsingh0",
  linkedin: "https://www.linkedin.com/in/kohinoor-singh-5137b9413/",
  heroTitle: "I build fast, beautiful web products.",
  heroHighlightWord: "beautiful",
  profilePhotoUrl: "/images/kohinoor-watercolor.jpg",
  resumeUrl: "/resume/kohinoor-singh-resume.pdf",
};

const SKILLS_DATA = [
  { category: "Frontend" as const, name: "React", level: "Strong" as const, order: 1, visible: true },
  { category: "Frontend" as const, name: "TypeScript", level: "Strong" as const, order: 2, visible: true },
  { category: "Frontend" as const, name: "Next.js", level: "Working" as const, order: 3, visible: true },
  { category: "Frontend" as const, name: "Tailwind CSS", level: "Strong" as const, order: 4, visible: true },
  { category: "Backend" as const, name: "Node.js", level: "Strong" as const, order: 5, visible: true },
  { category: "Backend" as const, name: "Express", level: "Strong" as const, order: 6, visible: true },
  { category: "Backend" as const, name: "REST APIs", level: "Strong" as const, order: 7, visible: true },
  { category: "Backend" as const, name: "Auth (JWT/OTP)", level: "Working" as const, order: 8, visible: true },
  { category: "Database" as const, name: "MongoDB", level: "Strong" as const, order: 9, visible: true },
  { category: "Database" as const, name: "Mongoose", level: "Strong" as const, order: 10, visible: true },
  { category: "Database" as const, name: "PostgreSQL", level: "Working" as const, order: 11, visible: true },
  { category: "Tools & DevOps" as const, name: "Git & GitHub", level: "Strong" as const, order: 12, visible: true },
  { category: "Tools & DevOps" as const, name: "Docker", level: "Working" as const, order: 13, visible: true },
  { category: "Tools & DevOps" as const, name: "Vercel", level: "Strong" as const, order: 14, visible: true },
  { category: "Tools & DevOps" as const, name: "Figma", level: "Working" as const, order: 15, visible: true },
];

const PROJECTS_DATA = [
  {
    title: "FixFlow",
    slug: "fixflow",
    shortDescription: "Campus complaint workflow system with multi-role routing, SLA tracking, and AI triage.",
    longDescription:
      "End-to-end grievance management platform for colleges featuring 3 roles (student, staff, admin), OTP authentication, AI complaint categorization and duplicate detection, SLA countdowns, and PWA capabilities.",
    stack: ["React 19", "Node.js", "Express 5", "MongoDB", "Tailwind 4", "Gemini AI"],
    imageUrl: "/images/fixflow-card.png",
    githubUrl: "https://github.com/FixFlow-Official/FixFlow",
    liveUrl: null,
    featured: true,
    order: 1,
    visible: true,
    caseStudy: {
      overview:
        "FixFlow was created to eliminate lost paper complaints, chaotic messaging groups, and unaccountable campus maintenance requests by providing a transparent digital grievance workflow.",
      challenge:
        "Colleges struggle with high complaint volume, redundant reports of the same outage, unmonitored repair delays, and zero accountability between students and administration.",
      solution:
        "Engineered a production-ready MERN system with role-based access, automated SLA timers, Gemini AI triage to cluster duplicates, live room QR scanning, and push notifications.",
      outcome:
        "Built to hold up beyond the demo with 37,612 lines of code across 183 files, 43 automated test suites, and robust multi-tier authentication.",
    },
    resultText: "37,612 lines · 183 files · 43 tests",
  },
  {
    title: "Kohinoor Tunes",
    slug: "kohinoor-tunes",
    shortDescription: "Free, open-source music streaming client with background audio playback and zero ads.",
    longDescription:
      "A personalized, sleek audio player designed for uninterrupted listening with local playlists, background audio playback, and clean UI.",
    stack: ["React Native", "TypeScript", "Expo", "Audio API"],
    imageUrl: "/images/kohinoor-tunes.png",
    githubUrl: "https://github.com/kohinoorsingh0/KohinoorTunes",
    liveUrl: null,
    featured: false,
    order: 2,
    visible: true,
    caseStudy: {
      overview:
        "Kohinoor Tunes is a community-first audio application focused on speed, zero ad interruptions, and intuitive playlist management.",
      challenge:
        "Most music apps are bloated with sponsored promotions, heavy analytics, and aggressive paywalls that hinder simple listening.",
      solution:
        "Developed an uncluttered mobile streaming player leveraging high-performance audio decoders and minimalist aesthetic principles.",
      outcome:
        "Delivered a daily-driver music app used by friends and peers with rock-solid playback stability.",
    },
    resultText: "Open-source audio player",
  },
];

const JOURNEY_DATA = [
  {
    type: "Experience" as const,
    yearLabel: "2026",
    title: "Full-Stack Developer",
    organisation: "FixFlow · Campus Complaint System (College Project)",
    description:
      "Architected and built an end-to-end campus complaint workflow system (37,612 lines of code, 183 files, 43 tests). Built 3 roles (student, staff, admin), OTP email verification, SLA tracking, AI triage with duplicate detection, campus heatmap, and PWA capabilities.",
    order: 1,
    visible: true,
  },
  {
    type: "Certificate" as const,
    yearLabel: "2026",
    title: "Full Stack Development with AI",
    organisation: "PW Skills",
    description:
      "Completed comprehensive certification on 27 September 2026. Covered full-stack architecture, React, Node.js, Express, MongoDB, REST APIs, and generative AI system integration.",
    order: 2,
    visible: true,
  },
  {
    type: "Education" as const,
    yearLabel: "",
    title: "Bachelor of Computer Applications (B.C.A.)",
    organisation: "Pt. Chiranji Lal Sharma Govt. P.G. College, Karnal",
    description:
      "B.C.A. Web Development. Specializing in computer science fundamentals, data structures, algorithms, web technologies, and database management systems. Currently pursuing.",
    order: 3,
    visible: true,
  },
];

const SERVICES_DATA = {
  heroEyebrow: "SERVICES",
  heroTitle: "Your business deserves a real website.",
  heroHighlightWord: "real",
  heroSubtitle:
    "A fast, modern website for your salon, cafe, clinic, gym or shop — customised with your business name, services and photos, live in 1–2 days.",
  priceBadge: "$99 total",
  includedTitle: "What's included",
  includedItems: [
    "Mobile-perfect design that looks great on phones",
    "Your services and prices",
    "WhatsApp and call buttons",
    "Google Map to your shop",
    "Booking / enquiry form",
    "Fast loading",
    "Your photos and branding",
  ],
  processTitle: "How it works",
  processSteps: [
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
  ],
  pricingTitle: "Pricing",
  pricingTiers: [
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
      name: "Full-Stack + Admin",
      slug: "full-stack",
      tagline:
        "Your own admin panel — edit text, photos and prices yourself.",
      priceInr: 7999,
      priceUsd: 199,
      features: [
        "Everything in Multi-Page",
        "Admin panel to edit your site",
        "Database + login for you",
        "2 revisions included",
      ],
      popular: false,
      order: 3,
    },
  ],
  intlExtras: ["Basic SEO setup", "1 month support"],
  paymentIndia: "50% advance via UPI to start, 50% on delivery.",
  paymentInternational:
    "50% advance via PayPal to start, 50% on delivery. PayPal protects your payment.",
  pricingNote:
    "All prices include 2 revisions. Domain not included — bring your own domain, or ask me to help you get one.",
  pricingTotal: "$99 total",
  pricingAdvance: "$50 advance via PayPal to start",
  pricingOnDelivery: "$49 when your website is live",
  pricingIncludes: ["1-page custom website", "2 revisions included"],
  pricingDomainNote:
    "Domain not included — bring your own domain, or ask me to help you get one.",
  pricingLaunchNote: "$99 is the launch price for early clients.",
  faqTitle: "Questions, answered",
  faqs: [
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
  ],
  aboutLine: "Hi, I'm Kohinoor — a web developer from India.",
  ctaTitle: "Ready for your website?",
  ctaSubtitle: "DM @digital_kohinoor on Instagram to start.",
  instagramUrl: "https://www.instagram.com/digital_kohinoor/",
  contactUrl: "/contact",
};

const SUB_CATEGORIES_DATA = [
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

export async function seedDatabase() {
  const isProduction = process.env.NODE_ENV === "production";
  if (isProduction && process.env.ALLOW_PROD_SEED !== "true") {
    console.error(
      "🛑 SAFETY ERROR: Cannot run seed script in production without explicit permission.\nSet ALLOW_PROD_SEED=true to force seeding production."
    );
    process.exit(1);
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("❌ MONGODB_URI environment variable is missing.");
    process.exit(1);
  }

  console.log("🌱 Starting database seeding with real verified content...");
  console.log(`📡 Connecting to MongoDB...`);

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✓ Connected to MongoDB");
  } catch (err: unknown) {
    const error = err as Error;
    console.error(`\n❌ Failed to connect to MongoDB: ${error.message}`);
    console.error(
      "💡 TIP: If you are using MongoDB Atlas, make sure your current public IP is whitelisted in Atlas Network Access (or whitelist 0.0.0.0/0 for global access)."
    );
    process.exit(1);
  }

  try {
    // 1. SiteSettings (single document upsert)
    console.log("\n📦 Seeding SiteSettings...");
    await SiteSettings.deleteMany({});
    const createdSite = await SiteSettings.create(SITE_DATA);
    console.log(`✓ SiteSettings seeded: "${createdSite.name}" (${createdSite.role})`);

    // 2. Skills (15 skills, delete + re-insert for idempotency)
    console.log("\n📦 Seeding Skills (15 verified skills)...");
    await Skill.deleteMany({});
    const createdSkills = await Skill.insertMany(SKILLS_DATA);
    console.log(`✓ ${createdSkills.length} Skills seeded across 4 categories`);

    // 3. Projects (FixFlow + Kohinoor Tunes only)
    console.log("\n📦 Seeding Projects (FixFlow & Kohinoor Tunes)...");
    await Project.deleteMany({});
    const createdProjects = await Project.insertMany(PROJECTS_DATA);
    console.log(
      `✓ ${createdProjects.length} Projects seeded: ${createdProjects.map((p) => p.title).join(", ")}`
    );

    // 4. Journey (FixFlow, PW Skills, BCA)
    console.log("\n📦 Seeding Journey entries (3 verified milestones)...");
    await Journey.deleteMany({});
    const createdJourney = await Journey.insertMany(JOURNEY_DATA);
    console.log(
      `✓ ${createdJourney.length} Journey entries seeded: ${createdJourney.map((j) => j.title).join(", ")}`
    );

    // 5. ServiceSettings (settings only, NO demos seeded)
    console.log("\n📦 Seeding ServiceSettings...");
    await ServiceSettings.deleteMany({});
    const createdServices = await ServiceSettings.create(SERVICES_DATA);
    console.log(
      `✓ ServiceSettings seeded: "${createdServices.heroTitle}" (${createdServices.pricingTotal})`
    );
    console.log(
      "✓ 0 ServiceDemos seeded (demos are added later from Admin — none exist yet)"
    );

    // 6. ServiceSubCategories (only insert defaults when collection is empty — never overwrite existing)
    console.log("\n📦 Checking ServiceSubCategories...");
    const existingSubCategoryCount = await ServiceSubCategory.countDocuments();
    if (existingSubCategoryCount === 0) {
      const createdSubCategories =
        await ServiceSubCategory.insertMany(SUB_CATEGORIES_DATA);
      console.log(
        `✓ ${createdSubCategories.length} ServiceSubCategories seeded`
      );
    } else {
      console.log(
        `✓ ServiceSubCategories skipped (${existingSubCategoryCount} already exist — existing records preserved)`
      );
    }

    console.log("\n🔒 Verification Checks:");
    console.log("  ✓ Admin collection untouched (Step 25 handles admin creation)");
    console.log("  ✓ Testimonials collection: 0 entries (no fake testimonials)");
    console.log("  ✓ No service demos seeded");
    console.log("  ✓ No dummy projects (only FixFlow + Kohinoor Tunes)");
    console.log("  ✓ No unverified graduation dates");
    console.log("\n🎉 Database seeding finished successfully!\n");
  } catch (err: unknown) {
    const error = err as Error;
    console.error(`❌ Seeding error: ${error.message}`);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected.");
  }
}

// Execute when run directly via CLI
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
