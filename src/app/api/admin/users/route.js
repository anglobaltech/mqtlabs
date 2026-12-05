import { NextResponse } from "next/server";
import { getAuthenticatedUser, canManageUsers, hashPassword, ROLES } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, query, where, serverTimestamp } from "firebase/firestore";

/**
 * List all users from Firestore 'users' collection
 */
export async function GET(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    try {
      // Read from 'users' and handle 'users ' with trailing space if present
      const [snap1, snap2] = await Promise.all([
        getDocs(collection(db, "users")).catch(() => ({ docs: [] })),
        getDocs(collection(db, "users ")).catch(() => ({ docs: [] })),
      ]);

      const seen = new Set();
      const allDocs = [...(snap1.docs || []), ...(snap2.docs || [])].filter((d) => {
        if (seen.has(d.id)) return false;
        seen.add(d.id);
        return true;
      });

      const users = allDocs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name || data.fullName || (data.email ? data.email.split("@")[0] : "Admin"),
          email: data.email,
          role: data.role || "super_admin",
          status: data.status || "active",
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
          lastLoginAt: data.lastLoginAt?.toDate ? data.lastLoginAt.toDate().toISOString() : null,
        };
      });

      return NextResponse.json({ success: true, users });
    } catch (firestoreError) {
      return NextResponse.json(
        {
          success: false,
          permissionDenied: true,
          message: "Firestore 'users' collection read permission denied: " + firestoreError.message,
        },
        { status: 403 }
      );
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to fetch users" }, { status: 500 });
  }
}

/**
 * Create a new user in Firestore 'users' collection
 */
export async function POST(req) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { name, email, password, role = ROLES.EDITOR } = await req.json();

    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { success: false, message: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email already exists in 'users'
    const usersRef = collection(db, "users");
    const existing = await getDocs(query(usersRef, where("email", "==", cleanEmail)));
    if (!existing.empty) {
      return NextResponse.json(
        { success: false, message: "A user with this email address already exists" },
        { status: 400 }
      );
    }

    const { salt, hash } = hashPassword(password);

    const docRef = await addDoc(usersRef, {
      name: name.trim(),
      email: cleanEmail,
      password: password, // Store password so direct match works
      salt,
      passwordHash: hash, // Store hash for PBKDF2 verification
      role: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EDITOR].includes(role) ? role : ROLES.EDITOR,
      status: "active",
      createdBy: sessionUser.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: null,
    });

    return NextResponse.json({
      success: true,
      message: `User ${name.trim()} added to 'users' collection successfully`,
      user: {
        id: docRef.id,
        name: name.trim(),
        email: cleanEmail,
        role,
        status: "active",
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to create user: " + error.message }, { status: 500 });
  }
}
