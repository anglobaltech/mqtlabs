"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { TESTING_SERVICES_CATEGORIES, slugify } from "@/lib/blogCategories";
import BlogContentRenderer from "@/components/blog/BlogContentRenderer";
import BlogSectionRenderer from "@/components/blog/BlogSectionRenderer";
import FirebaseImageUploader from "@/components/admin/FirebaseImageUploader";
import {
  AlertCircle,
  Eye,
  Trash2,
  Sparkles,
  Link as LinkIcon,
  HelpCircle,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  ArrowLeft,
  Save,
  Globe,
  Edit3,
  Check,
  Minus,
  RefreshCw,
  User,
  Calendar,
  Plus,
  ArrowUp,
  ArrowDown,
  ListChecks,
  Layers,
  Clock,
  FileUp,
  UploadCloud,
  AlignLeft,
  Megaphone,
} from "lucide-react";

const SECTION_TYPES = [
  { id: "text", label: "Text Section", short: "Text", icon: AlignLeft },
  { id: "bullet", label: "Bullet List Section", short: "Bullet List", icon: List },
  { id: "numbered", label: "Numbered List Section", short: "Numbered List", icon: ListOrdered },
  { id: "cta", label: "CTA Block Section", short: "CTA", icon: Megaphone },
  { id: "faq", label: "FAQs Section", short: "FAQs", icon: HelpCircle },
];

function createSectionId() {
  return `sec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function createEmptySection(type = "text") {
  const base = { id: createSectionId(), type };
  if (type === "text") {
    return { ...base, heading: "", paragraphs: [""], imageUrl: "", imageAlt: "", imageCaption: "" };
  }
  if (type === "bullet" || type === "numbered") {
    return {
      ...base,
      heading: "",
      intros: [],
      bulletGroups: [{ subheading: "", items: [""] }],
      outros: [],
      imageUrl: "",
      imageAlt: "",
      imageCaption: "",
    };
  }
  if (type === "cta") {
    return {
      ...base,
      title: "",
      description: "",
      primaryText: "Request a Test",
      primaryLink: "/contact-us",
      secondaryText: "",
      secondaryLink: "/testing",
    };
  }
  if (type === "faq") {
    return {
      ...base,
      heading: "Frequently Asked Questions (FAQs)",
      intros: [],
      qas: [{ q: "", a: "" }],
    };
  }
  return base;
}

function normalizeLoadedSection(sec) {
  if (!sec || typeof sec !== "object") return createEmptySection("text");
  if (sec.type === "text") {
    const paragraphs =
      Array.isArray(sec.paragraphs) && sec.paragraphs.length > 0
        ? sec.paragraphs
        : sec.body
        ? sec.body.split(/\n{2,}/)
        : [""];
    return {
      id: sec.id || createSectionId(),
      type: "text",
      heading: sec.heading || "",
      paragraphs,
      imageUrl: sec.imageUrl || "",
      imageAlt: sec.imageAlt || "",
      imageCaption: sec.imageCaption || "",
    };
  }
  if (sec.type === "bullet" || sec.type === "numbered") {
    const groups =
      Array.isArray(sec.bulletGroups) && sec.bulletGroups.length > 0
        ? sec.bulletGroups
        : [{ subheading: "", items: Array.isArray(sec.items) && sec.items.length > 0 ? sec.items : [""] }];
    return {
      id: sec.id || createSectionId(),
      type: sec.type,
      heading: sec.heading || "",
      intros: Array.isArray(sec.intros) ? sec.intros : sec.intro ? [sec.intro] : [],
      bulletGroups: groups,
      outros: Array.isArray(sec.outros) ? sec.outros : [],
      imageUrl: sec.imageUrl || "",
      imageAlt: sec.imageAlt || "",
      imageCaption: sec.imageCaption || "",
    };
  }
  if (sec.type === "cta") {
    return {
      id: sec.id || createSectionId(),
      type: "cta",
      title: sec.title || "",
      description: sec.description || "",
      primaryText: sec.primaryText || "",
      primaryLink: sec.primaryLink || "",
      secondaryText: sec.secondaryText || "",
      secondaryLink: sec.secondaryLink || "",
    };
  }
  if (sec.type === "faq") {
    return {
      id: sec.id || createSectionId(),
      type: "faq",
      heading: sec.heading || "Frequently Asked Questions (FAQs)",
      intros: Array.isArray(sec.intros) ? sec.intros : [],
      qas: Array.isArray(sec.qas) && sec.qas.length > 0 ? sec.qas : [{ q: "", a: "" }],
    };
  }
  // Legacy untyped section -> text section
  return {
    id: sec.id || createSectionId(),
    type: "text",
    heading: sec.heading || "",
    paragraphs: sec.body ? sec.body.split(/\n{2,}/) : [""],
    imageUrl: sec.imageUrl || "",
    imageAlt: sec.imageAlt || "",
    imageCaption: sec.imageCaption || "",
  };
}

function parseFaqLines(lines) {
  const qas = [];
  let currentQ = "";
  let currentA = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const qMatch = line.match(/^(?:\d+\.\s+|Q\d*[:.]\s+)(.+)$/i);
    if (qMatch && (line.includes("?") || /^\d+\.\s+/.test(line) || /^Q\d*[:.]/i.test(line))) {
      if (currentQ) {
        qas.push({ q: currentQ, a: currentA.join(" ").trim() });
      }
      currentQ = qMatch[1].trim();
      currentA = [];
    } else if (line.endsWith("?")) {
      if (currentQ) {
        qas.push({ q: currentQ, a: currentA.join(" ").trim() });
      }
      currentQ = line;
      currentA = [];
    } else if (currentQ) {
      currentA.push(line.replace(/^A\d*[:.]\s+/i, "").trim());
    }
  }

  if (currentQ) {
    qas.push({ q: currentQ, a: currentA.join(" ").trim() });
  }

  return qas.filter((f) => f.q && f.a);
}

/**
 * Splits a single pasted Q&A block into { q, a }.
 */
function parseSingleFaqPaste(rawText) {
  const text = (rawText || "").replace(/\r\n/g, "\n").trim();
  if (!text) return null;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length >= 2) {
    return {
      q: lines[0].replace(/^(?:\d+\.\s+|Q\d*[:.]\s+)/i, "").trim(),
      a: lines.slice(1).join(" ").replace(/^A\d*[:.]\s+/i, "").trim(),
    };
  }
  const sameLineSplit = text.match(/^(?:\d+\.\s+|Q\d*[:.]\s+)?(.+?\?)\s+(.+)$/i);
  if (sameLineSplit) {
    return {
      q: sameLineSplit[1].trim(),
      a: sameLineSplit[2].replace(/^A\d*[:.]\s+/i, "").trim(),
    };
  }
  return null;
}

function isPlainSectionHeading(line, nextNonEmptyLine) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length < 4 || trimmed.length > 85) return false;
  if (/^(?:[-*•>|#]|\d+\.)/.test(trimmed)) return false;
  if (/^By\s+/i.test(trimmed)) return false;
  if (/[.,;:]$/.test(trimmed)) return false;
  if (/https?:\/\/|@/.test(trimmed)) return false;
  if (!nextNonEmptyLine) return false;
  if (trimmed.split(/\s+/).length > 12) return false;
  return true;
}

/**
 * Classifies a heading + its raw body lines into the closest matching section type
 * (text, bullet, numbered, cta, or faq).
 */
function classifyLinesToTypedSection(heading, rawLines) {
  const lines = rawLines.map((l) => l.trim()).filter(Boolean);

  if (/frequently asked questions|^\s*faqs?\b/i.test(heading)) {
    const qas = parseFaqLines(lines);
    if (qas.length > 0) {
      return { id: createSectionId(), type: "faq", heading, qas };
    }
  }

  const bulletCount = lines.filter((l) => /^(?:[-*]|•)\s+/.test(l)).length;
  const numberedCount = lines.filter((l) => /^\d+\.\s+/.test(l)).length;

  // CTA heuristic if heading starts with Request / Schedule / Get Started and few/no prose lines
  if (/^Request\s+/i.test(heading) && lines.length <= 6 && bulletCount <= 4) {
    const descLines = [];
    for (const l of lines) {
      if (/^(?:[-*]|•)\s+/.test(l)) {
        descLines.push(l.replace(/^(?:[-*]|•)\s+/, "").trim());
      } else {
        descLines.push(l);
      }
    }
    return {
      id: createSectionId(),
      type: "cta",
      title: heading,
      description: descLines.join(" "),
      primaryText: "Request a Test",
      primaryLink: "/contact-us",
      secondaryText: "Explore Testing Services",
      secondaryLink: "/testing",
    };
  }

  // Numbered list or grouped numbered subheadings (e.g. "1. Moisture Content" + description + optional bullets)
  if (numberedCount >= 2) {
    const intros = [];
    const groups = [];
    const outros = [];
    let currentGroup = null;
    let sawList = false;

    for (const line of lines) {
      const numMatch = line.match(/^(\d+)\.\s+(.+)$/);
      const bulletMatch = line.match(/^(?:[-*]|•)\s+(.+)$/);

      if (numMatch) {
        sawList = true;
        const text = numMatch[2].trim();
        // Short title without sentence period -> treat as numbered group subheading if followed by prose/bullets
        if (text.length <= 75 && !/[.?!]$/.test(text)) {
          currentGroup = { subheading: `${numMatch[1]}. ${text}`, items: [] };
          groups.push(currentGroup);
        } else {
          if (!currentGroup || currentGroup.subheading) {
            currentGroup = { subheading: "", items: [] };
            groups.push(currentGroup);
          }
          currentGroup.items.push(text);
        }
      } else if (bulletMatch && currentGroup) {
        currentGroup.items.push(bulletMatch[1].trim());
      } else if (!sawList) {
        intros.push(line);
      } else if (currentGroup && currentGroup.subheading) {
        currentGroup.items.push(line);
      } else {
        outros.push(line);
      }
    }

    return {
      id: createSectionId(),
      type: "numbered",
      heading,
      intros,
      bulletGroups: groups.length > 0 ? groups : [{ subheading: "", items: [""] }],
      outros,
      imageUrl: "",
      imageAlt: "",
      imageCaption: "",
    };
  }

  // Bullet list section
  if (bulletCount >= 2) {
    const intros = [];
    const items = [];
    const outros = [];
    let sawBullet = false;

    for (const line of lines) {
      const bulletMatch = line.match(/^(?:[-*]|•)\s+(.+)$/);
      if (bulletMatch) {
        sawBullet = true;
        items.push(bulletMatch[1].trim());
      } else if (!sawBullet) {
        intros.push(line);
      } else {
        outros.push(line);
      }
    }

    return {
      id: createSectionId(),
      type: "bullet",
      heading,
      intros,
      bulletGroups: [{ subheading: "", items }],
      outros,
      imageUrl: "",
      imageAlt: "",
      imageCaption: "",
    };
  }

  // Default: Text section
  return {
    id: createSectionId(),
    type: "text",
    heading,
    paragraphs: lines.length > 0 ? lines : [""],
    imageUrl: "",
    imageAlt: "",
    imageCaption: "",
  };
}

/**
 * Parses bulk plain text, Google Docs/Word copy-paste, Markdown, or JSON
 * into typed sections (text, bullet, numbered, cta, faq) + optional title/author/excerpt/intro.
 */
function parseBulkArticleAndSections(rawText) {
  const input = (rawText || "").replace(/\r\n/g, "\n").trim();
  const emptyResult = { title: "", author: "", excerpt: "", introContent: "", sections: [] };
  if (!input) return emptyResult;

  // 1. JSON format
  if (input.startsWith("[") || input.startsWith("{")) {
    try {
      const parsed = JSON.parse(input);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.sections)
        ? parsed.sections
        : null;
      if (list) {
        return {
          title: typeof parsed?.title === "string" ? parsed.title.trim() : "",
          author: typeof parsed?.author === "string" ? parsed.author.trim() : "",
          excerpt: typeof parsed?.excerpt === "string" ? parsed.excerpt.trim() : "",
          introContent: typeof parsed?.intro === "string" ? parsed.intro.trim() : "",
          sections: list.map(normalizeLoadedSection),
        };
      }
    } catch {
      // Fall through to text parsers
    }
  }

  // 2. Markdown `## Heading` format
  if (/^##\s+/m.test(input)) {
    const parts = input.split(/^(?=##\s+)/m).map((p) => p.trim()).filter(Boolean);
    const sections = [];
    let introContent = "";

    for (const chunk of parts) {
      const lines = chunk.split("\n");
      const firstLine = lines[0].trim();
      if (firstLine.startsWith("## ")) {
        const heading = firstLine.replace(/^##\s+/, "").trim();
        sections.push(classifyLinesToTypedSection(heading, lines.slice(1)));
      } else {
        introContent = lines.map((l) => l.trim()).filter(Boolean).join("\n\n");
      }
    }
    return { title: "", author: "", excerpt: "", introContent, sections };
  }

  // 3. `---` divider format
  if (/^\s*-{3,}\s*$/m.test(input)) {
    const sections = input
      .split(/^\s*-{3,}\s*$/m)
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((chunk) => {
        const lines = chunk.split("\n");
        const heading = lines[0].replace(/^#+\s*/, "").trim();
        return classifyLinesToTypedSection(heading, lines.slice(1));
      });
    return { title: "", author: "", excerpt: "", introContent: "", sections };
  }

  // 4. Smart Plain-Text / Word / Docs parser
  const rawLines = input.split("\n");
  let idx = 0;
  let detectedTitle = "";
  let detectedAuthor = "";

  while (idx < rawLines.length && !rawLines[idx].trim()) idx++;
  const firstNonEmpty = (rawLines[idx] || "").trim();
  const secondNonEmpty = (rawLines[idx + 1] || "").trim();

  if (
    firstNonEmpty &&
    firstNonEmpty.length <= 120 &&
    !/[.;,]$/.test(firstNonEmpty) &&
    (/^By\s+/i.test(secondNonEmpty) || secondNonEmpty.length > 90)
  ) {
    detectedTitle = firstNonEmpty;
    idx++;
    if (/^By\s+/i.test(secondNonEmpty)) {
      detectedAuthor = secondNonEmpty.replace(/^By\s+(?:the\s+)?/i, "").trim();
      idx++;
    }
  }

  const introLines = [];
  const rawSections = [];
  let current = null;

  for (let i = idx; i < rawLines.length; i++) {
    const line = rawLines[i];
    const trimmed = line.trim();

    let nextNonEmpty = "";
    for (let j = i + 1; j < rawLines.length; j++) {
      if (rawLines[j].trim()) {
        nextNonEmpty = rawLines[j].trim();
        break;
      }
    }

    if (trimmed && isPlainSectionHeading(trimmed, nextNonEmpty)) {
      if (current) rawSections.push(current);
      current = { heading: trimmed, lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      introLines.push(line);
    }
  }
  if (current) rawSections.push(current);

  const sections = rawSections.map((s) => classifyLinesToTypedSection(s.heading, s.lines));
  const introParagraphs = introLines.map((l) => l.trim()).filter(Boolean);
  const introContent = introParagraphs.join("\n\n");
  const excerpt = introParagraphs[0] ? introParagraphs[0].slice(0, 220) : "";

  if (sections.length === 0 && introParagraphs.length > 0) {
    return {
      title: detectedTitle,
      author: detectedAuthor,
      excerpt,
      introContent: "",
      sections: [
        {
          id: createSectionId(),
          type: "text",
          heading: "",
          paragraphs: introParagraphs,
          imageUrl: "",
          imageAlt: "",
          imageCaption: "",
        },
      ],
    };
  }

  return { title: detectedTitle, author: detectedAuthor, excerpt, introContent, sections };
}

const SAMPLE_BULK_SECTIONS = `## Why Plywood Testing Matters
Laboratory verification prevents hidden delamination, swelling, and adhesive breakdown in service.

• Verify quality claims across moisture-resistant and marine grades
• Prevent costly site failures before panel installation
• Receive QR-verified test certificates for tenders and audits

## Key Testing Steps
1. Collect representative specimens from different sheets in the lot.
2. Condition specimens in calibrated ambient chambers.
3. Execute mechanical UTM bending and glue shear strength tests.
4. Generate verified digital laboratory test reports.

## Frequently Asked Questions (FAQs)
1. Which plywood grades can be tested?
We test commercial, moisture-resistant, marine-grade, flush doors, block boards, and fire-retardant panels.`;

function formatDateForInput(val) {
  if (!val) return "";
  try {
    let d = null;
    if (typeof val?.toDate === "function") {
      d = val.toDate();
    } else if (typeof val?.seconds === "number") {
      d = new Date(val.seconds * 1000);
    } else if (typeof val === "string") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
      d = new Date(val);
    }
    if (!d || Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-CA");
  } catch {
    return "";
  }
}

function getSectionWordCount(sections) {
  let words = 0;
  for (const sec of sections || []) {
    const parts = [
      sec.heading || "",
      sec.title || "",
      sec.description || "",
      ...(sec.paragraphs || []),
      ...(sec.intros || []),
      ...(sec.outros || []),
      ...(sec.bulletGroups || []).flatMap((g) => [g.subheading || "", ...(g.items || [])]),
      ...(sec.qas || []).flatMap((qa) => [qa.q || "", qa.a || ""]),
    ];
    const joined = parts.join(" ").trim();
    if (joined) words += joined.split(/\s+/).filter(Boolean).length;
  }
  return words;
}

export default function BlogForm({ initialData = null, isEdit = false, onSubmit, submitting }) {
  const router = useRouter();
  const bulkFileInputRef = useRef(null);

  const initialSections = (() => {
    const loaded = Array.isArray(initialData?.sections)
      ? initialData.sections.map(normalizeLoadedSection)
      : [];
    if (
      Array.isArray(initialData?.faqs) &&
      initialData.faqs.length > 0 &&
      !loaded.some((s) => s.type === "faq")
    ) {
      loaded.push({
        id: createSectionId(),
        type: "faq",
        heading: "Frequently Asked Questions (FAQs)",
        qas: initialData.faqs
          .filter((f) => f && (f.question || f.q))
          .map((f) => ({ q: f.question || f.q || "", a: f.answer || f.a || "" })),
      });
    }
    return loaded;
  })();

  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    serviceCategory: initialData?.serviceCategory || "Wood & Timber Testing",
    serviceSlug: initialData?.serviceSlug || "wood-testing",
    excerpt: initialData?.excerpt || "",
    content: initialData?.content || "",
    cardImage: initialData?.cardImage || "",
    cardImageAlt: initialData?.cardImageAlt || "",
    coverImage: initialData?.coverImage || "",
    coverImageAlt: initialData?.coverImageAlt || "",
    coverImageCaption: initialData?.coverImageCaption || "",
    author: initialData?.author || "",
    publishedAt: formatDateForInput(initialData?.publishedAt),
    readTime: initialData?.readTime || "4 min read",
    status: initialData?.status || "published",
    isFeatured: initialData?.isFeatured || false,
    keyTakeaways: Array.isArray(initialData?.keyTakeaways) ? initialData.keyTakeaways : [],
    sections: initialSections,
    metaTitle: initialData?.metaTitle || "",
    metaDescription: initialData?.metaDescription || "",
    metaKeywords: initialData?.metaKeywords || "",
  });

  const [autoSlug, setAutoSlug] = useState(!isEdit);
  const [autoReadTime, setAutoReadTime] = useState(!isEdit);
  const [editingSlug, setEditingSlug] = useState(false);
  const [takeawayInput, setTakeawayInput] = useState("");
  const [activeTab, setActiveTab] = useState("edit"); // "edit" | "preview"
  const [activeUploads, setActiveUploads] = useState(0);
  const [showBulkSections, setShowBulkSections] = useState(false);
  const [bulkSectionsText, setBulkSectionsText] = useState("");
  const [bulkMode, setBulkMode] = useState("append"); // "append" | "replace"
  const [bulkStatusMsg, setBulkStatusMsg] = useState("");
  const [bulkErrorMsg, setBulkErrorMsg] = useState("");
  const [faqBulkOpenBySec, setFaqBulkOpenBySec] = useState({});
  const [faqBulkTextBySec, setFaqBulkTextBySec] = useState({});
  const [faqOnePasteOpenBySec, setFaqOnePasteOpenBySec] = useState({});
  const [faqOnePasteTextBySec, setFaqOnePasteTextBySec] = useState({});

  useEffect(() => {
    if (autoSlug && formData.title) {
      setFormData((prev) => ({
        ...prev,
        slug: slugify(prev.title),
      }));
    }
  }, [formData.title, autoSlug]);

  useEffect(() => {
    if (!autoReadTime) return;
    const contentWords = formData.content.trim()
      ? formData.content.trim().split(/\s+/).filter(Boolean).length
      : 0;
    const totalWords = contentWords + getSectionWordCount(formData.sections);
    if (!totalWords) return;
    const minutes = Math.max(1, Math.ceil(totalWords / 200));
    setFormData((prev) => ({ ...prev, readTime: `${minutes} min read` }));
  }, [formData.content, formData.sections, autoReadTime]);

  const handleUploadingDelta = (isBusy) => {
    setActiveUploads((count) => Math.max(0, count + (isBusy ? 1 : -1)));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCategoryChange = (e) => {
    const categoryName = e.target.value;
    const found = TESTING_SERVICES_CATEGORIES.find((c) => c.name === categoryName);
    setFormData((prev) => ({
      ...prev,
      serviceCategory: categoryName,
      serviceSlug: found ? found.id : "general-testing",
    }));
  };

  const insertFormatting = (prefix, suffix = "", defaultPlaceholder = "Text") => {
    const textarea = document.getElementById("content-editor");
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end) || defaultPlaceholder;
    const replacement = `${prefix}${selected}${suffix}`;

    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setFormData((prev) => ({ ...prev, content: newContent }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  // Key Takeaways handlers
  const handleAddTakeaway = () => {
    const val = takeawayInput.trim();
    if (!val) return;
    setFormData((prev) => ({ ...prev, keyTakeaways: [...prev.keyTakeaways, val] }));
    setTakeawayInput("");
  };

  const handleRemoveTakeaway = (index) => {
    setFormData((prev) => ({
      ...prev,
      keyTakeaways: prev.keyTakeaways.filter((_, i) => i !== index),
    }));
  };

  // Structured Sections CRUD
  const handleAddSection = (type = "text") => {
    setFormData((prev) => ({
      ...prev,
      sections: [...prev.sections, createEmptySection(type)],
    }));
  };

  const handleChangeSectionType = (index, newType) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== index || sec.type === newType) return sec;
        const fresh = createEmptySection(newType);
        return {
          ...fresh,
          id: sec.id,
          heading: sec.heading || sec.title || "",
          title: sec.title || sec.heading || "",
          imageUrl: sec.imageUrl || "",
          imageAlt: sec.imageAlt || "",
          imageCaption: sec.imageCaption || "",
        };
      }),
    }));
  };

  const handleSectionChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => (i === index ? { ...sec, [field]: value } : sec)),
    }));
  };

  const handleMoveSection = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= formData.sections.length) return;
    setFormData((prev) => {
      const updated = [...prev.sections];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return { ...prev, sections: updated };
    });
  };

  const handleRemoveSection = (index) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  // Bullet / Numbered Groups inside a section
  const handleAddGroup = (secIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) =>
        i === secIndex
          ? {
              ...sec,
              bulletGroups: [...(sec.bulletGroups || []), { subheading: "", items: [""] }],
            }
          : sec
      ),
    }));
  };

  const handleUpdateGroup = (secIndex, groupIndex, field, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const updatedGroups = (sec.bulletGroups || []).map((g, gIdx) =>
          gIdx === groupIndex ? { ...g, [field]: value } : g
        );
        return { ...sec, bulletGroups: updatedGroups };
      }),
    }));
  };

  const handleRemoveGroup = (secIndex, groupIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const nextGroups = (sec.bulletGroups || []).filter((_, gIdx) => gIdx !== groupIndex);
        return {
          ...sec,
          bulletGroups: nextGroups.length > 0 ? nextGroups : [{ subheading: "", items: [""] }],
        };
      }),
    }));
  };

  // FAQ QAs inside an `faq` section
  const handleAddFaqItem = (secIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) =>
        i === secIndex ? { ...sec, qas: [...(sec.qas || []), { q: "", a: "" }] } : sec
      ),
    }));
  };

  const handleUpdateFaqItem = (secIndex, qaIndex, field, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const nextQas = (sec.qas || []).map((qa, qIdx) =>
          qIdx === qaIndex ? { ...qa, [field]: value } : qa
        );
        return { ...sec, qas: nextQas };
      }),
    }));
  };

  const handleRemoveFaqItem = (secIndex, qaIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const nextQas = (sec.qas || []).filter((_, qIdx) => qIdx !== qaIndex);
        return { ...sec, qas: nextQas.length > 0 ? nextQas : [{ q: "", a: "" }] };
      }),
    }));
  };

  // String array paragraph helpers (`paragraphs`, `intros`, `outros`)
  const handleAddParaField = (secIndex, field) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) =>
        i === secIndex ? { ...sec, [field]: [...(sec[field] || []), ""] } : sec
      ),
    }));
  };

  const handleUpdateParaField = (secIndex, field, pIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const list = [...(sec[field] || [])];
        list[pIndex] = value;
        return { ...sec, [field]: list };
      }),
    }));
  };

  const handleRemoveParaField = (secIndex, field, pIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const nextList = (sec[field] || []).filter((_, idx) => idx !== pIndex);
        return {
          ...sec,
          [field]: field === "paragraphs" && nextList.length === 0 ? [""] : nextList,
        };
      }),
    }));
  };

  // Single-point item helpers inside a bullet/numbered group
  const handleAddPoint = (secIndex, groupIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const groups = (sec.bulletGroups || []).map((g, gIdx) =>
          gIdx === groupIndex ? { ...g, items: [...(g.items || []), ""] } : g
        );
        return { ...sec, bulletGroups: groups };
      }),
    }));
  };

  const handleUpdatePoint = (secIndex, groupIndex, itemIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const groups = (sec.bulletGroups || []).map((g, gIdx) => {
          if (gIdx !== groupIndex) return g;
          const nextItems = [...(g.items?.length ? g.items : [""])];
          nextItems[itemIndex] = value;
          return { ...g, items: nextItems };
        });
        return { ...sec, bulletGroups: groups };
      }),
    }));
  };

  const handleRemovePoint = (secIndex, groupIndex, itemIndex) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, i) => {
        if (i !== secIndex) return sec;
        const groups = (sec.bulletGroups || []).map((g, gIdx) => {
          if (gIdx !== groupIndex) return g;
          const nextItems = (g.items || []).filter((_, iIdx) => iIdx !== itemIndex);
          return { ...g, items: nextItems.length > 0 ? nextItems : [""] };
        });
        return { ...sec, bulletGroups: groups };
      }),
    }));
  };

  // Bulk Importers
  const applyImportedBulkResult = (result) => {
    const hasSections = result?.sections && result.sections.length > 0;
    const hasIntro = Boolean(result?.introContent);

    if (!hasSections && !hasIntro) {
      setBulkErrorMsg(
        "Could not detect sections. Paste plain text with section headings, '## Heading', '---', or JSON."
      );
      return;
    }

    setBulkErrorMsg("");
    setFormData((prev) => ({
      ...prev,
      title: !prev.title.trim() && result.title ? result.title : prev.title,
      author: !prev.author.trim() && result.author ? result.author : prev.author,
      excerpt: !prev.excerpt.trim() && result.excerpt ? result.excerpt : prev.excerpt,
      content: !prev.content.trim() && result.introContent ? result.introContent : prev.content,
      sections: hasSections
        ? bulkMode === "replace"
          ? result.sections
          : [...prev.sections, ...result.sections]
        : prev.sections,
    }));

    const summaryParts = [];
    if (hasSections) summaryParts.push(`${result.sections.length} typed section(s)`);
    if (result.introContent && !formData.content.trim()) summaryParts.push("intro content");
    if (result.title && !formData.title.trim()) summaryParts.push("headline");
    if (result.author && !formData.author.trim()) summaryParts.push("author");

    setBulkStatusMsg(`Imported ${summaryParts.join(", ")} successfully.`);
    setBulkSectionsText("");
  };

  const handleBulkTextImport = () => {
    setBulkStatusMsg("");
    setBulkErrorMsg("");
    applyImportedBulkResult(parseBulkArticleAndSections(bulkSectionsText));
  };

  const handleBulkFileImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBulkStatusMsg("");
    setBulkErrorMsg("");

    try {
      const content = await file.text();
      applyImportedBulkResult(parseBulkArticleAndSections(content));
    } catch (err) {
      setBulkErrorMsg("Failed to read file: " + err.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Please provide a blog title.");
      return;
    }

    const cleanedSections = formData.sections
      .map((sec) => {
        const type = sec.type || "text";
        if (type === "text") {
          const paragraphs = (sec.paragraphs || []).map((p) => p.trim()).filter(Boolean);
          if (!sec.heading?.trim() && paragraphs.length === 0 && !sec.imageUrl?.trim()) return null;
          return {
            id: sec.id || createSectionId(),
            type: "text",
            heading: (sec.heading || "").trim(),
            paragraphs,
            imageUrl: (sec.imageUrl || "").trim(),
            imageAlt: (sec.imageAlt || "").trim(),
            imageCaption: (sec.imageCaption || "").trim(),
          };
        }
        if (type === "bullet" || type === "numbered") {
          const intros = (sec.intros || []).map((p) => p.trim()).filter(Boolean);
          const outros = (sec.outros || []).map((p) => p.trim()).filter(Boolean);
          const bulletGroups = (sec.bulletGroups || [])
            .map((g) => ({
              subheading: (g.subheading || "").trim(),
              items: (g.items || []).map((it) => it.trim()).filter(Boolean),
            }))
            .filter((g) => g.subheading || g.items.length > 0);
          if (!sec.heading?.trim() && intros.length === 0 && bulletGroups.length === 0 && !sec.imageUrl?.trim()) {
            return null;
          }
          return {
            id: sec.id || createSectionId(),
            type,
            heading: (sec.heading || "").trim(),
            intros,
            bulletGroups,
            outros,
            imageUrl: (sec.imageUrl || "").trim(),
            imageAlt: (sec.imageAlt || "").trim(),
            imageCaption: (sec.imageCaption || "").trim(),
          };
        }
        if (type === "cta") {
          if (!sec.title?.trim() && !sec.description?.trim()) return null;
          return {
            id: sec.id || createSectionId(),
            type: "cta",
            title: (sec.title || "").trim(),
            description: (sec.description || "").trim(),
            primaryText: (sec.primaryText || "").trim(),
            primaryLink: (sec.primaryLink || "").trim(),
            secondaryText: (sec.secondaryText || "").trim(),
            secondaryLink: (sec.secondaryLink || "").trim(),
          };
        }
        if (type === "faq") {
          const intros = (sec.intros || []).map((p) => p.trim()).filter(Boolean);
          const qas = (sec.qas || [])
            .map((qa) => ({ q: (qa.q || "").trim(), a: (qa.a || "").trim() }))
            .filter((qa) => qa.q && qa.a);
          if (qas.length === 0 && intros.length === 0) return null;
          return {
            id: sec.id || createSectionId(),
            type: "faq",
            heading: (sec.heading || "Frequently Asked Questions (FAQs)").trim(),
            intros,
            qas,
          };
        }
        return null;
      })
      .filter(Boolean);

    if (!formData.content.trim() && cleanedSections.length === 0) {
      alert("Please write intro/article content or add at least one section.");
      return;
    }

    const payload = {
      ...formData,
      title: formData.title.trim(),
      slug: (formData.slug || slugify(formData.title)).trim(),
      excerpt: formData.excerpt.trim(),
      author: formData.author.trim(),
      cardImage: (formData.cardImage || "").trim(),
      cardImageAlt: (formData.cardImageAlt || "").trim(),
      coverImage: (formData.coverImage || "").trim(),
      coverImageAlt: (formData.coverImageAlt || "").trim(),
      coverImageCaption: (formData.coverImageCaption || "").trim(),
      keyTakeaways: formData.keyTakeaways.map((k) => k.trim()).filter(Boolean),
      sections: cleanedSections,
      faqs: [],
      metaTitle: formData.metaTitle.trim(),
      metaDescription: formData.metaDescription.trim(),
      metaKeywords: formData.metaKeywords.trim(),
    };

    onSubmit(payload);
  };

  const contentWords = formData.content.trim()
    ? formData.content.trim().split(/\s+/).filter(Boolean).length
    : 0;
  const wordsCount = contentWords + getSectionWordCount(formData.sections);
  const isPublished = formData.status === "published";
  const isUploadingAny = activeUploads > 0;
  const effectiveMetaTitle =
    formData.metaTitle || (formData.title ? `${formData.title} | MQTL Lab` : "");
  const effectiveMetaDesc = formData.metaDescription || formData.excerpt || "";

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-12">
      {/* ── 1. CLEAN STUDIO HEADER BAR ── */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 sm:px-5 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-semibold text-slate-900">
                {isEdit ? "Edit Blog Article" : "Blog Publishing Studio"}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  isPublished
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isPublished ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span>{isPublished ? "Published" : "Draft"}</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {wordsCount} words • {formData.sections.length} section(s)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-400 transition cursor-pointer"
          >
            <option value="published">Status: Published</option>
            <option value="draft">Status: Draft</option>
          </select>

          <button
            type="submit"
            disabled={submitting || isUploadingAny}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fe1f24] hover:bg-red-600 text-white font-semibold text-xs shadow-2xs transition disabled:opacity-50 cursor-pointer"
          >
            {submitting || isUploadingAny ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>
              {isUploadingAny
                ? "Uploading Image..."
                : submitting
                ? "Saving..."
                : isEdit
                ? "Update Article"
                : isPublished
                ? "Publish Article"
                : "Save Draft"}
            </span>
          </button>
        </div>
      </div>

      {/* ── 2. TWO-COLUMN STUDIO GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ── LEFT COLUMN (8 Cols) ── */}
        <div className="lg:col-span-8 space-y-5">
          {/* SECTION 1: HEADLINE, SLUG & EXCERPT */}
          <div
            id="studio-headline"
            className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Headline &amp; Summary</h2>
              <span className="text-xs text-slate-400">Section 1</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Article Headline <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter clear, descriptive blog headline..."
                className="w-full text-lg sm:text-xl font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal border border-slate-200 rounded-lg px-3.5 py-2.5 bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 focus:outline-none transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
              <span className="font-medium text-slate-500">Permalink:</span>
              <span className="text-slate-400">https://mqtlab.com/blog/</span>

              {editingSlug ? (
                <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={(e) => {
                      setAutoSlug(false);
                      handleChange(e);
                    }}
                    className="flex-1 px-2.5 py-1 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setEditingSlug(false)}
                    className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                    title="Confirm slug"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoSlug(true);
                      setFormData((prev) => ({ ...prev, slug: slugify(prev.title) }));
                      setEditingSlug(false);
                    }}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1 rounded-md bg-slate-100 cursor-pointer"
                    title="Auto-generate from title"
                  >
                    Auto
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
                    {formData.slug || "slug-preview"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingSlug(true)}
                    className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                    title="Edit slug"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-700">
                  Lead Summary / Excerpt
                </label>
                <span className="text-xs text-slate-400">
                  {formData.excerpt.length} / 220 chars
                </span>
              </div>
              <textarea
                name="excerpt"
                rows={2}
                value={formData.excerpt}
                onChange={handleChange}
                placeholder="Write a crisp 1-2 sentence overview displayed on blog cards and above the article body..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 transition leading-relaxed"
              />
            </div>
          </div>

          {/* SECTION 2: INTRO CONTENT EDITOR & FULL LIVE PREVIEW */}
          <div
            id="studio-content"
            className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden"
          >
            <div className="border-b border-slate-200 bg-slate-50/70 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setActiveTab("edit")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                    activeTab === "edit"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Write Intro / Free Content
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "preview"
                      ? "bg-white text-[#fe1f24] shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Full Blog Preview</span>
                </button>
              </div>

              {activeTab === "edit" && (
                <div className="flex flex-wrap items-center gap-1 text-slate-600">
                  <button
                    type="button"
                    onClick={() => insertFormatting("\n\n## ", "\n\n", "Heading")}
                    title="Heading 2 (##)"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Heading2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("\n\n### ", "\n\n", "Subheading")}
                    title="Heading 3 (###)"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Heading3 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-slate-300 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertFormatting("**", "**", "bold text")}
                    title="Bold (**text**)"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("*", "*", "italic text")}
                    title="Italic (*text*)"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("[", "](/testing)", "link text")}
                    title="Insert Link"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <LinkIcon className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-slate-300 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertFormatting("\n- ", "", "List item")}
                    title="Bullet List"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("\n1. ", "", "Step one")}
                    title="Numbered List"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <ListOrdered className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertFormatting("\n\n> **Technical Note:** ", "\n\n", "Key observation")
                    }
                    title="Quote Block"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Quote className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertFormatting(
                        "\n\n| Parameter | Test Method | Benchmark |\n|---|---|---|\n| Moisture | Oven Dry | 8% - 12% |\n\n",
                        "",
                        ""
                      )
                    }
                    title="Insert Table"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <TableIcon className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting("\n\n---\n\n", "", "")}
                    title="Divider"
                    className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6">
              {activeTab === "edit" ? (
                <textarea
                  id="content-editor"
                  name="content"
                  rows={7}
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Write opening intro paragraphs here (supports **bold** and [links](url)), or leave blank if using Structured Sections below..."
                  className="w-full text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none resize-y min-h-[160px]"
                />
              ) : (
                <div className="space-y-6">
                  <div className="border-b border-slate-200 pb-4">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-[#fe1f24] border border-red-100 mb-2">
                      {formData.serviceCategory}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {formData.title || "Your Article Headline"}
                    </h2>
                    {(formData.author.trim() || formData.publishedAt) && (
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2 font-medium">
                        {formData.author.trim() && <span>{formData.author.trim()}</span>}
                        {formData.author.trim() && formData.publishedAt && <span>•</span>}
                        {formData.publishedAt && (
                          <span>
                            {new Date(`${formData.publishedAt}T12:00:00Z`).toLocaleDateString(
                              "en-IN",
                              { day: "numeric", month: "long", year: "numeric" }
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {formData.coverImage && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-white">
                      <Image
                        src={formData.coverImage}
                        alt={formData.coverImageAlt || "Cover Preview"}
                        width={1400}
                        height={800}
                        className="w-full h-auto max-h-[520px] object-contain mx-auto block"
                        unoptimized
                      />
                    </div>
                  )}

                  {formData.excerpt && (
                    <div className="p-4 bg-slate-50 border-l-4 border-[#fe1f24] rounded-r-xl text-sm text-slate-700 font-medium">
                      {formData.excerpt}
                    </div>
                  )}

                  {formData.keyTakeaways.length > 0 && (
                    <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-red-400">
                        Key Technical Takeaways
                      </h3>
                      <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-200">
                        {formData.keyTakeaways.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <BlogContentRenderer content={formData.content} compact />

                  <BlogSectionRenderer sections={formData.sections} compact />
                </div>
              )}
            </div>
          </div>

          {/* SECTION 3: SELECTABLE TYPED SECTIONS BUILDER + BULK UPLOAD */}
          <div
            id="studio-sections"
            className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-700" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Page Sections Builder
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Add Text, Bullet List, Numbered List, CTA, or FAQ sections — or bulk-import your article.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowBulkSections((prev) => !prev);
                    setBulkStatusMsg("");
                    setBulkErrorMsg("");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                    showBulkSections
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>{showBulkSections ? "Close Bulk Upload" : "Bulk Upload Sections"}</span>
                </button>

                {formData.sections.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Remove all sections from this editor?")) {
                        setFormData((prev) => ({ ...prev, sections: [] }));
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 text-xs font-medium transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bulk Upload / Import Drawer */}
            {showBulkSections && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900">
                      Bulk Import &amp; Auto-Classify Sections
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Paste plain text, Markdown (<code className="px-1 bg-white rounded">## Heading</code>), or JSON to auto-create sections.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setBulkMode("append")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        bulkMode === "append" ? "bg-slate-900 text-white" : "text-slate-600"
                      }`}
                    >
                      Append
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkMode("replace")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        bulkMode === "replace" ? "bg-[#fe1f24] text-white" : "text-slate-600"
                      }`}
                    >
                      Replace All
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={bulkFileInputRef}
                    type="file"
                    accept=".md,.txt,.json"
                    onChange={handleBulkFileImport}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bulkFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 transition cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-slate-500" />
                    <span>Upload .md / .txt / .json File</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkSectionsText(SAMPLE_BULK_SECTIONS)}
                    className="ml-auto text-xs font-medium text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    Load Example Format
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={bulkSectionsText}
                  onChange={(e) => setBulkSectionsText(e.target.value)}
                  placeholder="Paste your full article or multiple sections here..."
                  className="w-full p-3.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                />

                {bulkStatusMsg && (
                  <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {bulkStatusMsg}
                  </p>
                )}

                {bulkErrorMsg && (
                  <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bulkErrorMsg}</span>
                  </p>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {bulkSectionsText.trim()
                      ? (() => {
                          const preview = parseBulkArticleAndSections(bulkSectionsText);
                          const counts = preview.sections.reduce((acc, s) => {
                            acc[s.type] = (acc[s.type] || 0) + 1;
                            return acc;
                          }, {});
                          const breakdown = Object.entries(counts)
                            .map(([k, v]) => `${v} ${k}`)
                            .join(", ");
                          return `Detected ${preview.sections.length} section(s)${
                            breakdown ? ` (${breakdown})` : ""
                          }${preview.title ? " • Headline" : ""}`;
                        })()
                      : "Paste article or sections above to auto-detect types"}
                  </span>
                  <button
                    type="button"
                    disabled={!bulkSectionsText.trim()}
                    onClick={handleBulkTextImport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#fe1f24] hover:bg-red-600 text-white text-xs font-semibold transition disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Import Sections</span>
                  </button>
                </div>
              </div>
            )}

            {/* Rendered Clean Block Cards */}
            {formData.sections.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50/50">
                <p className="text-xs text-slate-500">
                  No sections added yet. Choose a section type below or use{" "}
                  <strong className="font-medium text-slate-700">Bulk Upload Sections</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.sections.map((sec, idx) => {
                  const secType = sec.type || "text";
                  const blockLabel =
                    secType === "text"
                      ? "Text Block"
                      : secType === "bullet"
                      ? "Bullet List"
                      : secType === "numbered"
                      ? "Numbered List"
                      : secType === "cta"
                      ? "CTA Block"
                      : "FAQs Block";

                  return (
                    <div
                      key={sec.id || idx}
                      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
                    >
                      {/* Clean Block Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                            {blockLabel}
                          </span>
                          <select
                            value={secType}
                            onChange={(e) => handleChangeSectionType(idx, e.target.value)}
                            className="px-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-600 focus:outline-none focus:border-slate-400 cursor-pointer"
                            title="Switch section type"
                          >
                            {SECTION_TYPES.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, 1)}
                            disabled={idx === formData.sections.length - 1}
                            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveSection(idx)}
                            className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 text-xs font-medium text-slate-600 hover:text-red-600 transition cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {/* TYPE 1: TEXT BLOCK */}
                      {secType === "text" && (
                        <div className="space-y-3.5">
                          <input
                            type="text"
                            value={sec.heading || ""}
                            onChange={(e) => handleSectionChange(idx, "heading", e.target.value)}
                            placeholder="Section Heading (H2)"
                            className="w-full text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal border-b border-slate-200 pb-2 focus:border-slate-500 focus:outline-none bg-transparent"
                          />

                          <div className="space-y-2.5">
                            <span className="block text-xs font-medium text-slate-600">
                              Paragraphs
                            </span>
                            {(sec.paragraphs?.length ? sec.paragraphs : [""]).map((para, pIdx) => (
                              <div key={pIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={3}
                                  value={para}
                                  onChange={(e) =>
                                    handleUpdateParaField(idx, "paragraphs", pIdx, e.target.value)
                                  }
                                  placeholder="Write paragraph... (Supports **bold** and [links](url))"
                                  className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                />
                                {(sec.paragraphs || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveParaField(idx, "paragraphs", pIdx)}
                                    className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 mt-1 cursor-pointer"
                                    title="Remove paragraph"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={() => handleAddParaField(idx, "paragraphs")}
                              className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                            >
                              + Add Paragraph
                            </button>
                          </div>
                        </div>
                      )}

                      {/* TYPE 2 & 3: BULLET BLOCK OR NUMBERED BLOCK */}
                      {(secType === "bullet" || secType === "numbered") && (
                        <div className="space-y-4">
                          <input
                            type="text"
                            value={sec.heading || ""}
                            onChange={(e) => handleSectionChange(idx, "heading", e.target.value)}
                            placeholder="Section Heading (H2)"
                            className="w-full text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal border-b border-slate-200 pb-2 focus:border-slate-500 focus:outline-none bg-transparent"
                          />

                          {/* INTRO PARAGRAPHS (BEFORE LIST) */}
                          <div className="space-y-2">
                            <span className="block text-xs font-medium text-slate-600">
                              Intro Paragraphs (Before List)
                            </span>
                            {(sec.intros || []).map((intro, inIdx) => (
                              <div key={inIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={intro}
                                  onChange={(e) =>
                                    handleUpdateParaField(idx, "intros", inIdx, e.target.value)
                                  }
                                  placeholder="Introductory sentence... (Supports **bold** and [links](url))"
                                  className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveParaField(idx, "intros", inIdx)}
                                  className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 mt-1 cursor-pointer"
                                  title="Remove intro paragraph"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleAddParaField(idx, "intros")}
                              className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                            >
                              + Add Intro Paragraph
                            </button>
                          </div>

                          {/* LIST ITEMS & SUBHEADINGS */}
                          <div className="border-l-2 border-slate-200 pl-4 space-y-3.5">
                            <span className="block text-xs font-medium text-slate-600">
                              List Items &amp; Subheadings
                            </span>

                            {(sec.bulletGroups || []).map((group, gIdx) => {
                              const listItems =
                                Array.isArray(group.items) && group.items.length > 0
                                  ? group.items
                                  : [""];

                              return (
                                <div
                                  key={gIdx}
                                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3.5"
                                >
                                  {/* Optional Sub-heading */}
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={group.subheading || ""}
                                      onChange={(e) =>
                                        handleUpdateGroup(idx, gIdx, "subheading", e.target.value)
                                      }
                                      placeholder="Sub-heading (Optional)"
                                      className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                                    />
                                    {(sec.bulletGroups || []).length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveGroup(idx, gIdx)}
                                        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 cursor-pointer"
                                        title="Remove group"
                                      >
                                        ×
                                      </button>
                                    )}
                                  </div>

                                  {/* 2-Column Side-by-Side Sync: Option 1 (One by One) & Option 2 (Add All At Once) */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
                                    {/* OPTION 1: ADD ONE BY ONE (Left — shows 1., 2., 3. or • dots) */}
                                    <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5">
                                      <span className="block text-xs font-medium text-slate-600">
                                        Option 1: Add One By One
                                      </span>

                                      <div className="space-y-2">
                                        {listItems.map((itemVal, iIdx) => (
                                          <div key={iIdx} className="flex items-center gap-2">
                                            <span className="w-5 text-right text-xs font-semibold text-slate-500 shrink-0 select-none">
                                              {secType === "numbered" ? `${iIdx + 1}.` : "•"}
                                            </span>
                                            <input
                                              type="text"
                                              value={itemVal}
                                              onChange={(e) =>
                                                handleUpdatePoint(idx, gIdx, iIdx, e.target.value)
                                              }
                                              placeholder="List item"
                                              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => handleRemovePoint(idx, gIdx, iIdx)}
                                              className="w-7 h-7 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 cursor-pointer"
                                              title="Remove point"
                                            >
                                              ×
                                            </button>
                                          </div>
                                        ))}
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleAddPoint(idx, gIdx)}
                                        className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition pt-1 cursor-pointer"
                                      >
                                        + Add Point
                                      </button>
                                    </div>

                                    {/* OPTION 2: ADD ALL AT ONCE (Right — live syncs to Left in 1., 2., 3. or •) */}
                                    <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5">
                                      <span className="block text-xs font-medium text-slate-600">
                                        Option 2: Add All At Once
                                      </span>
                                      <textarea
                                        rows={Math.max(4, Math.min(10, listItems.length + 1))}
                                        value={(group.items || []).join("\n")}
                                        onChange={(e) =>
                                          handleUpdateGroup(
                                            idx,
                                            gIdx,
                                            "items",
                                            e.target.value
                                              .split("\n")
                                              .map((line) =>
                                                line.replace(/^\s*(?:[-*]|•|\d+\.)\s+/, "")
                                              )
                                          )
                                        }
                                        placeholder="Type or paste points here... Press Enter to go to the next line."
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}

                            <button
                              type="button"
                              onClick={() => handleAddGroup(idx)}
                              className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                            >
                              + Add Sub-heading Group
                            </button>
                          </div>

                          {/* OUTRO PARAGRAPHS (AFTER LIST) */}
                          <div className="space-y-2">
                            {(sec.outros || []).length > 0 && (
                              <span className="block text-xs font-medium text-slate-600">
                                Outro Paragraphs (After List)
                              </span>
                            )}
                            {(sec.outros || []).map((outro, outIdx) => (
                              <div key={outIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={outro}
                                  onChange={(e) =>
                                    handleUpdateParaField(idx, "outros", outIdx, e.target.value)
                                  }
                                  placeholder="Closing sentence after the list... (Supports **bold** and [links](url))"
                                  className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveParaField(idx, "outros", outIdx)}
                                  className="w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 mt-1 cursor-pointer"
                                  title="Remove outro paragraph"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleAddParaField(idx, "outros")}
                              className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                            >
                              + Add Outro Paragraph
                            </button>
                          </div>
                        </div>
                      )}

                      {/* TYPE 4: CTA BLOCK */}
                      {secType === "cta" && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={sec.title || ""}
                            onChange={(e) => handleSectionChange(idx, "title", e.target.value)}
                            placeholder="CTA Headline (e.g. Request a Plywood Test Today)"
                            className="w-full text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal border-b border-slate-200 pb-2 focus:border-slate-500 focus:outline-none bg-transparent"
                          />

                          <textarea
                            rows={2}
                            value={sec.description || ""}
                            onChange={(e) =>
                              handleSectionChange(idx, "description", e.target.value)
                            }
                            placeholder="Short compelling call-to-action message..."
                            className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200 space-y-2">
                              <span className="block text-xs font-medium text-slate-700">
                                Primary Button
                              </span>
                              <input
                                type="text"
                                value={sec.primaryText || ""}
                                onChange={(e) =>
                                  handleSectionChange(idx, "primaryText", e.target.value)
                                }
                                placeholder="Button label (e.g. Request a Test)"
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                              />
                              <input
                                type="text"
                                value={sec.primaryLink || ""}
                                onChange={(e) =>
                                  handleSectionChange(idx, "primaryLink", e.target.value)
                                }
                                placeholder="Link URL (e.g. /contact-us)"
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                              />
                            </div>

                            <div className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200 space-y-2">
                              <span className="block text-xs font-medium text-slate-500">
                                Secondary Button (Optional)
                              </span>
                              <input
                                type="text"
                                value={sec.secondaryText || ""}
                                onChange={(e) =>
                                  handleSectionChange(idx, "secondaryText", e.target.value)
                                }
                                placeholder="Button label (e.g. Plywood Testing)"
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                              />
                              <input
                                type="text"
                                value={sec.secondaryLink || ""}
                                onChange={(e) =>
                                  handleSectionChange(idx, "secondaryLink", e.target.value)
                                }
                                placeholder="Link URL (e.g. /testing/plywood-testing)"
                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* TYPE 5: FAQS BLOCK */}
                      {secType === "faq" && (
                        <div className="space-y-4">
                          <input
                            type="text"
                            value={sec.heading || ""}
                            onChange={(e) => handleSectionChange(idx, "heading", e.target.value)}
                            placeholder="Frequently Asked Questions"
                            className="w-full text-base font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-normal border-b border-slate-200 pb-2 focus:border-slate-500 focus:outline-none bg-transparent"
                          />

                          {/* INTRO PARAGRAPHS (ABOVE FAQS) */}
                          <div className="rounded-lg border border-slate-200 p-3.5 space-y-2 bg-slate-50/50">
                            <span className="block text-xs font-medium text-slate-600">
                              Intro Paragraphs (Above FAQs)
                            </span>
                            {(sec.intros || []).map((intro, inIdx) => (
                              <div key={inIdx} className="flex items-start gap-2">
                                <textarea
                                  rows={2}
                                  value={intro}
                                  onChange={(e) =>
                                    handleUpdateParaField(idx, "intros", inIdx, e.target.value)
                                  }
                                  placeholder="Introductory sentence above FAQs... (Supports **bold** and [links](url))"
                                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveParaField(idx, "intros", inIdx)}
                                  className="w-7 h-7 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-red-600 flex items-center justify-center shrink-0 mt-1 cursor-pointer"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => handleAddParaField(idx, "intros")}
                              className="text-xs font-medium text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                            >
                              + Add Intro Paragraph
                            </button>
                          </div>

                          {/* Left-accented Q&A Cards + Actions + Bulk Paste */}
                          <div className="border-l-2 border-slate-300 pl-4 space-y-3">
                            {(sec.qas || []).map((qa, qIdx) => (
                              <div
                                key={qIdx}
                                className="p-3.5 rounded-lg bg-white border border-slate-200 space-y-2"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-slate-500 shrink-0 select-none">
                                    {qIdx + 1}.
                                  </span>
                                  <input
                                    type="text"
                                    value={qa.q || ""}
                                    onChange={(e) =>
                                      handleUpdateFaqItem(idx, qIdx, "q", e.target.value)
                                    }
                                    onPaste={(e) => {
                                      const pasted = e.clipboardData?.getData("text");
                                      const parsed = parseSingleFaqPaste(pasted);
                                      if (parsed) {
                                        e.preventDefault();
                                        setFormData((prev) => ({
                                          ...prev,
                                          sections: prev.sections.map((s, sI) =>
                                            sI === idx
                                              ? {
                                                  ...s,
                                                  qas: (s.qas || []).map((item, qI) =>
                                                    qI === qIdx
                                                      ? { q: parsed.q, a: parsed.a }
                                                      : item
                                                  ),
                                                }
                                              : s
                                          ),
                                        }));
                                      }
                                    }}
                                    placeholder="Question (Paste here to auto-fill answer!)"
                                    className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-slate-400"
                                  />
                                  {(sec.qas || []).length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveFaqItem(idx, qIdx)}
                                      className="w-7 h-7 rounded-md border border-slate-200 bg-white text-slate-400 hover:text-red-600 hover:border-red-200 flex items-center justify-center shrink-0 cursor-pointer"
                                      title="Remove Q&A"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>

                                <textarea
                                  rows={2}
                                  value={qa.a || ""}
                                  onChange={(e) =>
                                    handleUpdateFaqItem(idx, qIdx, "a", e.target.value)
                                  }
                                  placeholder="Answer (Use **bold** and [link](url))"
                                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                />
                              </div>
                            ))}

                            {/* Action Links Row: + Add Empty Q&A | + Add One FAQ (Paste) | Bulk Import FAQs */}
                            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium">
                              <button
                                type="button"
                                onClick={() => handleAddFaqItem(idx)}
                                className="text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                              >
                                + Add Empty Q&amp;A
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const secKey = sec.id || idx;
                                  setFaqOnePasteOpenBySec((prev) => ({
                                    ...prev,
                                    [secKey]: !prev[secKey],
                                  }));
                                }}
                                className="text-slate-700 hover:text-[#fe1f24] transition cursor-pointer"
                              >
                                + Add One FAQ (Paste)
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const secKey = sec.id || idx;
                                  setFaqBulkOpenBySec((prev) => ({
                                    ...prev,
                                    [secKey]: !(prev[secKey] ?? true),
                                  }));
                                }}
                                className="text-[#fe1f24] hover:text-red-700 transition cursor-pointer"
                              >
                                Bulk Import FAQs
                              </button>
                            </div>

                            {/* Single FAQ Quick Paste Box */}
                            {faqOnePasteOpenBySec[sec.id || idx] && (
                              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                                <span className="block text-xs font-medium text-slate-700">
                                  Paste One Q&amp;A Pair (Line 1 = Question, Rest = Answer)
                                </span>
                                <textarea
                                  rows={3}
                                  value={faqOnePasteTextBySec[sec.id || idx] || ""}
                                  onChange={(e) => {
                                    const secKey = sec.id || idx;
                                    setFaqOnePasteTextBySec((prev) => ({
                                      ...prev,
                                      [secKey]: e.target.value,
                                    }));
                                  }}
                                  placeholder={`1. How many samples are needed?\nSend 3 representative specimens from different sheets.`}
                                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const secKey = sec.id || idx;
                                      const parsed = parseSingleFaqPaste(
                                        faqOnePasteTextBySec[secKey]
                                      );
                                      if (!parsed) return;
                                      setFormData((prev) => ({
                                        ...prev,
                                        sections: prev.sections.map((s, sI) => {
                                          if (sI !== idx) return s;
                                          const existing = (s.qas || []).filter(
                                            (item) => item.q?.trim() || item.a?.trim()
                                          );
                                          return { ...s, qas: [...existing, parsed] };
                                        }),
                                      }));
                                      setFaqOnePasteTextBySec((prev) => ({
                                        ...prev,
                                        [secKey]: "",
                                      }));
                                      setFaqOnePasteOpenBySec((prev) => ({
                                        ...prev,
                                        [secKey]: false,
                                      }));
                                    }}
                                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
                                  >
                                    Add FAQ Card
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Bulk Import Multiple FAQs Box */}
                            {(faqBulkOpenBySec[sec.id || idx] ?? true) && (
                              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                                <span className="block text-xs font-medium text-slate-700">
                                  Bulk Paste: Add Multiple FAQs At Once
                                </span>
                                <textarea
                                  rows={4}
                                  value={faqBulkTextBySec[sec.id || idx] || ""}
                                  onChange={(e) => {
                                    const secKey = sec.id || idx;
                                    setFaqBulkTextBySec((prev) => ({
                                      ...prev,
                                      [secKey]: e.target.value,
                                    }));
                                  }}
                                  placeholder={`Paste your content here. Leave an empty line to separate FAQs...\n\n1. First Question?\nFirst answer here...\n\n2. Second Question?\nSecond answer here...`}
                                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs text-slate-500">
                                    {(faqBulkTextBySec[sec.id || idx] || "").trim()
                                      ? `Detected ${
                                          parseFaqLines(
                                            (faqBulkTextBySec[sec.id || idx] || "").split("\n")
                                          ).length
                                        } FAQ(s)`
                                      : "Supports numbered (1. Q?), Q:/A:, or Question? + Answer"}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!(faqBulkTextBySec[sec.id || idx] || "").trim()}
                                    onClick={() => {
                                      const secKey = sec.id || idx;
                                      const parsedList = parseFaqLines(
                                        (faqBulkTextBySec[secKey] || "").split("\n")
                                      );
                                      if (parsedList.length === 0) {
                                        alert(
                                          "Could not detect FAQs. Ensure each question ends with '?' or starts with '1.' / 'Q:' followed by the answer."
                                        );
                                        return;
                                      }
                                      setFormData((prev) => ({
                                        ...prev,
                                        sections: prev.sections.map((s, sI) => {
                                          if (sI !== idx) return s;
                                          const existing = (s.qas || []).filter(
                                            (item) => item.q?.trim() || item.a?.trim()
                                          );
                                          return { ...s, qas: [...existing, ...parsedList] };
                                        }),
                                      }));
                                      setFaqBulkTextBySec((prev) => ({ ...prev, [secKey]: "" }));
                                    }}
                                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition disabled:opacity-40 cursor-pointer"
                                  >
                                    Import All FAQs
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* 5 Selectable Section-Type Picker (always stays below sections) */}
            <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-600 mr-1">
                {formData.sections.length > 0 ? "Add Next Section:" : "Add Section:"}
              </span>
              {SECTION_TYPES.map((st) => {
                const TypeIcon = st.icon;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleAddSection(st.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-900 hover:text-white border border-slate-200 text-slate-700 text-xs font-medium transition cursor-pointer"
                  >
                    <TypeIcon className="w-3.5 h-3.5 text-[#fe1f24]" />
                    <span>+ {st.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 4: KEY TAKEAWAYS */}
          <div
            id="studio-takeaways"
            className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-2xs space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-slate-700" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Key Technical Takeaways (Optional)
                </h2>
              </div>
              <span className="text-xs text-slate-400">Section 4</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={takeawayInput}
                onChange={(e) => setTakeawayInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTakeaway();
                  }
                }}
                placeholder="Add a key highlight / takeaway point and press Enter..."
                className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
              <button
                type="button"
                onClick={handleAddTakeaway}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-800 shrink-0 cursor-pointer"
              >
                Add Point
              </button>
            </div>

            {formData.keyTakeaways.length > 0 && (
              <ul className="space-y-1.5">
                {formData.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700"
                  >
                    <span>• {point}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTakeaway(idx)}
                      className="text-slate-400 hover:text-red-500 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN: CARD IMAGE, INSIDE IMAGE, PUBLISHING & SEO METADATA (4 Cols) ── */}
        <div className="lg:col-span-4 space-y-5">
          {/* CARD A1: BLOG CARD THUMBNAIL IMAGE (FOR /blog 4-IN-ROW LISTING) */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-2">
            <FirebaseImageUploader
              label="Blog Card Image (Listing)"
              folder="blogs/cards"
              compact
              imageUrl={formData.cardImage}
              altText={formData.cardImageAlt}
              onChangeUrl={(val) => setFormData((prev) => ({ ...prev, cardImage: val }))}
              onChangeAlt={(val) => setFormData((prev) => ({ ...prev, cardImageAlt: val }))}
              onUploadingChange={handleUploadingDelta}
            />
            <p className="text-xs text-slate-400">
              Shown on the 4-column blog listing cards.
            </p>
          </div>

          {/* CARD A2: BLOG INSIDE HERO IMAGE (SHOWN INSIDE ARTICLE PAGE) */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-2">
            <FirebaseImageUploader
              label="Blog Inside Image (Article Banner)"
              folder="blogs/covers"
              showCaption
              imageUrl={formData.coverImage}
              altText={formData.coverImageAlt}
              caption={formData.coverImageCaption}
              onChangeUrl={(val) => setFormData((prev) => ({ ...prev, coverImage: val }))}
              onChangeAlt={(val) => setFormData((prev) => ({ ...prev, coverImageAlt: val }))}
              onChangeCaption={(val) =>
                setFormData((prev) => ({ ...prev, coverImageCaption: val }))
              }
              onUploadingChange={handleUploadingDelta}
            />
            <p className="text-xs text-slate-400">
              Shown at the top inside the full blog article page.
            </p>
          </div>

          {/* CARD B: CATEGORY, AUTHOR, DATE & PUBLISHING */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
              <Sparkles className="w-4 h-4 text-slate-600" />
              <span>Publishing &amp; Attribution</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Testing Discipline <span className="text-red-500">*</span>
              </label>
              <select
                name="serviceCategory"
                value={formData.serviceCategory}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-slate-400"
              >
                {TESTING_SERVICES_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Author Name <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  placeholder="Enter author name"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700">
                  Publish Date <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                {formData.publishedAt && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, publishedAt: "" }))}
                    className="text-xs font-medium text-red-500 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  name="publishedAt"
                  value={formData.publishedAt}
                  onChange={handleChange}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Read Time
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Clock className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="readTime"
                  value={formData.readTime}
                  onChange={(e) => {
                    setAutoReadTime(false);
                    handleChange(e);
                  }}
                  placeholder="e.g. 5 min read"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-slate-800 block">Featured Article</span>
                <span className="text-xs text-slate-400 block">
                  Highlight in knowledge hub
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-10 h-5.5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-[#fe1f24]" />
              </label>
            </div>
          </div>

          {/* CARD C: SEO & METADATA (UP TO META KEYWORDS) */}
          <div
            id="studio-seo"
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs space-y-3.5"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2.5">
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>SEO &amp; Metadata</span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
              <div className="text-xs text-slate-500 truncate">
                {`https://mqtlab.com/blog/${formData.slug || "your-slug"}`}
              </div>
              <div className="font-semibold text-blue-700 line-clamp-1 text-sm">
                {effectiveMetaTitle || "Article Meta Title Preview"}
              </div>
              <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {effectiveMetaDesc ||
                  "Meta description snippet displayed in Google Search results."}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700">
                  Meta Title
                </label>
                <span
                  className={`text-xs ${
                    effectiveMetaTitle.length > 60 ? "text-amber-600" : "text-slate-400"
                  }`}
                >
                  {effectiveMetaTitle.length} / 60
                </span>
              </div>
              <input
                type="text"
                name="metaTitle"
                value={formData.metaTitle}
                onChange={handleChange}
                placeholder="Custom SEO title (defaults to title)"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-700">
                  Meta Description
                </label>
                <span
                  className={`text-xs ${
                    effectiveMetaDesc.length > 160 ? "text-amber-600" : "text-slate-400"
                  }`}
                >
                  {effectiveMetaDesc.length} / 160
                </span>
              </div>
              <textarea
                name="metaDescription"
                rows={2}
                value={formData.metaDescription}
                onChange={handleChange}
                placeholder="Search snippet summary (120-160 characters)..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Meta Keywords <span className="text-slate-400 font-normal">(Comma-separated)</span>
              </label>
              <input
                type="text"
                name="metaKeywords"
                value={formData.metaKeywords}
                onChange={handleChange}
                placeholder="e.g. plywood testing, MQTL Noida"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Save / Publish Footer Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          Ready to save? {wordsCount} words across {formData.sections.length} section(s).
        </span>
        <div className="flex items-center gap-2.5">
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-400 transition cursor-pointer"
          >
            <option value="published">Status: Published</option>
            <option value="draft">Status: Draft</option>
          </select>

          <button
            type="submit"
            disabled={submitting || isUploadingAny}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#fe1f24] hover:bg-red-600 text-white font-semibold text-xs shadow-2xs transition disabled:opacity-50 cursor-pointer"
          >
            {submitting || isUploadingAny ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>
              {isUploadingAny
                ? "Uploading Image..."
                : submitting
                ? "Saving..."
                : isEdit
                ? "Update Article"
                : isPublished
                ? "Publish Article"
                : "Save Draft"}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
