"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { TESTING_SERVICES_CATEGORIES } from "@/lib/blogCategories";
import {
  FileText,
  PenSquare,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Trash2,
  Edit,
  ExternalLink,
  RefreshCw,
  Eye,
  Tag,
  Sparkles,
} from "lucide-react";

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blogs", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.blogs) {
        setBlogs(data.blogs);
      }
    } catch (err) {
      console.warn("Could not load blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleToggleStatus = async (blog) => {
    const newStatus = blog.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/admin/blogs/${blog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update status");
      }

      setBlogs((prev) =>
        prev.map((b) => (b.id === blog.id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      alert("Status update: " + err.message);
    }
  };

  const handleDelete = async (blogId, blogTitle) => {
    if (!confirm(`Are you sure you want to delete "${blogTitle}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/blogs/${blogId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete");
      }
      setBlogs((prev) => prev.filter((b) => b.id !== blogId));
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const filteredBlogs = blogs.filter((b) => {
    const term = search.toLowerCase();
    const matchesSearch =
      (b.title || "").toLowerCase().includes(term) ||
      (b.excerpt || "").toLowerCase().includes(term) ||
      (b.author || "").toLowerCase().includes(term) ||
      (b.slug || "").toLowerCase().includes(term);

    const matchesCategory =
      categoryFilter === "all" || b.serviceCategory === categoryFilter;

    const matchesStatus =
      statusFilter === "all" || b.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Testing Service Blogs</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-[#fe1f24] border border-red-200 uppercase tracking-wider">
              {blogs.length} Articles
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Create, categorize, edit, and publish technical testing guidance stored in Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchBlogs}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
            title="Refresh Blogs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-red-500/20 transition"
          >
            <PenSquare className="w-4 h-4" />
            <span>Write New Article</span>
          </Link>
        </div>
      </div>

      {/* ── SEARCH & FILTER BAR ── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blogs by title, slug, or keywords..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fe1f24]"
          />
        </div>

        <div className="md:w-64">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fe1f24]"
          >
            <option value="all">All Service Categories</option>
            {TESTING_SERVICES_CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:w-40">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fe1f24]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>
      </div>

      {/* ── TABLE VIEW ── */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-5">Article</th>
                <th className="py-3.5 px-5">Testing Discipline</th>
                <th className="py-3.5 px-5">Author</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Read Time</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-red-500/20 border-t-[#fe1f24] rounded-full animate-spin mx-auto mb-2" />
                    Fetching blog articles from Firestore...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No articles found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        {(blog.cardImage || blog.coverImage) ? (
                          <div className="w-14 h-11 rounded-xl overflow-hidden bg-slate-100 relative shrink-0 border border-slate-200 shadow-2xs">
                            <Image
                              src={blog.cardImage || blog.coverImage}
                              alt={blog.cardImageAlt || blog.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        ) : (
                          <div className="w-14 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 max-w-sm sm:max-w-md">
                          <Link
                            href={`/admin/blogs/edit/${blog.id}`}
                            className="font-bold text-slate-900 hover:text-[#fe1f24] line-clamp-1 transition text-sm"
                          >
                            {blog.title}
                          </Link>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-[11px] text-slate-400 truncate">
                              /blog/{blog.slug}
                            </span>
                            {blog.isFeatured && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                <span>Featured</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        {blog.serviceCategory || "General Testing"}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-slate-600 font-medium">
                      {blog.author?.trim() || "—"}
                    </td>

                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(blog)}
                        title="Click to toggle Status"
                        className="transition group"
                      >
                        {blog.status === "published" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 group-hover:bg-emerald-100">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Published</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 group-hover:bg-amber-100">
                            <Clock className="w-3 h-3" />
                            <span>Draft</span>
                          </span>
                        )}
                      </button>
                    </td>

                    <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                      {blog.readTime || "4 min"}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1">
                        {blog.status === "published" && (
                          <Link
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            title="View Public Article"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/blogs/edit/${blog.id}`}
                          title="Edit Article"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(blog.id, blog.title)}
                          title="Delete Article"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
