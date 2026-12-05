"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import BlogForm from "@/components/admin/BlogForm";

export default function EditBlogPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const { id } = resolvedParams;

  const [blogData, setBlogData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBlog() {
      try {
        const res = await fetch(`/api/admin/blogs/${id}`, { cache: "no-store" });
        const data = await res.json();

        if (!res.ok || !data.success || !data.blog) {
          setError(data.message || "Blog post not found.");
          setLoading(false);
          return;
        }

        setBlogData(data.blog);
      } catch (err) {
        setError("Failed to load blog post: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBlog();
  }, [id]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update blog");
      }

      router.push("/admin/blogs");
    } catch (err) {
      alert(err.message || "Failed to update blog");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        <div className="w-8 h-8 border-3 border-red-500/20 border-t-[#fe1f24] rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold">Loading article...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-red-200 text-center max-w-md mx-auto">
        <h2 className="text-base font-bold text-red-600">{error}</h2>
        <button
          onClick={() => router.push("/admin/blogs")}
          className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
        >
          Return to Blogs List
        </button>
      </div>
    );
  }

  return (
    <BlogForm
      initialData={blogData}
      onSubmit={handleSubmit}
      submitting={submitting}
      isEdit={true}
    />
  );
}
