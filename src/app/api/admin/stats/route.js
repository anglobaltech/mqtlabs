import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";

export async function GET(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Parallel fetch collections
    const [blogsSnap, usersSnap1, usersSnap2, enquiriesSnap] = await Promise.all([
      getDocs(collection(db, "blogs")).catch(() => ({ size: 0, docs: [] })),
      getDocs(collection(db, "users")).catch(() => ({ size: 0, docs: [] })),
      getDocs(collection(db, "users ")).catch(() => ({ size: 0, docs: [] })),
      getDocs(collection(db, "enquiries")).catch(() => ({ size: 0, docs: [] })),
    ]);

    const uniqueUserIds = new Set();
    [...(usersSnap1.docs || []), ...(usersSnap2.docs || [])].forEach((d) => uniqueUserIds.add(d.id));

    let publishedCount = 0;
    let draftCount = 0;

    blogsSnap.docs?.forEach((doc) => {
      const data = doc.data();
      if (data.status === "published") publishedCount++;
      else draftCount++;
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalBlogs: blogsSnap.size || 0,
        publishedBlogs: publishedCount,
        draftBlogs: draftCount,
        totalUsers: uniqueUserIds.size || 0,
        totalEnquiries: enquiriesSnap.size || 0,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load dashboard metrics" },
      { status: 500 }
    );
  }
}
