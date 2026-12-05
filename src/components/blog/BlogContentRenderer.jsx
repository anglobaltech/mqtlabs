import Image from "next/image";
import Link from "next/link";

/**
 * Parses inline markdown syntax: **bold**, *italic*, `code`, and [label](url).
 */
export function renderInlineMarkdown(text, keyPrefix = "inline") {
  if (!text) return null;

  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-slate-800">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic text-slate-600">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-[#fe1f24] font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isInternal = href.startsWith("/");
        if (isInternal) {
          parts.push(
            <Link
              key={key}
              href={href}
              className="text-[#fe1f24] font-semibold underline decoration-red-300 underline-offset-2 hover:text-red-700"
            >
              {label}
            </Link>
          );
        } else {
          parts.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#fe1f24] font-semibold underline decoration-red-300 underline-offset-2 hover:text-red-700"
            >
              {label}
            </a>
          );
        }
      } else {
        parts.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function parseTableBlock(lines) {
  if (lines.length < 2) return null;
  const parseRow = (row) =>
    row
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  const headers = parseRow(lines[0]);
  const separator = parseRow(lines[1]);
  const isValidSep = separator.every((cell) => /^:?-{2,}:?$/.test(cell));
  if (!isValidSep) return null;

  const rows = lines.slice(2).map(parseRow);
  return { headers, rows };
}

/**
 * Groups raw markdown/plain text into typed blocks even when lists or headings
 * are separated by single newlines.
 */
function tokenizeContent(content) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  const isBullet = (l) => /^\s*(?:[-*]|•)\s+/.test(l);
  const isOrdered = (l) => /^\s*\d+\.\s+/.test(l);
  const isQuote = (l) => /^\s*>\s?/.test(l);
  const isTable = (l) => /^\s*\|/.test(l);
  const isDivider = (l) => /^\s*(?:-{3,}|\*{3,})\s*$/.test(l);
  const isHeading2 = (l) => /^##\s+/.test(l.trim());
  const isHeading3 = (l) => /^###\s+/.test(l.trim());
  const isImage = (l) => /^!\[[^\]]*\]\([^)]+\)$/.test(l.trim());

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (isDivider(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      blocks.push({ type: "image", alt: imgMatch[1], src: imgMatch[2].trim() });
      i++;
      continue;
    }

    if (isHeading2(trimmed)) {
      blocks.push({ type: "h2", text: trimmed.replace(/^##\s+/, "") });
      i++;
      continue;
    }

    if (isHeading3(trimmed)) {
      blocks.push({ type: "h3", text: trimmed.replace(/^###\s+/, "") });
      i++;
      continue;
    }

    if (isTable(trimmed)) {
      const tableLines = [];
      while (i < lines.length && isTable(lines[i].trim())) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parsed = parseTableBlock(tableLines);
      if (parsed) {
        blocks.push({ type: "table", ...parsed });
      } else {
        blocks.push({ type: "paragraph", text: tableLines.join("\n") });
      }
      continue;
    }

    if (isQuote(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && isQuote(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    if (isBullet(raw)) {
      const items = [];
      while (i < lines.length && isBullet(lines[i])) {
        items.push(lines[i].replace(/^\s*(?:[-*]|•)\s+/, "").trim());
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (isOrdered(raw)) {
      const items = [];
      while (i < lines.length && isOrdered(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, "").trim());
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Collect contiguous paragraph lines until blank line or structural block
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !isDivider(lines[i].trim()) &&
      !isImage(lines[i].trim()) &&
      !isHeading2(lines[i].trim()) &&
      !isHeading3(lines[i].trim()) &&
      !isTable(lines[i].trim()) &&
      !isQuote(lines[i].trim()) &&
      !isBullet(lines[i]) &&
      !isOrdered(lines[i])
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    if (pLines.length > 0) {
      blocks.push({ type: "paragraph", text: pLines.join("\n") });
    }
  }

  return blocks;
}

/**
 * Renders structured markdown blocks (headings, paragraphs, lists, quotes, tables, dividers, inline images).
 */
export default function BlogContentRenderer({ content, compact = false }) {
  if (!content || !content.trim()) {
    return null;
  }

  const blocks = tokenizeContent(content);

  return (
    <div className="space-y-4 text-slate-600">
      {blocks.map((block, idx) => {
        if (block.type === "hr") {
          return <hr key={idx} className="my-6 border-slate-200" />;
        }

        if (block.type === "image") {
          return (
            <figure key={idx} className="my-5">
              <div
                className={`relative w-full ${
                  compact ? "h-56 sm:h-72" : "h-64 sm:h-80 md:h-96"
                } rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm`}
              >
                <Image
                  src={block.src}
                  alt={block.alt || "Article visual"}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              {block.alt && (
                <figcaption className="text-center text-xs text-slate-500 mt-2 italic">
                  {block.alt}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.type === "h2") {
          return (
            <h2
              key={idx}
              className={`${
                compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
              } font-extrabold text-slate-900 tracking-tight pt-5 pb-2 border-b border-slate-200`}
            >
              {renderInlineMarkdown(block.text, `h2-${idx}`)}
            </h2>
          );
        }

        if (block.type === "h3") {
          return (
            <h3
              key={idx}
              className={`${
                compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
              } font-bold text-slate-900 tracking-tight pt-3`}
            >
              {renderInlineMarkdown(block.text, `h3-${idx}`)}
            </h3>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={idx}
              className="my-5 overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs"
            >
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#06182c] text-white">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th key={hIdx} className="px-4 py-3 font-bold whitespace-nowrap">
                        {renderInlineMarkdown(header, `th-${idx}-${hIdx}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                      {block.headers.map((_, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 text-slate-600">
                          {renderInlineMarkdown(row[cIdx] || "", `td-${idx}-${rIdx}-${cIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="p-4 sm:p-5 my-4 bg-red-50/60 border-l-4 border-[#fe1f24] rounded-r-2xl text-slate-600 italic text-sm sm:text-[15px] leading-relaxed"
            >
              {renderInlineMarkdown(block.text, `bq-${idx}`)}
            </blockquote>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2 text-slate-600 text-sm sm:text-base leading-relaxed">
              {block.items.map((item, i) => (
                <li key={i}>{renderInlineMarkdown(item, `ul-${idx}-${i}`)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2 text-slate-600 text-sm sm:text-base leading-relaxed">
              {block.items.map((item, i) => (
                <li key={i}>{renderInlineMarkdown(item, `ol-${idx}-${i}`)}</li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="text-slate-600 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {renderInlineMarkdown(block.text, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}
