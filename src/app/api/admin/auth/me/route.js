import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export async function GET(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    // Verify dynamically against Firestore 'users' collection
    try {
      let userDoc = await getDoc(doc(db, "users", sessionUser.userId));
      if (!userDoc.exists()) {
        userDoc = await getDoc(doc(db, "users ", sessionUser.userId));
      }
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.status === "disabled") {
          return NextResponse.json(
            { success: false, message: "Account is disabled in Firestore" },
            { status: 403 }
          );
        }
        return NextResponse.json({
          success: true,
          user: {
            id: userDoc.id,
            name: userData.name || userData.fullName || sessionUser.name,
            email: userData.email || sessionUser.email,
            role: userData.role || sessionUser.role || "super_admin",
            status: userData.status || "active",
          },
        });
      }
    } catch (e) {
      // Fallback to session token data if rules temporary
    }

    return NextResponse.json({
      success: true,
      user: {
        id: sessionUser.userId,
        name: sessionUser.name,
        email: sessionUser.email,
        role: sessionUser.role || "super_admin",
        status: "active",
      },
    });
  } catch (error) {
    console.error("Auth check error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to verify session" },
      { status: 500 }
    );
  }
}
