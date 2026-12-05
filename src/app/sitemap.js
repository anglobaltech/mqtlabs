import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

export const dynamic = "force-dynamic";

const BASE_URL = "https://mqtlab.com";

function toDateOrNow(val) {
  if (!val) return new Date();
  if (typeof val?.toDate === "function") return val.toDate();
  if (typeof val?.seconds === "number") return new Date(val.seconds * 1000);
  if (typeof val === "string" && val.trim()) {
    const raw = val.trim();
    const d = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

export default async function sitemap() {
  const now = new Date();

  const staticRoutes = [
    { url: `${BASE_URL}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${BASE_URL}/testing`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/contact-us`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/testing/wood-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/plywood-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/water-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/water-testing/ph-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/water-testing/tds-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/furniture-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/cement-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/soil-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/hinges-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/aggregates-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/testing/concrete-paver-block-testing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/privacy-policy`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE_URL}/terms-and-conditions`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
  ];

  let blogRoutes = [];
  try {
    const q = query(collection(db, "blogs"), where("status", "==", "published"));
    const snapshot = await getDocs(q);

    blogRoutes = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        if (!data.slug || data.noIndex) return null;
        return {
          url: `${BASE_URL}/blog/${data.slug}`,
          lastModified: toDateOrNow(data.updatedAt || data.publishedAt || data.createdAt),
          changeFrequency: "weekly",
          priority: 0.85,
        };
      })
      .filter(Boolean);
  } catch {
    blogRoutes = [];
  }

  return [...staticRoutes, ...blogRoutes];
}
