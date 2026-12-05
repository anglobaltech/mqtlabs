"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BlogForm from "@/components/admin/BlogForm";

export default function NewBlogPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to publish article");
      }

      router.push("/admin/blogs");
    } catch (err) {
      alert(err.message || "Failed to publish blog post");
      setSubmitting(false);
    }
  };

  return <BlogForm onSubmit={handleSubmit} submitting={submitting} isEdit={false} />;
}
