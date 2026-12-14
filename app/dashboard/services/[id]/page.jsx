"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchServiceById,
  updateService,
  fetchPillars,
} from "@/redux/actions/serviceActions";
import {
  ArrowLeft,
  Layers,
  Save,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  DollarSign,
  ImageIcon,
  RefreshCw,
  Sparkles,
} from "lucide-react";

export default function EditServicePage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const serviceId = params?.id;

  const { pillars = [], actionLoading = false } = useSelector(
    (state) => state.services || state.service || {}
  );

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [successToast, setSuccessToast] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    price: "",
    duration: "1 - 3 Days",
    warranty: "1 Year Full Guarantee",
    status: "active",
    pillar: "",
    coverImage: "",
    galleryImages: [],
    inclusions: [""],
    exclusions: [""],
  });

  const [newGalleryInput, setNewGalleryInput] = useState("");

  useEffect(() => {
    dispatch(fetchPillars());
    if (serviceId) {
      loadServiceData();
    }
  }, [serviceId, dispatch]);

  const loadServiceData = async () => {
    setLoadingInitial(true);
    setFetchError(null);
    try {
      const data = await dispatch(fetchServiceById(serviceId));
      if (data) {
        setFormData({
          title: data.title || data.name || "",
          subtitle: data.subtitle || data.tagline || "",
          description: data.description || "",
          price: data.price !== undefined ? String(data.price) : String(data.startingPrice || 0),
          duration: data.duration || "1 - 3 Days",
          warranty: data.warranty || "1 Year Full Guarantee",
          status: (data.status || (data.isActive ? "active" : "draft")).toLowerCase(),
          pillar: data.pillar || data.pillarId || data.pillarSlug || "",
          coverImage: data.coverImage || data.image || "",
          galleryImages: Array.isArray(data.galleryImages)
            ? data.galleryImages
            : Array.isArray(data.images)
            ? data.images
            : [],
          inclusions:
            Array.isArray(data.inclusions) && data.inclusions.length > 0
              ? data.inclusions
              : Array.isArray(data.features) && data.features.length > 0
              ? data.features
              : [""],
          exclusions:
            Array.isArray(data.exclusions) && data.exclusions.length > 0
              ? data.exclusions
              : [""],
        });
      }
    } catch (err) {
      setFetchError(err.message || "Could not retrieve service specifications.");
    } finally {
      setLoadingInitial(false);
    }
  };

  // Local File Upload Handler for Cover Image (Converts to Base64)
  const handleCoverFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("File is too large. Please select an image under 8MB.");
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

  // Local File Upload Handler for Gallery Images
  const handleGalleryFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (file.size > 8 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, event.target.result],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleInclusionChange = (index, val) => {
    const updated = [...formData.inclusions];
    updated[index] = val;
    setFormData((prev) => ({ ...prev, inclusions: updated }));
  };

  const addInclusionField = () => {
    setFormData((prev) => ({ ...prev, inclusions: [...prev.inclusions, ""] }));
  };

  const removeInclusionField = (index) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index),
    }));
  };

  const handleExclusionChange = (index, val) => {
    const updated = [...formData.exclusions];
    updated[index] = val;
    setFormData((prev) => ({ ...prev, exclusions: updated }));
  };

  const addExclusionField = () => {
    setFormData((prev) => ({ ...prev, exclusions: [...prev.exclusions, ""] }));
  };

  const removeExclusionField = (index) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  const addGalleryUrl = () => {
    if (!newGalleryInput.trim()) return;
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, newGalleryInput.trim()],
    }));
    setNewGalleryInput("");
  };

  const removeGalleryImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Please provide a service package title.");
      return;
    }

    try {
      const payload = {
        title: formData.title.trim(),
        name: formData.title.trim(),
        subtitle: formData.subtitle.trim(),
        tagline: formData.subtitle.trim(),
        description: formData.description.trim(),
        price: Number(formData.price) || 0,
        startingPrice: Number(formData.price) || 0,
        duration: formData.duration.trim() || "On Assessment",
        warranty: formData.warranty.trim() || "Standard Guarantee",
        status: formData.status,
        isActive: formData.status === "active",
        pillar: formData.pillar,
        pillarId: formData.pillar,
        coverImage: formData.coverImage,
        image: formData.coverImage,
        galleryImages: formData.galleryImages,
        images: formData.galleryImages,
        inclusions: formData.inclusions.filter((item) => item.trim() !== ""),
        exclusions: formData.exclusions.filter((item) => item.trim() !== ""),
      };

      await dispatch(updateService(serviceId, payload));
      setSuccessToast("Service package specifications saved successfully!");

      setTimeout(() => {
        router.push("/dashboard/services");
      }, 1200);
    } catch (err) {
      alert(err.message || "Failed to update service specifications.");
    }
  };

  if (loadingInitial) {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-20 text-center">
        <RefreshCw size={32} className="animate-spin text-emerald-400 mx-auto mb-4" />
        <h3 className="text-white font-bold text-base">Loading Service Specifications</h3>
        <p className="text-slate-400 text-xs mt-1">Retrieving data for package ID: {serviceId}</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="bg-slate-950 border border-rose-900/50 rounded-2xl p-16 text-center space-y-4">
        <AlertCircle size={36} className="text-rose-400 mx-auto" />
        <h3 className="text-white font-bold text-lg">Unable to Find Service</h3>
        <p className="text-slate-400 text-xs max-w-md mx-auto">{fetchError}</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/dashboard/services"
            className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-medium"
          >
            Back to Catalog
          </Link>
          <button
            onClick={loadServiceData}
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
      {/* Toast */}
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
            href="/dashboard/services"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">
              <Layers size={13} />
              <span>Catalog Management</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Edit Service Package</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/services"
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
            <span>Save Specifications</span>
          </button>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Details */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles size={15} className="text-emerald-400" />
              <span>Core Package Specifications</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Service Package Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Luxury Pergola Construction & Timber Cladding"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Subtitle / Value Proposition
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="e.g., Custom engineered solid timber pergolas built for UAE climate resilience"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Detailed Scope of Work & Description
                </label>
                <textarea
                  rows={5}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Comprehensive technical breakdown of engineering, site preparation, materials, and finishing."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition resize-y"
                />
              </div>
            </div>
          </div>

          {/* Pricing, Timeline & Warranty */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <DollarSign size={15} className="text-emerald-400" />
              <span>Commercial Terms & Delivery</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Base Starting Price (AED) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-400">
                    AED
                  </span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Execution Duration
                </label>
                <div className="relative">
                  <Clock
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g., 3 - 5 Days"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Warranty Coverage
                </label>
                <div className="relative">
                  <ShieldCheck
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    value={formData.warranty}
                    onChange={(e) => setFormData({ ...formData, warranty: e.target.value })}
                    placeholder="e.g., 2 Years Structural"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Inclusions & Exclusions */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
            {/* Inclusions */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span>Deliverables & Inclusions</span>
                </h3>
                <button
                  type="button"
                  onClick={addInclusionField}
                  className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition"
                >
                  <Plus size={13} />
                  <span>Add Line Item</span>
                </button>
              </div>

              <div className="space-y-2">
                {formData.inclusions.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleInclusionChange(idx, e.target.value)}
                      placeholder="e.g., Free 3D Architectural Mockup & Structural Certification"
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                    />
                    {formData.inclusions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeInclusionField(idx)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Exclusions */}
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <AlertCircle size={14} className="text-amber-400" />
                  <span>Package Exclusions</span>
                </h3>
                <button
                  type="button"
                  onClick={addExclusionField}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300 transition"
                >
                  <Plus size={13} />
                  <span>Add Line Item</span>
                </button>
              </div>

              <div className="space-y-2">
                {formData.exclusions.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleExclusionChange(idx, e.target.value)}
                      placeholder="e.g., Major underground municipal utility rerouting"
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition"
                    />
                    {formData.exclusions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeExclusionField(idx)}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-6">
          {/* Status & Pillar Hierarchy */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Publishing & Domain
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Service Pillar Category
              </label>
              <select
                value={formData.pillar}
                onChange={(e) => setFormData({ ...formData, pillar: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
              >
                <option value="">Select Domain Pillar</option>
                {pillars.map((p) => (
                  <option key={p._id || p.id || p.slug} value={p._id || p.id || p.slug}>
                    {p.title || p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Publishing Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
              >
                <option value="active">Active (Visible Live)</option>
                <option value="draft">Draft (Admin Only)</option>
              </select>
            </div>
          </div>

          {/* Primary Cover Image with Device File Picker */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <ImageIcon size={15} className="text-emerald-400" />
              <span>Cover Image</span>
            </h2>

            {/* Preview Box */}
            <div className="relative w-full h-44 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
              {formData.coverImage ? (
                <img
                  src={formData.coverImage}
                  alt="Cover Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-4">
                  <ImageIcon size={28} className="text-slate-600 mx-auto mb-2" />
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
                  onChange={handleCoverFileUpload}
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
                type="text"
                value={formData.coverImage}
                onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Project Gallery Images */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-3">
              <Sparkles size={15} className="text-emerald-400" />
              <span>Project Showcase Gallery</span>
            </h2>

            {/* Device Multi-file upload */}
            <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-white text-xs font-medium cursor-pointer transition">
              <Upload size={13} className="text-emerald-400" />
              <span>Upload Gallery Photos</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleGalleryFileUpload}
                className="hidden"
              />
            </label>

            {/* URL Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newGalleryInput}
                onChange={(e) => setNewGalleryInput(e.target.value)}
                placeholder="Paste gallery image URL..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
              />
              <button
                type="button"
                onClick={addGalleryUrl}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition"
              >
                Add
              </button>
            </div>

            {/* Thumbnails grid */}
            {formData.galleryImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-2">
                {formData.galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative group h-20 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden"
                  >
                    <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute inset-0 bg-rose-950/80 text-rose-300 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}