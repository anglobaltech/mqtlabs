import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { verifyPassword, createSessionToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // ── FETCH DYNAMICALLY FROM FIRESTORE 'users' / 'users ' COLLECTION ──
    let snapshot;
    try {
      const usersRef = collection(db, "users");
      const usersRefAlt = collection(db, "users ");

      const [qSnap, qSnapAlt] = await Promise.all([
        getDocs(query(usersRef, where("email", "==", cleanEmail))).catch(() => ({ empty: true, docs: [] })),
        getDocs(query(usersRefAlt, where("email", "==", cleanEmail))).catch(() => ({ empty: true, docs: [] })),
      ]);

      const allFound = [...(qSnap.docs || []), ...(qSnapAlt.docs || [])];
      if (allFound.length > 0) {
        snapshot = { empty: false, docs: allFound };
      } else {
        const [direct1, direct2, all1, all2] = await Promise.all([
          getDoc(doc(db, "users", email.trim())).catch(() => ({ exists: () => false })),
          getDoc(doc(db, "users ", email.trim())).catch(() => ({ exists: () => false })),
          getDocs(usersRef).catch(() => ({ docs: [] })),
          getDocs(usersRefAlt).catch(() => ({ docs: [] })),
        ]);

        if (direct1.exists()) {
          snapshot = { empty: false, docs: [direct1] };
        } else if (direct2.exists()) {
          snapshot = { empty: false, docs: [direct2] };
        } else {
          const scan = [...(all1.docs || []), ...(all2.docs || [])];
          for (const d of scan) {
            const data = d.data();
            const docEmail = (data.email || "").trim().toLowerCase();
            if (docEmail === cleanEmail || d.id.toLowerCase() === cleanEmail) {
              snapshot = { empty: false, docs: [d] };
              break;
            }
          }
        }
      }
    } catch (dbError) {
      console.error("Firestore 'users' collection read error:", dbError.message);
      if (dbError.code === "permission-denied" || dbError.message?.includes("permissions")) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Firestore Rules Locked: Firebase Console > Firestore Database > Rules tab mein 'allow read, write: if true;' paste karke Publish karein taaki app aapki 'users' collection se authenticate kar sake.",
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Database connection error: " + dbError.message },
        { status: 500 }
      );
    }

    if (!snapshot || snapshot.empty) {
      return NextResponse.json(
        { success: false, message: `No user found with email "${cleanEmail}" in Firestore 'users' collection.` },
        { status: 401 }
      );
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data();

    // Check account status if present
    if (userData.status === "disabled") {
      return NextResponse.json(
        { success: false, message: "Your admin account is marked as disabled in Firestore." },
        { status: 403 }
      );
    }

    // Dynamic password verification:
    // 1. Matches direct plaintext password (e.g. password: "mqtl@#7950" as stored in UID001)
    // 2. OR matches hashed password (passwordHash + salt)
    const storedPass = userData.password || userData["password "] || userData["password"];
    let isPasswordValid = false;
    if (storedPass && String(storedPass).trim() === String(password).trim()) {
      isPasswordValid = true;
    } else if (userData.passwordHash && userData.salt) {
      isPasswordValid = verifyPassword(password, userData.salt, userData.passwordHash);
    }

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Invalid password for user: " + cleanEmail },
        { status: 401 }
      );
    }

    // Update lastLoginAt in Firestore
    try {
      await updateDoc(doc(db, "users", userDoc.id), {
        lastLoginAt: serverTimestamp(),
      });
    } catch (e) {
      // Non-blocking
    }

    const userRole = userData.role || "super_admin";
    const userName = userData.name || userData.fullName || "MQTL Tech Directorate";

    // Create session token with Firestore document details
    const token = createSessionToken({
      userId: userDoc.id,
      name: userName,
      email: userData.email || cleanEmail,
      role: userRole,
    });

    const response = NextResponse.json({
      success: true,
      message: "Authenticated successfully from Firestore 'users' collection",
      user: {
        id: userDoc.id,
        name: userName,
        email: userData.email || cleanEmail,
        role: userRole,
      },
    });

    response.cookies.set("mqtl_admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error: " + error.message },
      { status: 500 }
    );
  }
}
