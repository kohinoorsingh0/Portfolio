interface ServicesIncludedProps {
  title: string;
  items: string[];
}

export default function ServicesIncluded({
  title,
  items,
}: ServicesIncludedProps) {
  return (
    <section className="w-full bg-[#0F1530] text-[#FAF8F4] py-16 sm:py-24 lg:py-28 border-0 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-10 sm:mb-14">
          <span className="font-mono text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] text-lime mb-3 block">
            01 / DELIVERABLES
          </span>
          <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] leading-[1.04] text-white">
            {title}
          </h2>
        </div>

        {/* Checklist Grid: 1 col mobile, 2 tablet, 3-4 desktop */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {items.map((item, idx) => (
            <li
              key={`${idx}-${item}`}
              className="rounded-[20px] bg-[#161D3D] border border-white/10 p-5 sm:p-6 flex items-start gap-3.5 hover:-translate-y-1 hover:border-lime/50 transition-all duration-200"
            >
              <span
                className="w-7 h-7 rounded-full bg-lime text-[#111111] flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </span>
              <span className="text-sm sm:text-base font-semibold text-[#FAF8F4] leading-snug">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
