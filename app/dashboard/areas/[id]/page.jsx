"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAreaById,
  updateAreaAction,
  deleteAreaAction,
} from "@/redux/actions/areaActions";
import {
  selectCurrentArea,
  selectAreaActionLoading,
} from "@/redux/slices/areaSlice";
import {
  ArrowLeft,
  MapPin,
  Building2,
  Droplets,
  ShieldCheck,
  Save,
  Trash2,
  Upload,
  RefreshCw,
  ImageIcon,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function AreaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const zoneId = params?.id;

  const actionLoading = useSelector(selectAreaActionLoading);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [successToast, setSuccessToast] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    emirate: "Dubai",
    sectorCode: "",
    status: "Active Operations",
    activeContractsCount: 0,
    waterPermitStatus: "",
    avgProjectBudget: "AED 150,000",
    leadEngineers: "",
    description: "",
    coverImage: "",
  });

  useEffect(() => {
    if (zoneId) {
      loadData();
    }
  }, [zoneId]);

  const loadData = async () => {
    setLoadingInitial(true);
    setFetchError(null);
    try {
      const area = await dispatch(fetchAreaById(zoneId));
      if (area) {
        setFormData({
          name: area.name || "",
          emirate: area.emirate || "Dubai",
          sectorCode: area.sectorCode || "",
          status: area.status || "Active Operations",
          activeContractsCount: area.activeContractsCount || 0,
          waterPermitStatus: area.waterPermitStatus || "",
          avgProjectBudget: area.avgProjectBudget || "AED 150,000",
          leadEngineers: Array.isArray(area.leadEngineers)
            ? area.leadEngineers.join(", ")
            : area.leadEngineers || "",
          description: area.description || "",
          coverImage: area.coverImage || area.image || "",
        });
      }
    } catch (err) {
      setFetchError(err.message || "Failed to retrieve service zone specifications.");
    } finally {
      setLoadingInitial(false);
    }
  };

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

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert("Please provide a service zone name.");
      return;
    }

    try {
      await dispatch(updateAreaAction(zoneId, formData));
      setSuccessToast("Zone specifications saved successfully!");
      setTimeout(() => {
        router.push("/dashboard/areas");
      }, 1200);
    } catch (err) {
      alert(err.message || "Failed to update zone specifications.");
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to permanently delete this service zone?")) {
      try {
        await dispatch(deleteAreaAction(zoneId));
        router.push("/dashboard/areas");
      } catch (err) {
        alert(err.message || "Failed to delete service zone.");
      }
    }
  };

  if (loadingInitial) {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-20 text-center">
        <RefreshCw size={32} className="animate-spin text-emerald-400 mx-auto mb-4" />
        <h3 className="text-white font-bold text-base">Loading Zone Specifications</h3>
        <p className="text-slate-400 text-xs mt-1">Retrieving data for ID: {zoneId}</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="bg-slate-950 border border-rose-900/50 rounded-2xl p-16 text-center space-y-4">
        <AlertCircle size={36} className="text-rose-400 mx-auto" />
        <h3 className="text-white font-bold text-lg">Service Zone Not Found</h3>
        <p className="text-slate-400 text-xs max-w-md mx-auto">{fetchError}</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard/areas"
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-medium"
          >
            Back to Territories
          </Link>
          <button
            onClick={loadData}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      {/* Toast Alert */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl bg-slate-900/95 border border-emerald-500/50 text-emerald-300 shadow-2xl text-sm font-medium animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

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
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-slate-900 border border-slate-800 text-emerald-400 px-2 py-0.5 rounded-md">
                {zoneId}
              </span>
              <span className="text-xs text-slate-400 font-medium">{formData.emirate}</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight mt-0.5">
              {formData.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 text-xs font-semibold transition"
          >
            <Trash2 size={14} />
            <span>Delete Zone</span>
          </button>
          <button
            type="button"
            onClick={handleUpdate}
            disabled={actionLoading}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition active:scale-[0.98] disabled:opacity-50"
          >
            {actionLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>Save Specifications</span>
          </button>
        </div>
      </div>

      {/* Form Grid */}
      <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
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
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Sector Code
                </label>
                <input
                  type="text"
                  value={formData.sectorCode}
                  onChange={(e) => setFormData({ ...formData, sectorCode: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition font-mono"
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
                  value={formData.waterPermitStatus}
                  onChange={(e) =>
                    setFormData({ ...formData, waterPermitStatus: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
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
                value={formData.leadEngineers}
                onChange={(e) => setFormData({ ...formData, leadEngineers: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Zone Overview & Features
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-emerald-500 transition resize-y"
              />
            </div>
          </div>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <ImageIcon size={15} className="text-emerald-400" />
              <span>Zone Landscape Cover</span>
            </h2>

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