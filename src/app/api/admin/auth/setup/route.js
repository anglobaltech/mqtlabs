import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { hashPassword, createSessionToken, ROLES } from "@/lib/auth";

/**
 * Check if initial setup is required (no admin users yet), or create the initial super admin
 */
export async function GET() {
  try {
    const usersRef = collection(db, "admin_users");
    const snapshot = await getDocs(usersRef);
    const count = snapshot.size;

    return NextResponse.json({
      success: true,
      setupRequired: false, // Master Super Admin mqtltech@gmail.com is active
      totalUsers: Math.max(1, count),
    });
  } catch {
    return NextResponse.json({
      success: true,
      setupRequired: false,
      totalUsers: 1,
    });
  }
}

export async function POST(req) {
  try {
    const usersRef = collection(db, "admin_users");
    const snapshot = await getDocs(usersRef);

    if (!snapshot.empty) {
      return NextResponse.json(
        {
          success: false,
          message: "Initial setup has already been completed. Use the login screen or ask existing Super Admin to create an account.",
        },
        { status: 400 }
      );
    }

    const { name, email, password } = await req.json();

    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Name, email, and password (at least 6 characters) are required",
        },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const { salt, hash } = hashPassword(password);

    // Create the first super admin
    const newDoc = await addDoc(usersRef, {
      name: name.trim(),
      email: cleanEmail,
      salt,
      passwordHash: hash,
      role: ROLES.SUPER_ADMIN,
      status: "active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });

    // Auto-login newly created Super Admin
    const token = createSessionToken({
      userId: newDoc.id,
      name: name.trim(),
      email: cleanEmail,
      role: ROLES.SUPER_ADMIN,
    });

    const response = NextResponse.json({
      success: true,
      message: "Super Admin account created successfully",
      user: {
        id: newDoc.id,
        name: name.trim(),
        email: cleanEmail,
        role: ROLES.SUPER_ADMIN,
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
    console.error("Setup super admin creation error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create Super Admin account" },
      { status: 500 }
    );
  }
}
