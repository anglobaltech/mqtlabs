"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  FileText,
  Users,
  Inbox,
  PenSquare,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit,
  ExternalLink,
  Sparkles,
  Phone,
  Eye,
  ShieldAlert,
  Copy,
  Check,
} from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAdminAuth();
  const [stats, setStats] = useState({
    totalBlogs: 0,
    publishedBlogs: 0,
    draftBlogs: 0,
    totalUsers: 0,
    totalEnquiries: 0,
  });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [permissionNotice, setPermissionNotice] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Stats API
      const statsRes = await fetch("/api/admin/stats", { cache: "no-store" });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // 2. Fetch Recent Blogs via safe server API
      try {
        const blogsRes = await fetch("/api/admin/blogs", { cache: "no-store" });
        const blogsData = await blogsRes.json();
        if (blogsData.success && blogsData.blogs) {
          setRecentBlogs(blogsData.blogs.slice(0, 5));
          if (blogsData.permissionDenied) {
            setPermissionNotice(true);
          }
        }
      } catch (e) {
        console.warn("Could not fetch blogs:", e);
      }

      // 3. Fetch Recent Enquiries via safe server API
      try {
        const enqRes = await fetch("/api/admin/enquiries", { cache: "no-store" });
        const enqData = await enqRes.json();
        if (enqData.success && enqData.enquiries) {
          setRecentEnquiries(enqData.enquiries.slice(0, 5));
        }
      } catch (e) {
        console.warn("Could not fetch enquiries:", e);
      }
    } catch (error) {
      console.warn("Dashboard data load error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteBlog = async (blogId, blogTitle) => {
    if (!confirm(`Are you sure you want to delete "${blogTitle}"? This cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/blogs/${blogId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete");
      }
      setRecentBlogs((prev) => prev.filter((b) => b.id !== blogId));
      setStats((prev) => ({
        ...prev,
        totalBlogs: Math.max(0, prev.totalBlogs - 1),
      }));
    } catch (err) {
      alert("Failed to delete blog: " + (err.message || "Unknown error"));
    }
  };

  return (
    <div className="space-y-8">
      {/* ── FIREBASE RULES HELPER NOTICE ── */}
      {permissionNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                Firestore Database Security Rules
              </h3>
              <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                Your database is in default protected mode in Firebase Console. You can copy the rules below and publish them in Firebase Console &gt; Firestore &gt; Rules. Curated testing articles are safely loaded in the meantime.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(
                "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /{document=**} {\n      allow read, write: if true;\n    }\n  }\n}"
              );
              setCopiedRules(true);
              setTimeout(() => setCopiedRules(false), 2500);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-200/80 hover:bg-amber-200 text-amber-900 font-bold text-xs shrink-0 transition"
          >
            {copiedRules ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRules ? "Rules Copied!" : "Copy 1-Click Rules"}</span>
          </button>
        </div>
      )}

      {/* ── WELCOME BANNER ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#06182c] via-[#09223c] to-[#0c2b4c] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Laboratory Technical Directorate</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back, {user?.name || "Administrator"}!
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Manage testing service articles, publish technical guidance, review sample inquiries, and coordinate team access.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/admin/blogs/new"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-500/25 transition"
            >
              <PenSquare className="w-4 h-4" />
              <span>Publish Blog</span>
            </Link>

            <Link
              href="/blog"
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/15 transition"
            >
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">View Public Blog</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── METRICS GRID ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Blogs */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Articles
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-[#fe1f24] flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{stats.totalBlogs}</span>
            <span className="text-xs text-slate-400 font-medium">in Firestore</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="text-emerald-600 font-semibold">{stats.publishedBlogs} Published</span>
            <span className="text-amber-600 font-semibold">{stats.draftBlogs} Drafts</span>
          </div>
        </div>

        {/* Inquiries */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Testing Leads
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{stats.totalEnquiries}</span>
            <span className="text-xs text-slate-400 font-medium">client inquiries</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <Link href="/admin/enquiries" className="text-sky-600 hover:underline font-semibold flex items-center gap-1">
              <span>View all inquiries</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Admin Users
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{stats.totalUsers}</span>
            <span className="text-xs text-slate-400 font-medium">team members</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            {user?.role === "super_admin" ? (
              <Link href="/admin/users" className="text-indigo-600 hover:underline font-semibold flex items-center gap-1">
                <span>Manage Users</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            ) : (
              <span className="text-slate-400">Custom User Store</span>
            )}
          </div>
        </div>

        {/* Image Storage */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Firebase Storage
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-slate-800">Media Bucket</span>
            <span className="text-xs text-emerald-600 font-bold">Active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            mqt-lab.firebasestorage.app
          </p>
        </div>
      </div>

      {/* ── RECENT BLOGS SECTION ── */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Recent Testing Blogs</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Articles published to the testing knowledge hub with Firebase Storage imagery
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/blogs"
              className="text-xs font-bold text-[#fe1f24] hover:underline flex items-center gap-1"
            >
              <span>View All Blogs ({stats.totalBlogs})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            <div className="w-6 h-6 border-2 border-red-500/20 border-t-[#fe1f24] rounded-full animate-spin mx-auto mb-2" />
            Loading recent blogs...
          </div>
        ) : recentBlogs.length === 0 ? (
          <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No blog posts yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Get started by publishing your first technical testing article with cover image.
            </p>
            <Link
              href="/admin/blogs/new"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fe1f24] hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Write First Post</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200/80">
                <tr>
                  <th className="py-3 px-4">Post</th>
                  <th className="py-3 px-4">Service Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Author</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBlogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {blog.coverImage ? (
                          <div className="w-12 h-10 rounded-lg overflow-hidden bg-slate-100 relative shrink-0 border border-slate-200">
                            <Image
                              src={blog.coverImage}
                              alt={blog.title}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 max-w-xs sm:max-w-md">
                          <Link
                            href={`/admin/blogs/edit/${blog.id}`}
                            className="font-bold text-slate-900 hover:text-[#fe1f24] line-clamp-1 transition"
                          >
                            {blog.title}
                          </Link>
                          <span className="text-[11px] text-slate-400 block truncate">
                            /{blog.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {blog.serviceCategory || "General"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {blog.status === "published" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Published</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3" />
                          <span>Draft</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {blog.author || "MQTL Directorate"}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {blog.status === "published" && (
                          <Link
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            title="View Live"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/blogs/edit/${blog.id}`}
                          title="Edit"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteBlog(blog.id, blog.title)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── RECENT INQUIRIES PREVIEW ── */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Recent Client Inquiries</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live leads submitted through the contact form stored in Firestore
            </p>
          </div>
          <Link
            href="/admin/enquiries"
            className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
          >
            <span>View All Leads ({stats.totalEnquiries})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentEnquiries.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No inquiries recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-y border-slate-200/80">
                <tr>
                  <th className="py-3 px-4">Lead ID</th>
                  <th className="py-3 px-4">Client Name</th>
                  <th className="py-3 px-4">Service Required</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {enq.leadId || enq.id}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {enq.fullName || enq.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {enq.service}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {enq.phone}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {enq.status || "New"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
