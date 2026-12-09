export const PACKAGES = [
  { slug: "single-page", name: "Single Page" },
  { slug: "multi-page", name: "Multi-Page" },
  { slug: "full-stack", name: "Full-Stack + Admin" },
] as const;

// Fallback sub-categories used ONLY when the sub-categories API is unreachable or empty.
// This is NOT the source of truth — sub-categories are managed in MongoDB from Admin.
export const SUB_CATEGORIES = [
  { slug: "salon", name: "Salon", description: "Salons & beauty studios" },
  { slug: "cafe", name: "Cafe", description: "Cafes, bakeries & restaurants" },
  { slug: "clinic", name: "Clinic", description: "Dental & medical clinics" },
  { slug: "gym", name: "Gym", description: "Gyms & fitness studios" },
  { slug: "coaching", name: "Coaching", description: "Coaching & IELTS institutes" },
  { slug: "furniture", name: "Furniture", description: "Furniture stores" },
] as const;
