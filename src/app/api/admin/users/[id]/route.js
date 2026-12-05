import { NextResponse } from "next/server";
import { getAuthenticatedUser, canManageUsers, hashPassword, ROLES } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, deleteDoc, getDocs, collection, query, where, serverTimestamp } from "firebase/firestore";

/**
 * Update user in Firestore 'users' collection
 */
export async function PUT(req, { params }) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, role, status, newPassword } = body;

    let userRef = doc(db, "users", id);
    let userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      userRef = doc(db, "users ", id);
      userDoc = await getDoc(userRef);
    }

    if (!userDoc.exists()) {
      return NextResponse.json({ success: false, message: "User not found in 'users' collection" }, { status: 404 });
    }

    const updateFields = {
      updatedAt: serverTimestamp(),
    };

    if (name?.trim()) updateFields.name = name.trim();
    if (role && [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EDITOR].includes(role)) {
      updateFields.role = role;
    }
    if (status && ["active", "disabled"].includes(status)) {
      updateFields.status = status;
    }
    if (newPassword && newPassword.length >= 6) {
      const { salt, hash } = hashPassword(newPassword);
      updateFields.password = newPassword;
      updateFields.salt = salt;
      updateFields.passwordHash = hash;
    }

    await updateDoc(userRef, updateFields);

    return NextResponse.json({
      success: true,
      message: "User updated successfully in 'users' collection",
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update user: " + error.message }, { status: 500 });
  }
}

/**
 * Delete user from Firestore 'users' collection
 */
export async function DELETE(req, { params }) {
  try {
    const sessionUser = getAuthenticatedUser(req);
    if (!sessionUser) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (sessionUser.userId === id) {
      return NextResponse.json(
        { success: false, message: "You cannot delete your own logged-in account" },
        { status: 400 }
      );
    }

    await Promise.all([
      deleteDoc(doc(db, "users", id)).catch(() => {}),
      deleteDoc(doc(db, "users ", id)).catch(() => {}),
    ]);

    return NextResponse.json({
      success: true,
      message: "User deleted successfully from 'users' collection",
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to delete user: " + error.message }, { status: 500 });
  }
}
