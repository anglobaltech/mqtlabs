import { NextResponse } from "next/server";
import { getAuthenticatedUser, canPublishBlogs, canDeleteBlogs } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { ensureUniqueBlogSlug } from "@/lib/blogSlugServer";
import { doc, getDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp } from "firebase/firestore";

/**
 * GET /api/admin/blogs/[id]
 */
export async function GET(req, { params }) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    try {
      const docRef = doc(db, "blogs", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        return NextResponse.json({
          success: true,
          blog: {
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
            publishedAt: data.publishedAt?.toDate
              ? data.publishedAt.toDate().toISOString()
              : typeof data.publishedAt === "string"
              ? data.publishedAt
              : null,
          },
        });
      }
    } catch (e) {
      console.warn("Firestore getDoc error:", e.message);
    }

    return NextResponse.json({ success: false, message: "Blog not found" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

/**
 * PUT /api/admin/blogs/[id]
 */
export async function PUT(req, { params }) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    if (!canPublishBlogs(sessionUser.role)) {
      return NextResponse.json({ success: false, message: "Permission denied" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();

    try {
      const docRef = doc(db, "blogs", id);
      const updatePayload = {
        ...body,
        updatedAt: serverTimestamp(),
      };

      if ("slug" in body || "title" in body) {
        updatePayload.slug = await ensureUniqueBlogSlug(body.slug, body.title, id);
      }

      if ("author" in body) {
        updatePayload.author = (body.author || "").trim();
      }

      if ("publishedAt" in body) {
        if (typeof body.publishedAt === "string" && body.publishedAt.trim()) {
          const raw = body.publishedAt.trim();
          const parsed = new Date(raw.length === 10 ? `${raw}T12:00:00Z` : raw);
          updatePayload.publishedAt = !Number.isNaN(parsed.getTime())
            ? Timestamp.fromDate(parsed)
            : null;
        } else {
          updatePayload.publishedAt = null;
        }
      }

      await updateDoc(docRef, updatePayload);

      return NextResponse.json({ success: true, message: "Article updated successfully" });
    } catch (firestoreError) {
      return NextResponse.json(
        {
          success: false,
          permissionDenied: true,
          message: "Firestore permissions error while saving changes.",
        },
        { status: 403 }
      );
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/blogs/[id]
 */
export async function DELETE(req, { params }) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    if (!canDeleteBlogs(sessionUser.role)) {
      return NextResponse.json(
        { success: false, message: "Permission denied: Only Admins can delete articles" },
        { status: 403 }
      );
    }

    const { id } = await params;

    try {
      const docRef = doc(db, "blogs", id);
      await deleteDoc(docRef);
      return NextResponse.json({ success: true, message: "Article deleted successfully" });
    } catch (firestoreError) {
      return NextResponse.json(
        { success: false, message: "Firestore permission error: " + firestoreError.message },
        { status: 403 }
      );
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
