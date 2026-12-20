import type { Metadata } from "next";
import { constructMetadata, siteUrl } from "@/lib/seo";
import Hero from "@/components/home/Hero";
import ShortVersion from "@/components/home/ShortVersion";
import FeaturedWork from "@/components/home/FeaturedWork";
import Toolbox from "@/components/home/Toolbox";
import SkillsSection from "@/components/home/SkillsSection";
import PathPreview from "@/components/home/PathPreview";
import { getSiteSettings, getSkills, getProjects } from "@/lib/api";

export const metadata: Metadata = constructMetadata({
  title: "Kohinoor Singh — Full-Stack Web Developer",
  description:
    "I build premium websites for local businesses with WhatsApp ordering. Free demo first, starting ₹2,999.",
  canonicalUrl: siteUrl,
  image: "/og-preview.jpg",
});

export default async function Home() {
  const [site, skills, projects] = await Promise.all([
    getSiteSettings(),
    getSkills(),
    getProjects(),
  ]);

  return (
    <>
      <Hero settings={site} />
      <ShortVersion settings={site} />
      <FeaturedWork projects={projects} />
      <Toolbox skills={skills} />
      <SkillsSection skills={skills} />
      <PathPreview />
    </>
  );
}
