"use client";

import { useState, useEffect } from "react";
import {
  Inbox,
  Phone,
  Mail,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  MessageSquare,
} from "lucide-react";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] = useState("all");

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/enquiries", { cache: "no-store" });
      const data = await res.json();
      if (data.success && data.enquiries) {
        setEnquiries(data.enquiries);
      }
    } catch (err) {
      console.warn("Error loading inquiries:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const filtered = enquiries.filter((e) => {
    const term = search.toLowerCase();
    const matchesSearch =
      (e.fullName || e.name || "").toLowerCase().includes(term) ||
      (e.email || "").toLowerCase().includes(term) ||
      (e.phone || "").toLowerCase().includes(term) ||
      (e.service || "").toLowerCase().includes(term) ||
      (e.leadId || "").toLowerCase().includes(term);

    const matchesService =
      selectedService === "all" ||
      (e.service || "").toLowerCase().includes(selectedService.toLowerCase());

    return matchesSearch && matchesService;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Client Testing Inquiries</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-200 uppercase tracking-wider">
              {enquiries.length} Total Leads
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time inquiries received from the website contact form and saved to Firestore.
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Leads</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, phone, email, or lead ID..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fe1f24]"
          />
        </div>

        <div className="sm:w-64">
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fe1f24]"
          >
            <option value="all">All Services</option>
            <option value="wood">Wood Testing</option>
            <option value="plywood">Plywood Testing</option>
            <option value="water">Water Testing</option>
            <option value="furniture">Furniture Testing</option>
            <option value="cement">Cement Testing</option>
            <option value="soil">Soil Testing</option>
            <option value="hinges">Hinges Testing</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-5">Lead ID</th>
                <th className="py-3.5 px-5">Client / Contact</th>
                <th className="py-3.5 px-5">Service Requested</th>
                <th className="py-3.5 px-5">Sample Details / Message</th>
                <th className="py-3.5 px-5">Date Received</th>
                <th className="py-3.5 px-5 text-right">Quick Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-red-500/20 border-t-[#fe1f24] rounded-full animate-spin mx-auto mb-2" />
                    Fetching inquiries from Firestore...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No matching inquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4 px-5 font-mono font-bold text-slate-900">
                      {item.leadId || item.id}
                    </td>

                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900">{item.fullName || item.name}</div>
                      <div className="flex items-center gap-2 mt-1 font-mono text-[11px] text-slate-500">
                        <Phone className="w-3 h-3 text-emerald-600" />
                        <span>{item.phone}</span>
                      </div>
                      {item.email && (
                        <div className="flex items-center gap-2 mt-0.5 font-mono text-[11px] text-slate-500">
                          <Mail className="w-3 h-3 text-sky-600" />
                          <span>{item.email}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        {item.service}
                      </span>
                      {item.source && (
                        <span className="block text-[10px] text-slate-400 mt-1">
                          Source: {item.source}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 max-w-xs">
                      <p className="text-slate-600 line-clamp-2 text-xs">
                        {item.message || "No additional message provided."}
                      </p>
                    </td>

                    <td className="py-4 px-5 text-slate-500 font-mono text-[11px]">
                      {item.createdAt?.toDate
                        ? item.createdAt.toDate().toLocaleString()
                        : "Recent"}
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`tel:${item.phone}`}
                          title="Call Client"
                          className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        {item.email && (
                          <a
                            href={`mailto:${item.email}`}
                            title="Email Client"
                            className="p-2 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 transition"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}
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
