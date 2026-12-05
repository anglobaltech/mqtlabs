import { db } from "@/lib/firebase";
import { slugify } from "@/lib/blogCategories";
import { collection, getDocs, query, where } from "firebase/firestore";

/**
 * Ensures a blog slug is clean and unique across the `blogs` collection.
 * Appends `-2`, `-3`, etc. if another document already uses the base slug.
 */
export async function ensureUniqueBlogSlug(rawSlug, titleFallback = "", excludeDocId = null) {
  const base = slugify(rawSlug || titleFallback || "article") || `article-${Date.now()}`;
  const blogsRef = collection(db, "blogs");

  let candidate = base;
  let counter = 2;

  while (true) {
    const q = query(blogsRef, where("slug", "==", candidate));
    const snapshot = await getDocs(q);
    const conflict = snapshot.docs.some((d) => d.id !== excludeDocId);
    if (!conflict) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}
