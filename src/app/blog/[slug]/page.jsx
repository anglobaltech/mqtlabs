import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where, limit } from "firebase/firestore";
import { getCategoryById } from "@/lib/blogCategories";
import BlogContentRenderer, { renderInlineMarkdown } from "@/components/blog/BlogContentRenderer";
import BlogSectionRenderer from "@/components/blog/BlogSectionRenderer";
import {
  ChevronRight,
  ChevronDown,
  Calendar,
  User,
  ArrowLeft,
  Phone,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

function parseBlogDate(val) {
  if (!val) return null;
  if (typeof val?.toDate === "function") return val.toDate();
  if (typeof val?.seconds === "number") return new Date(val.seconds * 1000);
  if (typeof val === "string" && val.trim()) {
    const raw = val.trim();
    const d = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

async function getBlogPost(slug) {
  try {
    const blogsRef = collection(db, "blogs");
    const q = query(
      blogsRef,
      where("slug", "==", slug),
      where("status", "==", "published"),
      limit(1)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
  } catch {
    // Fallback gracefully
  }

  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await getBlogPost(slug);

  if (!blog) {
    return {
      title: "Article Not Found | MQTL Laboratory",
    };
  }

  const resolvedTitle = blog.metaTitle
    ? { absolute: blog.metaTitle }
    : blog.title;
  const shareTitle = blog.metaTitle || `${blog.title} | Minu Quality Testing Laboratories`;
  const description =
    blog.metaDescription ||
    blog.excerpt ||
    "Authoritative testing protocols and material evaluation from Minu Quality Testing Laboratories Private Limited, Sector 155 Noida.";
  const ogTitle = blog.ogTitle || shareTitle;
  const ogDescription = blog.ogDescription || description;
  const shareImage = blog.ogImage || blog.coverImage || blog.cardImage || "https://mqtlab.com/hero-lab.jpg";
  const canonical = blog.canonicalUrl || `https://mqtlab.com/blog/${slug}`;
  const keywordsList = [
    ...(typeof blog.metaKeywords === "string"
      ? blog.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : []),
    ...(Array.isArray(blog.tags) ? blog.tags : []),
  ];

  return {
    title: resolvedTitle,
    description,
    ...(keywordsList.length > 0 ? { keywords: Array.from(new Set(keywordsList)) } : {}),
    alternates: {
      canonical,
    },
    ...(blog.noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-video-preview": -1,
              "max-image-preview": "large",
              "max-snippet": -1,
            },
          },
        }),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: "MQT Lab",
      locale: "en_IN",
      type: "article",
      publishedTime: parseBlogDate(blog.publishedAt)?.toISOString(),
      modifiedTime: parseBlogDate(blog.updatedAt || blog.publishedAt)?.toISOString(),
      authors: [blog.author || "Minu Quality Testing Laboratories Private Limited"],
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: blog.coverImageAlt || blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [shareImage],
    },
  };
}

export default async function SingleBlogPage({ params }) {
  const { slug } = await params;
  const blog = await getBlogPost(slug);

  if (!blog) {
    notFound();
  }

  const category = getCategoryById(blog.serviceSlug);
  const authorName = (blog.author || "").trim();
  const publishedDateObj = parseBlogDate(blog.publishedAt);
  const modifiedDateObj = parseBlogDate(blog.updatedAt || blog.publishedAt);
  const formattedDate = publishedDateObj
    ? publishedDateObj.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const validSections = Array.isArray(blog.sections)
    ? blog.sections.filter((s) => Boolean(s))
    : [];
  const validTakeaways = Array.isArray(blog.keyTakeaways)
    ? blog.keyTakeaways.filter(Boolean)
    : [];
  const validFaqs = Array.isArray(blog.faqs)
    ? blog.faqs.filter((f) => f && f.question && f.answer)
    : [];
  const sectionFaqItems = validSections
    .filter((s) => s.type === "faq" && Array.isArray(s.qas))
    .flatMap((s) =>
      s.qas
        .filter((qa) => qa && qa.q?.trim() && qa.a?.trim())
        .map((qa) => ({ question: qa.q.trim(), answer: qa.a.trim() }))
    );
  const allSchemaFaqs = [...sectionFaqItems, ...validFaqs];

  const blogSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.excerpt || blog.metaDescription || blog.title,
        articleSection: blog.serviceCategory || "Material Testing",
        inLanguage: "en-IN",
        image: blog.ogImage || blog.coverImage || blog.cardImage || "https://mqtlab.com/hero-lab.jpg",
        author: authorName
          ? {
              "@type": "Person",
              name: authorName,
            }
          : {
              "@type": "Organization",
              name: "Minu Quality Testing Laboratories Private Limited",
              url: "https://mqtlab.com",
            },
        publisher: {
          "@type": "Organization",
          name: "Minu Quality Testing Laboratories Private Limited",
          logo: {
            "@type": "ImageObject",
            url: "https://mqtlab.com/mqtl-logo.png",
          },
        },
        datePublished: publishedDateObj ? publishedDateObj.toISOString() : undefined,
        dateModified: modifiedDateObj ? modifiedDateObj.toISOString() : undefined,
        keywords: blog.metaKeywords || (Array.isArray(blog.tags) ? blog.tags.join(", ") : undefined),
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": blog.canonicalUrl || `https://mqtlab.com/blog/${blog.slug}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://mqtlab.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Blog",
            item: "https://mqtlab.com/blog",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: blog.title,
            item: `https://mqtlab.com/blog/${blog.slug}`,
          },
        ],
      },
      ...(allSchemaFaqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: allSchemaFaqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="bg-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />

      {/* ── 1. HEADER & BREADCRUMB ── */}
      <section className="bg-gradient-to-b from-[#06182c] via-[#09223c] to-[#0c2b4c] text-white pt-12 pb-16 relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          {/* Service Category Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{blog.serviceCategory}</span>
          </div>

          {/* Main Title */}
          <h1
            className={`text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-snug ${
              authorName || formattedDate ? "mb-5" : "mb-0"
            }`}
          >
            {blog.title}
          </h1>

          {/* Optional Author & Date Row */}
          {(authorName || formattedDate) && (
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-slate-300 pt-4 border-t border-white/10">
              {authorName && (
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-red-400" />
                  <span className="font-semibold text-white">{authorName}</span>
                </div>
              )}

              {formattedDate && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formattedDate}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── 2. FEATURED COVER IMAGE ── */}
      {blog.coverImage && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 -mt-8 relative z-20">
          <div className="relative w-full rounded-3xl overflow-hidden border border-slate-200 shadow-2xl bg-white">
            <Image
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              width={1600}
              height={900}
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
              className="w-full h-auto block"
              unoptimized
            />
          </div>
        </section>
      )}

      {/* ── 3. ARTICLE CONTENT BODY ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12">
        {/* Lead Excerpt */}
        {blog.excerpt && (
          <div className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed mb-8 p-6 bg-slate-50 border-l-4 border-[#fe1f24] rounded-r-2xl">
            {renderInlineMarkdown(blog.excerpt, "excerpt")}
          </div>
        )}

        {/* Key Takeaways Box */}
        {validTakeaways.length > 0 && (
          <div className="mb-10 rounded-2xl bg-gradient-to-br from-[#06182c] to-[#0c2b4c] text-white p-6 sm:p-7 shadow-md">
            <h2 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-3">
              Key Technical Takeaways
            </h2>
            <ul className="space-y-2">
              {validTakeaways.map((point, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-100 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Main Formatted Content */}
        {blog.content && <BlogContentRenderer content={blog.content} />}

        {/* Structured Sections (Text / Bullet / Numbered / CTA / FAQ) */}
        {validSections.length > 0 && (
          <div className={blog.content ? "mt-10" : ""}>
            <BlogSectionRenderer sections={validSections} />
          </div>
        )}

        {/* Article FAQs Accordion */}
        {validFaqs.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#fe1f24]" />
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="space-y-3">
              {validFaqs.map((faq, idx) => (
                <details
                  key={idx}
                  open
                  className="group bg-slate-50/80 rounded-xl overflow-hidden hover:bg-slate-100/70 transition-colors"
                >
                  <summary className="flex items-center justify-between px-5 pt-4 pb-2 cursor-pointer list-none font-bold text-slate-900 text-sm sm:text-base select-none">
                    <span className="flex items-start gap-3 pr-3">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-red-50 text-[#fe1f24] text-xs font-bold shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{faq.question}</span>
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400 group-open:text-[#fe1f24] group-open:rotate-180 transition-transform shrink-0" />
                  </summary>
                  <div className="px-5 pb-4 pl-14 text-slate-600 text-sm leading-relaxed">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2.5">
              Testing Keywords &amp; Standards
            </span>
            <div className="flex flex-wrap gap-2">
              {blog.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── 4. RELATED TESTING SERVICE CALLOUT BANNER ── */}
        <div className="mt-12 bg-gradient-to-br from-[#06182c] via-[#09223c] to-[#0c2b4c] text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">
              Laboratory Service Facility
            </span>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight mt-1 mb-2">
              Need Professional {blog.serviceCategory}?
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-3xl mb-6">
              Minu Quality Testing Laboratories operates an independent testing facility in Sector 155, Noida.
              We provide verified physical, mechanical, and chemical evaluations with prompt digital report delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-red-500/20 transition"
              >
                <span>Request Testing Consultation</span>
              </Link>

              <a
                href="tel:+919971234474"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/15 transition"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>+91 99712 34474</span>
              </a>

              <Link
                href={category.serviceUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition"
              >
                <span>Explore {blog.serviceCategory}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-10 flex items-center justify-between text-xs text-slate-500">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-bold text-slate-800 hover:text-[#fe1f24] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Testing Articles</span>
          </Link>
          <span className="font-mono">Minu Quality Testing Laboratories</span>
        </div>
      </section>
    </main>
  );
}
