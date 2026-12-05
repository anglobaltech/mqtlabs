import Image from "next/image";
import Link from "next/link";
import BlogContentRenderer, { renderInlineMarkdown } from "@/components/blog/BlogContentRenderer";

function SectionImage({ imageUrl, imageAlt, imageCaption, heading, compact }) {
  if (!imageUrl) return null;

  return (
    <figure className="my-5">
      <div
        className={`relative w-full ${
          compact ? "h-48 sm:h-60" : "h-[220px] sm:h-[300px] md:h-[360px]"
        } rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm`}
      >
        <Image
          src={imageUrl}
          alt={imageAlt || heading || "Section visual"}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
      {(imageCaption || imageAlt) && (
        <figcaption className="text-center text-xs text-slate-500 mt-2 italic">
          {imageCaption || imageAlt}
        </figcaption>
      )}
    </figure>
  );
}

function SectionHeading({ heading, compact }) {
  if (!heading) return null;

  return (
    <h2
      className={`w-full bg-gradient-to-r from-[#06182c] to-[#0c2b4c] border-l-4 border-[#fe1f24] text-white ${
        compact ? "text-base sm:text-lg px-4 py-2" : "text-lg md:text-xl px-6 py-2.5"
      } font-bold tracking-wide rounded-lg shadow-xs mb-5`}
    >
      {heading}
    </h2>
  );
}

/**
 * Splits paragraph entries on line breaks so multi-paragraph pastes render with proper spacing.
 */
function splitParagraphLines(items) {
  if (!Array.isArray(items)) return [];
  return items
    .flatMap((entry) =>
      typeof entry === "string" ? entry.split(/\r?\n+/) : []
    )
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Renders structured blog sections across 5 selectable types:
 * - text
 * - bullet
 * - numbered
 * - cta
 * - faq
 */
export default function BlogSectionRenderer({ sections = [], compact = false }) {
  if (!Array.isArray(sections) || sections.length === 0) {
    return null;
  }

  return (
    <div className={compact ? "space-y-6" : "space-y-10"}>
      {sections.map((section, index) => {
        if (!section) return null;
        const type = section.type || "text";

        // 1. STANDARD TEXT SECTION
        if (type === "text") {
          const paragraphs = splitParagraphLines(section.paragraphs);

          return (
            <div key={section.id || index}>
              <SectionHeading heading={section.heading} compact={compact} />

              <SectionImage
                imageUrl={section.imageUrl}
                imageAlt={section.imageAlt}
                imageCaption={section.imageCaption}
                heading={section.heading}
                compact={compact}
              />

              {paragraphs.length > 0 ? (
                <div className="space-y-4 sm:space-y-5">
                  {paragraphs.map((para, i) => (
                    <p
                      key={i}
                      className="text-slate-600 text-sm sm:text-base leading-relaxed"
                    >
                      {renderInlineMarkdown(para, `sec-${index}-p-${i}`)}
                    </p>
                  ))}
                </div>
              ) : section.body ? (
                <BlogContentRenderer content={section.body} compact={compact} />
              ) : null}
            </div>
          );
        }

        // 2. BULLET & NUMBERED LIST SECTIONS
        if (type === "bullet" || type === "numbered") {
          const intros = splitParagraphLines(
            Array.isArray(section.intros)
              ? section.intros
              : section.intro
              ? [section.intro]
              : []
          );
          const outros = splitParagraphLines(section.outros);
          const groups =
            Array.isArray(section.bulletGroups) && section.bulletGroups.length > 0
              ? section.bulletGroups
              : [{ subheading: "", items: Array.isArray(section.items) ? section.items : [] }];

          return (
            <div key={section.id || index}>
              <SectionHeading heading={section.heading} compact={compact} />

              <SectionImage
                imageUrl={section.imageUrl}
                imageAlt={section.imageAlt}
                imageCaption={section.imageCaption}
                heading={section.heading}
                compact={compact}
              />

              {intros.length > 0 && (
                <div className="space-y-3 mb-4">
                  {intros.map((intro, i) => (
                    <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {renderInlineMarkdown(intro, `sec-${index}-in-${i}`)}
                    </p>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                {groups.map((group, gIdx) => {
                  const cleanItems = (group.items || []).filter((item) => item && item.trim());
                  if (!group.subheading && cleanItems.length === 0) return null;

                  return (
                    <div key={gIdx}>
                      {group.subheading && (
                        <h3 className="font-semibold text-slate-800 text-sm sm:text-base mb-2 mt-2">
                          {renderInlineMarkdown(group.subheading, `sec-${index}-sh-${gIdx}`)}
                        </h3>
                      )}

                      {cleanItems.length > 0 &&
                        (type === "bullet" ? (
                          <ul className="list-disc pl-6 space-y-2 text-slate-600 text-sm sm:text-base leading-relaxed">
                            {cleanItems.map((item, i) => (
                              <li key={i}>
                                {renderInlineMarkdown(item, `sec-${index}-b-${gIdx}-${i}`)}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <ol className="list-decimal pl-6 space-y-2 text-slate-600 text-sm sm:text-base leading-relaxed">
                            {cleanItems.map((item, i) => (
                              <li key={i}>
                                {renderInlineMarkdown(item, `sec-${index}-n-${gIdx}-${i}`)}
                              </li>
                            ))}
                          </ol>
                        ))}
                    </div>
                  );
                })}
              </div>

              {outros.length > 0 && (
                <div className="space-y-3 mt-4">
                  {outros.map((outro, i) => (
                    <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {renderInlineMarkdown(outro, `sec-${index}-out-${i}`)}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        }

        // 3. FAQ SECTION
        if (type === "faq") {
          const intros = splitParagraphLines(section.intros);
          const qas = Array.isArray(section.qas)
            ? section.qas.filter((qa) => qa && qa.q?.trim() && qa.a?.trim())
            : [];
          if (!section.heading && intros.length === 0 && qas.length === 0) return null;

          return (
            <div key={section.id || index}>
              <SectionHeading
                heading={section.heading || "Frequently Asked Questions (FAQs)"}
                compact={compact}
              />

              {intros.length > 0 && (
                <div className="space-y-3 mb-5">
                  {intros.map((intro, i) => (
                    <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {renderInlineMarkdown(intro, `sec-${index}-faq-in-${i}`)}
                    </p>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {qas.map((qa, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50/80 px-5 py-4 hover:bg-slate-100/70 transition-colors"
                  >
                    <h3 className="flex items-start gap-3 font-semibold text-slate-800 text-sm sm:text-base leading-snug">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-red-50 text-[#fe1f24] text-xs font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{qa.q}</span>
                    </h3>
                    <div className="mt-2 pl-9 text-slate-600 text-sm leading-relaxed">
                      {renderInlineMarkdown(qa.a, `sec-${index}-faq-${i}`)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        // 4. CTA SECTION
        if (type === "cta") {
          return (
            <div
              key={section.id || index}
              className="mt-6 relative overflow-hidden p-7 sm:p-10 bg-gradient-to-br from-[#06182c] via-[#09223c] to-[#0c2b4c] text-white rounded-2xl border border-white/10 shadow-lg text-center"
            >
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
                {section.title && (
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                    {section.title}
                  </h3>
                )}
                {section.description && (
                  <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl mx-auto">
                    {renderInlineMarkdown(section.description, `sec-${index}-cta`)}
                  </p>
                )}

                {(section.primaryText || section.secondaryText) && (
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {section.primaryLink && section.primaryText && (
                      <Link
                        href={section.primaryLink}
                        className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md shadow-red-500/25 transition"
                      >
                        {section.primaryText}
                      </Link>
                    )}
                    {section.secondaryLink && section.secondaryText && (
                      <Link
                        href={section.secondaryLink}
                        className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs sm:text-sm transition"
                      >
                        {section.secondaryText}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
