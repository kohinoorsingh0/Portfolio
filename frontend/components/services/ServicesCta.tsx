import Link from "next/link";

interface ServicesCtaProps {
  aboutLine: string;
  ctaTitle: string;
  ctaSubtitle: string;
  instagramUrl: string;
  contactUrl: string;
}

export default function ServicesCta({
  aboutLine,
  ctaTitle,
  ctaSubtitle,
  instagramUrl,
  contactUrl,
}: ServicesCtaProps) {
  return (
    <section className="relative overflow-hidden bg-lavender dark:bg-[#181C38] py-16 sm:py-24 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* About Line + Link to Projects */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-black/10 dark:border-white/10">
          <p className="text-base sm:text-xl font-semibold text-ink dark:text-cream">
            {aboutLine}
          </p>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 min-h-[44px] font-bold text-sm sm:text-base text-royal dark:text-[#7888FF] border-b-2 border-royal dark:border-[#7888FF] pb-0.5 hover:gap-3 transition-all self-start sm:self-auto shrink-0"
          >
            <span>See my projects</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Services CTA Card */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/15 dark:border-white/15 p-7 sm:p-12 text-center shadow-[10px_12px_0_#14121F] dark:shadow-[10px_12px_0_#070A18]">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-[-0.035em] text-ink dark:text-cream mb-4">
            {ctaTitle}
          </h2>
          <p className="text-muted dark:text-[#A8A8B8] text-base sm:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            {ctaSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] gap-2.5 px-8 py-4 rounded-full bg-coral hover:bg-coral-hover text-white font-bold text-sm sm:text-base hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 shadow-md"
            >
              <span>DM on Instagram</span>
              <span aria-hidden="true">↗</span>
            </a>

            <Link
              href={contactUrl || "/contact"}
              className="inline-flex items-center justify-center min-h-[44px] font-bold text-sm sm:text-base text-royal dark:text-[#7888FF] border-b-2 border-royal dark:border-[#7888FF] pb-0.5 hover:opacity-80 transition-opacity"
            >
              or send a message
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
