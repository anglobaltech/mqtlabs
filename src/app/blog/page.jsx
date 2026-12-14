import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { TESTING_SERVICES_CATEGORIES } from "@/lib/blogCategories";
import {
  Sparkles,
  Calendar,
  ArrowRight,
  FileText,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Material Testing Articles & Technical Insights",
  description:
    "Explore authoritative laboratory guides on wood, plywood, water potability, soil bearing capacity, cement, and architectural hardware testing from MQTL.",
  keywords: [
    "Material Testing Blog",
    "Plywood Testing Guide",
    "Wood Moisture Testing Articles",
    "Water Quality Testing Blog",
    "Construction Material Testing Noida",
    "MQTL Knowledge Hub",
  ],
  alternates: {
    canonical: "https://mqtlab.com/blog",
  },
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
  openGraph: {
    title: "Material Testing Articles & Quality Insights | MQTL Lab",
    description:
      "Expert testing methodology, durability evaluations, and quality standards insights from Minu Quality Testing Laboratories.",
    url: "https://mqtlab.com/blog",
    siteName: "MQT Lab",
    images: [
      {
        url: "/hero-lab.jpg",
        width: 1200,
        height: 630,
        alt: "MQTL Technical Testing Knowledge Hub",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Material Testing Articles & Quality Insights | MQTL Lab",
    description:
      "Technical testing guides for wood, plywood, water, soil, cement & hardware from MQTL Noida.",
    images: ["/hero-lab.jpg"],
  },
};

function buildBlogListSchema(blogs) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": "https://mqtlab.com/blog#blog",
        url: "https://mqtlab.com/blog",
        name: "MQTL Laboratory Testing Insights",
        description:
          "Technical testing guides and material quality standards publications by Minu Quality Testing Laboratories Private Limited.",
        publisher: {
          "@type": "Organization",
          name: "Minu Quality Testing Laboratories Private Limited",
          logo: {
            "@type": "ImageObject",
            url: "https://mqtlab.com/mqtl-logo.png",
          },
        },
        blogPost: blogs.slice(0, 20).map((b) => {
          const pubMs = getTimestampMs(b.publishedAt);
          return {
            "@type": "BlogPosting",
            headline: b.title,
            url: `https://mqtlab.com/blog/${b.slug}`,
            image: b.cardImage || b.coverImage || "https://mqtlab.com/hero-lab.jpg",
            datePublished: pubMs > 0 ? new Date(pubMs).toISOString() : undefined,
          };
        }),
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
        ],
      },
    ],
  };
}

function formatListingDate(val, style = "short") {
  if (!val) return null;
  let d = null;
  if (typeof val?.toDate === "function") d = val.toDate();
  else if (typeof val?.seconds === "number") d = new Date(val.seconds * 1000);
  else if (typeof val === "string" && val.trim()) {
    const raw = val.trim();
    d = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
  }
  if (!d || Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", {
    month: style,
    day: "numeric",
    year: "numeric",
  });
}

function getTimestampMs(val) {
  if (!val) return 0;
  if (typeof val?.toDate === "function") return val.toDate().getTime();
  if (typeof val?.seconds === "number") return val.seconds * 1000;
  if (typeof val === "string" && val.trim()) {
    const raw = val.trim();
    const d = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
    return Number.isNaN(d.getTime()) ? 0 : d.getTime();
  }
  return 0;
}

async function getPublishedBlogs() {
  try {
    const blogsRef = collection(db, "blogs");
    const q = query(blogsRef, where("status", "==", "published"));
    const snapshot = await getDocs(q);

    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    list.sort((a, b) => {
      const createdA = getTimestampMs(a.createdAt);
      const createdB = getTimestampMs(b.createdAt);
      const primaryA = getTimestampMs(a.publishedAt) || createdA;
      const primaryB = getTimestampMs(b.publishedAt) || createdB;
      if (primaryB !== primaryA) return primaryB - primaryA;
      return createdB - createdA;
    });
    return list;
  } catch {
    return [];
  }
}

const SHORT_CATEGORY_LABELS = {
  "wood-testing": "Wood & Timber",
  "plywood-testing": "Plywood & Panels",
  "water-testing": "Water Quality",
  "furniture-testing": "Furniture",
  "cement-testing": "Cement & Mortar",
  "soil-testing": "Soil Testing",
  "hinges-testing": "Hinges & Hardware",
  "aggregates-testing": "Aggregates",
  "concrete-paver-block-testing": "Paver Blocks",
  "general-testing": "All Testing",
};

export default async function BlogIndexPage() {
  const blogs = await getPublishedBlogs();
  const blogListSchema = buildBlogListSchema(blogs);

  return (
    <main className="bg-slate-50 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema) }}
      />

      {/* ── 1. HERO SECTION ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#06182c] via-[#09223c] to-[#0c2b4c] text-white py-10 sm:py-14">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5 text-red-400" />
            <span>Material Testing Knowledge Hub</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-5xl mb-3">
            Technical Insights &amp;{" "}
            <span className="text-[#fe1f24]">Testing Protocols</span>
          </h1>

          <div className="flex items-center gap-1.5 mb-4">
            <div className="w-14 h-1.5 bg-gradient-to-r from-[#fe1f24] to-red-500 rounded-full" />
            <div className="w-3 h-1.5 bg-[#fe1f24]/50 rounded-full" />
            <div className="w-1.5 h-1.5 bg-[#fe1f24]/30 rounded-full" />
          </div>

          <p className="text-slate-200 text-sm sm:text-base max-w-5xl leading-relaxed">
            In-depth guides on wood endurance, plywood adhesive bonding, water chemistry,
            geotechnical soil bearing capacity, concrete paver blocks, and hardware durability
            from our Sector 155, Noida laboratory.
          </p>
        </div>
      </section>

      {/* ── 2. SERVICE CATEGORIES TAB BAR ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-5">
        <div className="bg-white border border-slate-200 rounded-xl p-1.5 shadow-2xs flex items-center gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <Link
            href="/blog"
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#06182c] text-white shrink-0 whitespace-nowrap"
          >
            All Articles ({blogs.length})
          </Link>
          {TESTING_SERVICES_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.serviceUrl}
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shrink-0 whitespace-nowrap"
            >
              {SHORT_CATEGORY_LABELS[cat.id] || cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. ARTICLES GRID (4 IN A ROW) ── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-20">
        {blogs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">Publishing in Progress</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Our technical team is curating laboratory testing articles. Check back shortly or log in to the admin console to publish the first article.
            </p>
            <Link
              href="/admin/login"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#06182c] hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider transition"
            >
              Admin Publishing Console →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {blogs.map((blog) => {
              const cardImg = blog.cardImage || blog.coverImage;
              const cardAlt = blog.cardImageAlt || blog.coverImageAlt || blog.title;
              return (
              <article
                key={blog.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"
              >
                {/* Card Image Container */}
                <Link
                  href={`/blog/${blog.slug}`}
                  className="relative w-full bg-white border-b border-slate-100 overflow-hidden block"
                >
                  {cardImg ? (
                    <Image
                      src={cardImg}
                      alt={cardAlt}
                      width={800}
                      height={500}
                      className="w-full h-auto block group-hover:scale-[1.02] transition duration-500"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full aspect-[16/10] flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-white">
                      <FileText className="w-10 h-10 text-red-500/70" />
                    </div>
                  )}
                </Link>

                {/* Content Box */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {blog.serviceCategory || "Testing"}
                      </span>
                      {formatListingDate(blog.publishedAt) && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{formatListingDate(blog.publishedAt)}</span>
                        </div>
                      )}
                    </div>

                    <Link href={`/blog/${blog.slug}`}>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-[#fe1f24] transition line-clamp-2 leading-snug">
                        {blog.title}
                      </h3>
                    </Link>

                    <p className="text-slate-500 text-xs mt-2 line-clamp-3 leading-relaxed">
                      {blog.excerpt ||
                        blog.content?.substring(0, 140).replace(/[#*`]/g, "") + "..."}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    {blog.author?.trim() ? (
                      <span className="text-[11px] font-semibold text-slate-600 truncate max-w-[130px]">
                        {blog.author.trim()}
                      </span>
                    ) : (
                      <span />
                    )}

                    <Link
                      href={`/blog/${blog.slug}`}
                      className="text-xs font-bold text-[#fe1f24] hover:text-red-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition shrink-0"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
