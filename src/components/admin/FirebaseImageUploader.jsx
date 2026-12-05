"use client";

import { useState } from "react";
import Image from "next/image";
import { storage } from "@/lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { UploadCloud, AlertCircle, Trash2, Link as LinkIcon, ImagePlus } from "lucide-react";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Uploads an image file directly to Firebase Storage and returns its public download URL.
 */
export function uploadImageToFirebaseStorage(file, folder = "blogs", onProgress) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected."));
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error("Unsupported file format. Use PNG, JPG, WEBP, AVIF, or GIF."));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("Image file size exceeds 5MB limit. Please choose a smaller image."));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const storagePath = `${folder}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        if (typeof onProgress === "function") onProgress(pct);
      },
      (error) => {
        if (error?.code === "storage/unauthorized") {
          reject(
            new Error(
              "Firebase Storage permission denied. Enable read/write rules for 'blogs/{allPaths=**}' in Firebase Console -> Storage -> Rules."
            )
          );
          return;
        }
        reject(new Error(error?.message || "Failed to upload image to Firebase Storage."));
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(new Error(err?.message || "Failed to retrieve Firebase Storage download URL."));
        }
      }
    );
  });
}

/**
 * Reusable UI card/control for uploading an image to Firebase Storage with preview, URL fallback, alt, and caption.
 */
export default function FirebaseImageUploader({
  label = "Image",
  folder = "blogs/covers",
  imageUrl = "",
  altText = "",
  caption = "",
  showCaption = false,
  compact = false,
  onChangeUrl,
  onChangeAlt,
  onChangeCaption,
  onUploadingChange,
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [useUrlMode, setUseUrlMode] = useState(false);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    setProgress(0);
    onUploadingChange?.(true);

    try {
      const downloadUrl = await uploadImageToFirebaseStorage(file, folder, setProgress);
      onChangeUrl?.(downloadUrl);
      if (!altText && onChangeAlt) {
        onChangeAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      }
      setProgress(100);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <span className="text-sm font-semibold text-slate-900">
          {label}
        </span>
        <button
          type="button"
          onClick={() => setUseUrlMode((prev) => !prev)}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#fe1f24] transition cursor-pointer"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{useUrlMode ? "Upload Image" : "Paste URL"}</span>
        </button>
      </div>

      {imageUrl ? (
        <div className="space-y-3">
          <div
            className={`relative ${
              compact ? "h-36" : "aspect-video"
            } w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group`}
          >
            <Image
              src={imageUrl}
              alt={altText || label}
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <label className="px-3 py-1.5 rounded-lg bg-white text-slate-800 font-medium text-xs cursor-pointer hover:bg-slate-100 transition shadow-sm inline-flex items-center gap-1.5">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Replace</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => onChangeUrl?.("")}
                className="p-2 rounded-lg bg-red-600 text-white text-xs hover:bg-red-700 transition shadow-sm cursor-pointer"
                title="Remove Image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {uploading && (
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1">
                <span>Uploading to Firebase Storage...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#fe1f24] h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {onChangeAlt && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Image Alt Text (SEO)
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => onChangeAlt(e.target.value)}
                placeholder="Descriptive alt text for image SEO"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>
          )}

          {showCaption && onChangeCaption && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Image Caption <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => onChangeCaption(e.target.value)}
                placeholder="Caption displayed beneath the image"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>
          )}
        </div>
      ) : useUrlMode ? (
        <div className="space-y-1.5">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => onChangeUrl?.(e.target.value)}
            placeholder="https://firebasestorage.googleapis.com/..."
            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
          />
          <p className="text-xs text-slate-400">
            Paste a Firebase Storage or HTTPS image URL.
          </p>
        </div>
      ) : (
        <div>
          <label
            className={`border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50 rounded-xl ${
              compact ? "p-4" : "p-5"
            } flex flex-col items-center justify-center cursor-pointer transition group text-center`}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
            />
            <div
              className={`${
                compact ? "w-9 h-9 rounded-lg mb-2" : "w-10 h-10 rounded-lg mb-2"
              } bg-white border border-slate-200 flex items-center justify-center text-slate-500 group-hover:text-[#fe1f24] transition`}
            >
              <UploadCloud className={compact ? "w-4 h-4" : "w-5 h-5"} />
            </div>
            <span className="text-xs font-semibold text-slate-800">
              {uploading ? "Uploading Image..." : "Upload Cover Image"}
            </span>
            <span className="text-xs text-slate-400 mt-0.5">
              PNG, JPG, WEBP, AVIF (Max 5MB)
            </span>
          </label>

          {uploading && (
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                <span>Firebase Storage</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-red-600 to-[#fe1f24] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-red-600 text-[11px] flex items-start gap-1.5 font-medium bg-red-50 border border-red-200 rounded-xl p-2.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
