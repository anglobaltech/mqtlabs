import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, where, getDocs, addDoc, setDoc, doc, serverTimestamp } from "firebase/firestore";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// Load .env
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const idx = trimmed.indexOf("=");
      if (idx !== -1) {
        const key = trimmed.substring(0, idx).trim();
        const value = trimmed.substring(idx + 1).trim();
        process.env[key] = value;
      }
    }
  });
}

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return { salt, hash };
}

async function run() {
  const email = "mqtltech@gmail.com";
  const password = "mqtl@#7950";
  const name = "MQTL Tech Directorate";
  const role = "super_admin";

  const { salt, hash } = hashPassword(password);

  console.log(`Hashing password for ${email}...`);

  const userPayload = {
    name,
    email: email.toLowerCase(),
    salt,
    passwordHash: hash,
    role,
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastLoginAt: null,
  };

  // Add to admin_users
  try {
    const adminUsersRef = collection(db, "admin_users");
    const q1 = query(adminUsersRef, where("email", "==", email.toLowerCase()));
    const snap1 = await getDocs(q1);

    if (snap1.empty) {
      const docRef = await addDoc(adminUsersRef, userPayload);
      console.log(`✅ Successfully added to 'admin_users' collection with ID: ${docRef.id}`);
    } else {
      const existingDoc = snap1.docs[0];
      await setDoc(doc(db, "admin_users", existingDoc.id), userPayload, { merge: true });
      console.log(`✅ Successfully updated existing user in 'admin_users' collection ID: ${existingDoc.id}`);
    }
  } catch (err) {
    console.error(`❌ Error in 'admin_users':`, err.message);
  }

  // Also add to 'users' collection as requested by user
  try {
    const usersRef = collection(db, "users");
    const q2 = query(usersRef, where("email", "==", email.toLowerCase()));
    const snap2 = await getDocs(q2);

    if (snap2.empty) {
      const docRef2 = await addDoc(usersRef, userPayload);
      console.log(`✅ Successfully added to 'users' collection with ID: ${docRef2.id}`);
    } else {
      const existingDoc2 = snap2.docs[0];
      await setDoc(doc(db, "users", existingDoc2.id), userPayload, { merge: true });
      console.log(`✅ Successfully updated existing user in 'users' collection ID: ${existingDoc2.id}`);
    }
  } catch (err) {
    console.error(`❌ Error in 'users':`, err.message);
  }

  process.exit(0);
}

run();
