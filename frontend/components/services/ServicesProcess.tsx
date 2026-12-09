import { ServiceProcessStepData } from "@/lib/api";

interface ServicesProcessProps {
  title: string;
  steps: ServiceProcessStepData[];
}

export default function ServicesProcess({
  title,
  steps,
}: ServicesProcessProps) {
  return (
    <section className="relative overflow-hidden bg-cream dark:bg-navy py-16 sm:py-24 lg:py-28 transition-colors duration-300 border-t border-black/5 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-10 sm:mb-14">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#C83C1A] dark:text-coral mb-3 block">
            02 / PROCESS
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-ink dark:text-cream">
            {title}
          </h2>
        </div>

        {/* Numbered Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {steps.map((stepItem, idx) => (
            <article
              key={`${stepItem.step}-${idx}`}
              className="rounded-[22px] bg-[#FFFBF2] dark:bg-[#151C3B] border border-black/10 dark:border-white/10 p-6 sm:p-7 flex flex-col justify-between shadow-[0_10px_30px_rgba(20,18,31,0.04)] dark:shadow-none hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(20,18,31,0.08)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.4)] transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-full bg-lime text-ink border border-ink/15 font-mono text-sm font-black flex items-center justify-center mb-6 select-none">
                {String(stepItem.step || idx + 1).padStart(2, "0")}
              </div>

              <div className="mt-auto">
                <h3 className="text-xl font-black tracking-tight text-ink dark:text-cream mb-2">
                  {stepItem.title}
                </h3>
                <p className="text-sm sm:text-base text-muted dark:text-[#A8A8B8] leading-relaxed">
                  {stepItem.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
