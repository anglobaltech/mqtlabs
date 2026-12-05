import { NextResponse } from "next/server";
import { getAuthenticatedUser, canPublishBlogs } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { ensureUniqueBlogSlug } from "@/lib/blogSlugServer";
import { collection, getDocs, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";

/**
 * GET /api/admin/blogs
 * Returns all blogs directly from the Firestore `blogs` collection.
 */
export async function GET(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    try {
      const blogsRef = collection(db, "blogs");
      const snapshot = await getDocs(blogsRef);
      const blogs = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
          publishedAt: data.publishedAt?.toDate
            ? data.publishedAt.toDate().toISOString()
            : typeof data.publishedAt === "string"
            ? data.publishedAt
            : null,
        };
      });

      blogs.sort((a, b) => {
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return timeB - timeA;
      });

      return NextResponse.json({ success: true, blogs, isFallback: false });
    } catch (firestoreError) {
      return NextResponse.json({
        success: false,
        blogs: [],
        permissionDenied: true,
        message: "Firestore permission denied: " + firestoreError.message,
      });
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, blogs: [], message: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/blogs
 * Creates a new blog document in Firestore
 */
export async function POST(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    if (!canPublishBlogs(sessionUser.role)) {
      return NextResponse.json({ success: false, message: "Permission denied" }, { status: 403 });
    }

    const blogData = await req.json();

    try {
      let publishedAtValue = null;
      if (typeof blogData.publishedAt === "string" && blogData.publishedAt.trim()) {
        const raw = blogData.publishedAt.trim();
        const parsed = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
        if (!Number.isNaN(parsed.getTime())) {
          publishedAtValue = Timestamp.fromDate(parsed);
        }
      }

      const uniqueSlug = await ensureUniqueBlogSlug(blogData.slug, blogData.title);

      const blogsRef = collection(db, "blogs");
      const docRef = await addDoc(blogsRef, {
        ...blogData,
        slug: uniqueSlug,
        author: (blogData.author || "").trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        publishedAt: publishedAtValue,
        authorId: sessionUser.userId,
      });

      return NextResponse.json({
        success: true,
        message: "Article published successfully",
        id: docRef.id,
      });
    } catch (firestoreError) {
      console.warn("Firestore save error:", firestoreError.message);
      return NextResponse.json(
        {
          success: false,
          permissionDenied: true,
          message:
            "Firebase Firestore permission denied. Please publish Firestore security rules in Firebase Console.",
        },
        { status: 403 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to create blog: " + error.message },
      { status: 500 }
    );
  }
}
