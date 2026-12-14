/**
 * Compact glassmorphic summary block displayed at the bottom of testing service hero sections.
 */
export default function HeroScopeCard({
  tags = [],
  summary,
  className = "",
}) {
  return (
    <div
      className={`rounded-xl bg-white/[0.06] border border-white/15 border-l-2 border-l-red-500 backdrop-blur-md p-3.5 sm:p-4 shadow-xs ${className}`}
    >
      {tags.length > 0 && (
        <div className={`flex flex-wrap gap-1.5 ${summary ? "mb-2" : ""}`}>
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[11px] font-medium text-white/95"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {summary && (
        <p className="text-xs sm:text-[12.5px] text-slate-300 leading-relaxed">
          {summary}
        </p>
      )}
    </div>
  );
}
