import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

/**
 * GET /api/admin/enquiries
 * Returns inquiries from Firestore, with graceful handling if rules are locked
 */
export async function GET(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    try {
      const enqRef = collection(db, "enquiries");
      let snapshot;
      try {
        snapshot = await getDocs(query(enqRef, orderBy("createdAt", "desc")));
      } catch {
        snapshot = await getDocs(enqRef);
      }

      const enquiries = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
        };
      });

      return NextResponse.json({ success: true, enquiries });
    } catch (firestoreError) {
      return NextResponse.json({
        success: true,
        enquiries: [],
        permissionDenied: true,
      });
    }
  } catch (error) {
    return NextResponse.json({ success: true, enquiries: [] });
  }
}
