import type { Metadata } from "next";
import { constructMetadata, siteUrl, servicesFaqJsonLd } from "@/lib/seo";
import { getServicesSettings, getServiceDemos } from "@/lib/api";
import ServicesHero from "@/components/services/ServicesHero";
import ServicesIncluded from "@/components/services/ServicesIncluded";
import ServicesProcess from "@/components/services/ServicesProcess";
import DemosSection from "@/components/services/DemosSection";
import ServicesPricing from "@/components/services/ServicesPricing";
import ServicesFaq from "@/components/services/ServicesFaq";
import ServicesCta from "@/components/services/ServicesCta";

export const metadata: Metadata = constructMetadata({
  title: "Services",
  description:
    "A fast, professional website for your small business — customised with your name, services and photos, live in 1–2 days. $99 total: $50 advance via PayPal, $49 on delivery.",
  canonicalUrl: `${siteUrl}/services`,
  image: "/images/og-image.png",
});

export default async function ServicesPage() {
  const [settings, demos] = await Promise.all([
    getServicesSettings(),
    getServiceDemos(),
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
      <ServicesIncluded
        title={settings.includedTitle}
        items={settings.includedItems}
      />
      <ServicesProcess
        title={settings.processTitle}
        steps={settings.processSteps}
      />
      <DemosSection demos={demos} />
      <ServicesPricing
        title={settings.pricingTitle}
        total={settings.pricingTotal}
        advance={settings.pricingAdvance}
        onDelivery={settings.pricingOnDelivery}
        includes={settings.pricingIncludes}
        domainNote={settings.pricingDomainNote}
        launchNote={settings.pricingLaunchNote}
      />
      <ServicesFaq title={settings.faqTitle} faqs={settings.faqs} />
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
