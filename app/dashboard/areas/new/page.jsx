"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { createAreaAction } from "@/redux/actions/areaActions";
import { selectAreaActionLoading } from "@/redux/slices/areaSlice";
import {
  ArrowLeft,
  MapPin,
  Building2,
  Droplets,
  ShieldCheck,
  Save,
  Upload,
  RefreshCw,
  ImageIcon,
  Sparkles,
  Award,
} from "lucide-react";

export default function NewServiceAreaPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const actionLoading = useSelector(selectAreaActionLoading);

  const [formData, setFormData] = useState({
    name: "",
    emirate: "Dubai",
    sectorCode: "",
    status: "Active Operations",
    activeContractsCount: 1,
    waterPermitStatus: "DEWA Approved",
    avgProjectBudget: "AED 150,000",
    leadEngineers: "Eng. Tariq Al-Mansoor",
    description: "",
    coverImage: "",
  });

  // Local file picker for cover image
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("Image is larger than 8MB. Please choose a smaller file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData((prev) => ({
        ...prev,
        coverImage: event.target.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Please enter a service zone name.");
      return;
    }

    try {
      await dispatch(createAreaAction(formData));
      router.push("/dashboard/areas");
    } catch (err) {
      alert(err.message || "Failed to create service zone.");
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/areas"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">
              <MapPin size={13} />
              <span>Territory Operations</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Register New Service Zone
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/areas"
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-medium transition"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={actionLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition active:scale-[0.98] disabled:opacity-50"
          >
            {actionLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>Save & Publish Zone</span>
          </button>
        </div>
      </div>

      {/* Form Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Core Info */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles size={15} className="text-emerald-400" />
              <span>Territory Specifications</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Service Zone Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nad Al Sheba Royal Villas"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Sector / Postal Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. NAS-ROYAL-SEC-04"
                  value={formData.sectorCode}
                  onChange={(e) => setFormData({ ...formData, sectorCode: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Emirate Jurisdiction
                </label>
                <select
                  value={formData.emirate}
                  onChange={(e) => setFormData({ ...formData, emirate: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition cursor-pointer"
                >
                  <option value="Dubai">Dubai</option>
                  <option value="Abu Dhabi">Abu Dhabi</option>
                  <option value="Sharjah">Sharjah</option>
                  <option value="Ajman">Ajman</option>
                  <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                  <option value="Fujairah">Fujairah</option>
                  <option value="Umm Al Quwain">Umm Al Quwain</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Operational Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition cursor-pointer"
                >
                  <option value="Active Operations">Active Operations</option>
                  <option value="Limited Coverage">Limited Coverage</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          {/* Compliance & Operational Metrics */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <ShieldCheck size={15} className="text-emerald-400" />
              <span>Municipal Compliance & Staffing</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Water Permit Status
                </label>
                <input
                  type="text"
                  placeholder="e.g. DEWA & Greywater Certified"
                  value={formData.waterPermitStatus}
                  onChange={(e) =>
                    setFormData({ ...formData, waterPermitStatus: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Active Serviced Properties
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.activeContractsCount}
                  onChange={(e) =>
                    setFormData({ ...formData, activeContractsCount: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Average Estate Budget
                </label>
                <input
                  type="text"
                  placeholder="e.g. AED 150,000"
                  value={formData.avgProjectBudget}
                  onChange={(e) =>
                    setFormData({ ...formData, avgProjectBudget: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Assigned Site Engineers (Comma Separated)
              </label>
              <input
                type="text"
                placeholder="e.g. Eng. Tariq Al-Mansoor, Youssef El-Hassan"
                value={formData.leadEngineers}
                onChange={(e) => setFormData({ ...formData, leadEngineers: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Zone Overview & Soil / Hydrology Features
              </label>
              <textarea
                rows={4}
                placeholder="Overview of soil salinity, irrigation mains, municipal pipe connections, and estate density..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition resize-y"
              />
            </div>
          </div>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-6">
          {/* Cover Image Upload Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <ImageIcon size={15} className="text-emerald-400" />
              <span>Zone Landscape Cover</span>
            </h2>

            {/* Preview */}
            <div className="relative w-full h-44 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
              {formData.coverImage ? (
                <img
                  src={formData.coverImage}
                  alt="Zone Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-4">
                  <MapPin size={28} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400 text-xs">No cover image uploaded yet</p>
                </div>
              )}
            </div>

            {/* "Select from Device" Local File Upload */}
            <div>
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500 text-white text-xs font-medium cursor-pointer transition">
                <Upload size={14} className="text-emerald-400" />
                <span>Select Image from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* URL Input Fallback */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Or paste image URL:
              </label>
              <input
                type="url"
                value={formData.coverImage}
                onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}