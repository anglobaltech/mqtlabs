import nodemailer from "nodemailer";
import { db } from "@/lib/firebase";
import { doc, runTransaction, serverTimestamp, setDoc } from "firebase/firestore";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req) {
  try {
    const body = await req.json();
    const fullName = body.fullName || body.name || "";
    const email = body.email || "";
    const phone = body.phone || "";
    const service = body.service || "General Testing Enquiry";
    const message =
      body.message ||
      (body.service ? `Consultation request for ${body.service}` : "Consultation Call Request");
    const source = body.source || "Website Enquiry";

    if (!fullName.trim() || !phone.trim() || !service.trim()) {
      return Response.json(
        { success: false, message: "Name, phone number, and testing service are required" },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      return Response.json(
        { success: false, message: "Phone number must be exactly 10 digits" },
        { status: 400 }
      );
    }

    if (email.trim() && (!email.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
      return Response.json(
        { success: false, message: "Please provide a valid email address with '@'" },
        { status: 400 }
      );
    }

    let nextLeadId = "MQTL00001";
    try {
      const counterRef = doc(db, "counters", "enquiries");
      await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterRef);
        let currentCount = 0;
        if (counterDoc.exists()) {
          const data = counterDoc.data();
          currentCount = typeof data.count === "number" ? data.count : 0;
        }
        const newCount = currentCount + 1;
        transaction.set(
          counterRef,
          { count: newCount, lastUpdated: serverTimestamp() },
          { merge: true }
        );
        const padded = String(newCount).padStart(5, "0");
        nextLeadId = `MQTL${padded}`;
      });
    } catch (counterError) {
      console.error("Counter transaction error, using fallback ID:", counterError);
      const randomSuffix = String(Math.floor(10000 + Math.random() * 90000));
      nextLeadId = `MQTL${randomSuffix}`;
    }

    let firestoreSaved = false;
    try {
      const enquiryRef = doc(db, "enquiries", nextLeadId);
      await setDoc(enquiryRef, {
        leadId: nextLeadId,
        fullName,
        email,
        phone,
        service,
        message,
        source,
        createdAt: serverTimestamp(),
        status: "New",
      });
      firestoreSaved = true;
    } catch (firestoreError) {
      console.error("[Firestore] Save error:", firestoreError.message || firestoreError);
    }

    const safeName = escapeHtml(fullName);
    const safePhone = escapeHtml(phone);
    const safeEmail = escapeHtml(email.trim());
    const safeService = escapeHtml(service);
    const safeMessage = escapeHtml(message);
    const safeSource = escapeHtml(source);

    const recipientEmail = process.env.ENQUIRY_TO_EMAIL || "info@mqtlab.com";
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });

        await transporter.sendMail({
          from: `"MQTL" <${process.env.EMAIL_USER}>`,
          to: recipientEmail,
          replyTo: email.trim() || process.env.EMAIL_USER,
          subject: `New Enquiry [${nextLeadId}] Received From MQTL Laboratory`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f1f5f9;">
              <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #cbd5e1; box-shadow: 0 4px 10px rgba(0,0,0,0.06);">
                
                <!-- Header -->
                <div style="background-color: #06182b; padding: 20px 24px; border-bottom: 3px solid #ef4444;">
                  <h2 style="color: #ffffff; margin: 0 0 6px 0; font-size: 20px; font-weight: 700;">New MQTL Enquiry</h2>
                </div>

                <!-- Body -->
                <div style="padding: 24px;">
                  <table style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.6;">
                    <tr>
                      <td style="padding: 9px 0; color: #64748b; width: 140px; font-weight: 600;">Lead ID:</td>
                      <td style="padding: 9px 0; color: #0f172a; font-weight: 700;">${nextLeadId}</td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600;">Full Name:</td>
                      <td style="padding: 9px 0; color: #0f172a; font-weight: 600;">${safeName}</td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600;">Phone Number:</td>
                      <td style="padding: 9px 0; color: #0f172a;"><a href="tel:${safePhone}" style="color: #0284c7; text-decoration: none; font-weight: 600;">${safePhone}</a></td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600;">Email Address:</td>
                      <td style="padding: 9px 0; color: #0f172a;">${safeEmail ? `<a href="mailto:${safeEmail}" style="color: #0284c7; text-decoration: none;">${safeEmail}</a>` : '<span style="color: #94a3b8;">Not Provided</span>'}</td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600;">Required Service:</td>
                      <td style="padding: 9px 0; color: #0f172a; font-weight: 600;">${safeService}</td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600; vertical-align: top;">Requirement / Message:</td>
                      <td style="padding: 9px 0; color: #0f172a; white-space: pre-wrap;">${safeMessage}</td>
                    </tr>
                    <tr style="border-top: 1px solid #f1f5f9;">
                      <td style="padding: 9px 0; color: #64748b; font-weight: 600;">Source:</td>
                      <td style="padding: 9px 0; color: #475569;">${safeSource}</td>
                    </tr>
                  </table>
                </div>

                <!-- Footer -->
                <div style="background-color: #f8fafc; padding: 12px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;">
                  Minu Quality Testing Laboratories Private Limited (MQTL)
                </div>
              </div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error("[Email] Notification send failed:", emailError.message || emailError);
      }
    }

    return Response.json({
      success: true,
      leadId: nextLeadId,
      firestoreSaved,
      message: `Enquiry successfully registered with Lead ID: ${nextLeadId}`,
    });
  } catch (error) {
    console.error("CONTACT API ERROR:", error);
    return Response.json(
      { success: false, message: error.message || "Failed to process enquiry" },
      { status: 500 }
    );
  }
}