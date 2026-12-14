"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminAuthProvider, useAdminAuth } from "@/context/AdminAuthContext";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  Users,
  Inbox,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from "lucide-react";

function AdminLayoutInner({ children }) {
  const { user, loading, logout } = useAdminAuth();
  const pathname = usePathname();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/admin/login";
  const isWritingPage =
    pathname === "/admin/blogs/new" || pathname?.startsWith("/admin/blogs/edit");

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06182c] flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-red-500/20 border-t-[#fe1f24] rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-300 font-medium">
          Verifying MQTL Laboratory Admin Session...
        </p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const navItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      title: "All Blogs",
      href: "/admin/blogs",
      icon: FileText,
      exact: true,
    },
    {
      title: "Write New Post",
      href: "/admin/blogs/new",
      icon: PenSquare,
    },
    {
      title: "Testing Inquiries",
      href: "/admin/enquiries",
      icon: Inbox,
    },
    ...(user.role === "super_admin"
      ? [
          {
            title: "User Management",
            href: "/admin/users",
            icon: Users,
            badge: "Admin",
          },
        ]
      : []),
  ];

  const getBreadcrumbTitle = () => {
    if (pathname === "/admin") return "Overview";
    if (pathname === "/admin/blogs") return "All Articles";
    if (pathname === "/admin/blogs/new") return "New Article";
    if (pathname.startsWith("/admin/blogs/edit")) return "Edit Article";
    if (pathname === "/admin/users") return "User Management";
    if (pathname === "/admin/enquiries") return "Client Inquiries";
    return "Console";
  };

  return (
    <div className="min-h-screen bg-slate-100/80 flex text-slate-800 antialiased">
      {/* ── BACKDROP FOR MOBILE SIDEBAR ── */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#06182c] text-white flex flex-col border-r border-slate-800/80 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Current User Pill */}
        <div className="p-3.5 border-b border-white/10 bg-[#04101e]">
          <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#fe1f24] to-red-600 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-red-500/30 shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate leading-tight">
                  {user.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-red-500/15 text-red-300 border border-red-500/30">
                    {user.role === "super_admin" ? "Super Admin" : user.role}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-red-600 to-[#fe1f24] text-white shadow-md shadow-red-600/25"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.title}</span>
                </div>
                {item.badge && !isActive && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-white/10">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Shortcuts
            </div>

            <Link
              href="/blog"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Live Blog Section</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </Link>

            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition"
            >
              <div className="flex items-center gap-3">
                <ExternalLink className="w-4 h-4 text-sky-400" />
                <span>Public Website</span>
              </div>
            </Link>
          </div>
        </nav>

        {/* Footer Logout */}
        <div className="p-3 border-t border-white/10 bg-[#04101e]">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
          >
            <LogOut className="w-4 h-4 text-slate-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ── */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-900 hidden sm:inline">MQTL Console</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
              <span className="font-semibold text-[#fe1f24]">{getBreadcrumbTitle()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isWritingPage && (
              <Link
                href="/admin/blogs/new"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#fe1f24] hover:bg-red-600 text-white text-xs font-bold shadow-xs transition"
              >
                <PenSquare className="w-3.5 h-3.5" />
                <span>Write Blog</span>
              </Link>
            )}

            <button
              onClick={logout}
              title="Logout"
              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayoutClient({ children }) {
  return (
    <AdminAuthProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </AdminAuthProvider>
  );
}
