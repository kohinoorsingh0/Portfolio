import type { Metadata } from "next";
import { constructMetadata, siteUrl, servicesFaqJsonLd } from "@/lib/seo";
import { getServicesSettings, getServiceDemos, getSubCategories } from "@/lib/api";
import ServicesHero from "@/components/services/ServicesHero";
import ServicesIncluded from "@/components/services/ServicesIncluded";
import ServicesProcess from "@/components/services/ServicesProcess";
import DemosGallery from "@/components/services/DemosGallery";
import PricingSection from "@/components/services/PricingSection";
import ServicesFaq from "@/components/services/ServicesFaq";
import ServicesCta from "@/components/services/ServicesCta";

export const metadata: Metadata = constructMetadata({
  title: "Services",
  description:
    "A fast, professional website for your small business — customised with your name, services and photos, live in 1–2 days. $99 total: $50 advance via PayPal, $49 on delivery.",
  canonicalUrl: `${siteUrl}/services`,
  image: "/og-preview.jpg",
});

export default async function ServicesPage() {
  const [settings, demos, subCategories] = await Promise.all([
    getServicesSettings(),
    getServiceDemos(),
    getSubCategories(),
  ]);

  return (
    <>
      {/* FAQ Schema for Services Page (Rich Results & AEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(servicesFaqJsonLd),
        }}
      />
      <ServicesHero settings={settings} />
      <DemosGallery demos={demos} subCategories={subCategories} />
      <ServicesIncluded
        title={settings.includedTitle}
        items={settings.includedItems}
      />
      <ServicesProcess
        title={settings.processTitle}
        steps={settings.processSteps}
      />
      <PricingSection settings={settings} />
      <ServicesFaq
        title={settings.faqTitle}
        faqs={settings.faqs}
        paymentIndia={settings.paymentIndia}
        paymentInternational={settings.paymentInternational}
      />
      <ServicesCta
        aboutLine={settings.aboutLine}
        ctaTitle={settings.ctaTitle}
        ctaSubtitle={settings.ctaSubtitle}
        instagramUrl={settings.instagramUrl}
        contactUrl={settings.contactUrl}
      />
    </>
  );
}
