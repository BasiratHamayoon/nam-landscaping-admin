"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  createServiceAction,
  createPillarAction,
  fetchPillarsAction,
} from "@/redux/actions/serviceActions";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Layers,
  DollarSign,
  Clock,
  Shield,
  Tag,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  TrendingUp,
  List,
  UploadCloud,
  FileImage,
} from "lucide-react";

export default function NewServicePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const servicesState = useSelector((state) => state.services || state.service || {});
  const { pillars = [], loading = false } = servicesState;

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    pillar: "",
    subtitle: "",
    description: "",
    price: "",
    pricingModel: "fixed",
    duration: "",
    warranty: "",
    status: "active",
    isFeatured: false,
    coverImage: "",
    galleryImages: [],
    inclusions: [],
    exclusions: [],
    metaTitle: "",
    metaDescription: "",
  });

  // UI state
  const [imageUploadMode, setImageUploadMode] = useState("device"); // "device" | "url"
  const [imagePreview, setImagePreview] = useState("");
  const [newInclusion, setNewInclusion] = useState("");
  const [newExclusion, setNewExclusion] = useState("");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ type: null, message: "" });

  // Quick Pillar Modal State
  const [showPillarModal, setShowPillarModal] = useState(false);
  const [newPillarName, setNewPillarName] = useState("");
  const [newPillarDesc, setNewPillarDesc] = useState("");
  const [creatingPillar, setCreatingPillar] = useState(false);

  useEffect(() => {
    dispatch(fetchPillarsAction());
  }, [dispatch]);

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setFormData((prev) => ({
      ...prev,
      title: val,
      slug:
        prev.slug === "" ||
        prev.slug ===
          prev.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "")
          ? val
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)+/g, "")
          : prev.slug,
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Device File Upload Handler (Main Image)
  const handleDeviceImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotification({ type: "error", message: "Please select a valid image file." });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result;
      setImagePreview(base64Data);
      setFormData((prev) => ({
        ...prev,
        coverImage: base64Data,
        image: base64Data,
      }));
    };
    reader.readAsDataURL(file);
  };

  // Remove Device Image
  const handleRemoveCoverImage = () => {
    setImagePreview("");
    setFormData((prev) => ({ ...prev, coverImage: "", image: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Device File Upload Handler (Gallery)
  const handleDeviceGalleryUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          galleryImages: [...prev.galleryImages, reader.result],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  // List Handlers
  const addInclusion = () => {
    if (!newInclusion.trim()) return;
    setFormData((prev) => ({
      ...prev,
      inclusions: [...prev.inclusions, newInclusion.trim()],
    }));
    setNewInclusion("");
  };

  const removeInclusion = (idx) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== idx),
    }));
  };

  const addExclusion = () => {
    if (!newExclusion.trim()) return;
    setFormData((prev) => ({
      ...prev,
      exclusions: [...prev.exclusions, newExclusion.trim()],
    }));
    setNewExclusion("");
  };

  const removeExclusion = (idx) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== idx),
    }));
  };

  const addGalleryUrl = () => {
    if (!newGalleryUrl.trim()) return;
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, newGalleryUrl.trim()],
    }));
    setNewGalleryUrl("");
  };

  const removeGalleryImage = (idx) => {
    setFormData((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
    }));
  };

  // Quick Pillar Submit
  const handleQuickPillarCreate = async (e) => {
    e.preventDefault();
    if (!newPillarName.trim()) return;
    setCreatingPillar(true);
    try {
      const res = await dispatch(
        createPillarAction({
          name: newPillarName.trim(),
          description: newPillarDesc.trim(),
        })
      );
      if (res?._id || res?.data?._id || res?.pillar?._id) {
        const createdId = res._id || res.data?._id || res.pillar?._id;
        setFormData((prev) => ({ ...prev, pillar: createdId }));
      }
      setShowPillarModal(false);
      setNewPillarName("");
      setNewPillarDesc("");
      setNotification({ type: "success", message: "Service Pillar created!" });
      setTimeout(() => setNotification({ type: null, message: "" }), 3000);
    } catch (err) {
      setNotification({ type: "error", message: "Failed to create pillar." });
    } finally {
      setCreatingPillar(false);
    }
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setNotification({ type: "error", message: "Service title is required." });
      return;
    }
    if (!formData.pillar) {
      setNotification({ type: "error", message: "Please select or create a Service Pillar." });
      return;
    }

    setIsSubmitting(true);
    setNotification({ type: null, message: "" });

    try {
      const imgVal = formData.coverImage || imagePreview || "";
      const priceNum = formData.price === "" ? 0 : Number(formData.price);

      // Supply both sets of fields for backend schema compatibility
      const payload = {
        ...formData,
        image: imgVal,
        coverImage: imgVal,
        startingPrice: priceNum,
        price: priceNum,
        status: formData.status === "active" ? "Active" : "Draft",
        isActive: formData.status === "active",
      };

      await dispatch(createServiceAction(payload));
      setNotification({
        type: "success",
        message: "Service package published successfully!",
      });
      setTimeout(() => {
        router.push("/dashboard/services");
      }, 1000);
    } catch (err) {
      setNotification({
        type: "error",
        message: err.message || "Failed to create service package.",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Toast */}
      {notification.message && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl border shadow-2xl backdrop-blur-md transition-all ${
            notification.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-200"
              : "bg-rose-950/90 border-rose-500/40 text-rose-200"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="text-emerald-400 w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="text-rose-400 w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
          <button
            onClick={() => setNotification({ type: null, message: "" })}
            className="ml-2 text-slate-400 hover:text-slate-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/services"
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-all shadow-sm"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Create Service Package
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              The Maple Landscaping LLC &bull; Publish architecture, swimming pools, or landscape packages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/services"
            className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800 text-sm font-medium transition"
          >
            Discard
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-950/50 transition disabled:opacity-50"
          >
            <Save size={16} />
            <span>{isSubmitting ? "Publishing..." : "Publish Package"}</span>
          </button>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* General Information */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <Layers size={16} />
              <span>General Information</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Service Package Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={handleTitleChange}
                placeholder="e.g. Modern Infinity Swimming Pool & Sun Deck"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => handleInputChange("slug", e.target.value)}
                  placeholder="modern-infinity-swimming-pool"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-xs focus:outline-none focus:border-emerald-500/60 transition"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Service Pillar <span className="text-rose-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPillarModal(true)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
                  >
                    <Plus size={12} /> New Pillar
                  </button>
                </div>
                <select
                  required
                  value={formData.pillar}
                  onChange={(e) => handleInputChange("pillar", e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60 transition"
                >
                  <option value="">Select Pillar Category...</option>
                  {pillars.map((p) => (
                    <option key={p._id || p.id} value={p._id || p.id}>
                      {p.title || p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => handleInputChange("subtitle", e.target.value)}
                placeholder="e.g. Turnkey construction with 3D visualization and lifetime structural guarantee"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Scope Description
              </label>
              <textarea
                rows={5}
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Detailed explanation of the landscaping methodology, structural engineering, and materials..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition text-sm leading-relaxed"
              />
            </div>
          </div>

          {/* Media & Image Upload: SELECT FROM DEVICE OR URL */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
                <ImageIcon size={16} />
                <span>Service Cover Image</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setImageUploadMode("device")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    imageUploadMode === "device"
                      ? "bg-slate-800 text-emerald-400 shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Select from Device
                </button>
                <button
                  type="button"
                  onClick={() => setImageUploadMode("url")}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    imageUploadMode === "url"
                      ? "bg-slate-800 text-emerald-400 shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Image URL
                </button>
              </div>
            </div>

            {/* Select from Device Dropzone */}
            {imageUploadMode === "device" ? (
              <div className="space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleDeviceImageUpload}
                  className="hidden"
                  id="device-image-input"
                />

                {!imagePreview ? (
                  <label
                    htmlFor="device-image-input"
                    className="flex flex-col items-center justify-center border-2 border-dashed border-slate-800 hover:border-emerald-500/60 rounded-2xl p-8 cursor-pointer bg-slate-950 hover:bg-slate-900/50 transition group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-emerald-500/40 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition mb-3">
                      <UploadCloud size={24} />
                    </div>
                    <p className="text-sm font-semibold text-slate-200 mb-1">
                      Click to choose file from your device
                    </p>
                    <p className="text-xs text-slate-500">
                      PNG, JPG, WEBP, or GIF (recommended: 1200 x 800)
                    </p>
                  </label>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 max-w-lg">
                    <img
                      src={imagePreview}
                      alt="Cover Preview"
                      className="w-full h-52 object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 hover:opacity-100 transition flex items-center justify-center gap-3">
                      <label
                        htmlFor="device-image-input"
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-slate-200 hover:text-emerald-400 border border-slate-700 text-xs font-medium cursor-pointer transition"
                      >
                        Change Image
                      </label>
                      <button
                        type="button"
                        onClick={handleRemoveCoverImage}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-800 text-xs font-medium transition flex items-center gap-1.5"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Direct Image URL
                </label>
                <input
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => {
                    handleInputChange("coverImage", e.target.value);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://images.unsplash.com/... or CDN link"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60 transition"
                />
                {formData.coverImage && (
                  <div className="mt-3 relative h-44 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-w-lg">
                    <img
                      src={formData.coverImage}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Gallery Images with Device Upload Option */}
            <div className="pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Gallery Assets
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={galleryInputRef}
                    multiple
                    accept="image/*"
                    onChange={handleDeviceGalleryUpload}
                    className="hidden"
                    id="device-gallery-input"
                  />
                  <label
                    htmlFor="device-gallery-input"
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer transition flex items-center gap-1"
                  >
                    <UploadCloud size={13} /> Browse Device
                  </label>
                </div>
              </div>

              <div className="flex gap-2 mb-3">
                <input
                  type="url"
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
                <button
                  type="button"
                  onClick={addGalleryUrl}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus size={14} /> Add URL
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {formData.galleryImages.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative group h-24 rounded-lg overflow-hidden border border-slate-800 bg-slate-950"
                  >
                    <img src={url} alt="Gallery" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-rose-950/90 text-rose-300 p-1.5 rounded-md hover:bg-rose-900 transition opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Scope Inclusions / Exclusions */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <List size={16} />
              <span>Scope of Work (Inclusions & Exclusions)</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
                Inclusions (What's included in this package)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newInclusion}
                  onChange={(e) => setNewInclusion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInclusion())}
                  placeholder="e.g. Dubai Municipality Permits & MEP Drawings"
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
                <button
                  type="button"
                  onClick={addInclusion}
                  className="px-4 py-2 bg-emerald-950 border border-emerald-800 text-emerald-300 hover:bg-emerald-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus size={14} /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.inclusions.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/70 text-emerald-200 text-xs font-medium"
                  >
                    <CheckCircle2 className="text-emerald-400 w-3.5 h-3.5" />
                    {item}
                    <button
                      type="button"
                      onClick={() => removeInclusion(idx)}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-rose-400 uppercase tracking-wider mb-2">
                Exclusions (Not included / billed separately)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newExclusion}
                  onChange={(e) => setNewExclusion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addExclusion())}
                  placeholder="e.g. Deep soil replacement charges"
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-rose-500/60"
                />
                <button
                  type="button"
                  onClick={addExclusion}
                  className="px-4 py-2 bg-rose-950 border border-rose-800 text-rose-300 hover:bg-rose-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Plus size={14} /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.exclusions.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs font-medium"
                  >
                    <AlertCircle className="text-rose-400 w-3.5 h-3.5" />
                    {item}
                    <button
                      type="button"
                      onClick={() => removeExclusion(idx)}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Status & Options */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <Tag size={16} />
              <span>Status & Visibility</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Publication Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60 transition"
              >
                <option value="active">Active (Visible)</option>
                <option value="draft">Draft (Admin Only)</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950 border border-slate-800">
              <div>
                <div className="text-sm font-semibold text-slate-200">Featured Service</div>
                <div className="text-xs text-slate-400">Show in priority spotlights</div>
              </div>
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => handleInputChange("isFeatured", e.target.checked)}
                className="w-5 h-5 rounded accent-emerald-500 bg-slate-900 border-slate-700 cursor-pointer"
              />
            </div>
          </div>

          {/* Pricing & Estimation */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <DollarSign size={16} />
              <span>Investment & Guarantee</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Estimated Price (AED)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold text-xs">
                  AED
                </span>
                <input
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                  placeholder="35000"
                  className="w-full pl-14 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-mono text-sm focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Execution Timeline
              </label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => handleInputChange("duration", e.target.value)}
                  placeholder="e.g. 4 - 6 Weeks"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Warranty & Assurance
              </label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <input
                  type="text"
                  value={formData.warranty}
                  onChange={(e) => handleInputChange("warranty", e.target.value)}
                  placeholder="e.g. 10 Years Structural Guarantee"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/90 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <TrendingUp size={16} />
              <span>SEO Configuration</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Meta Title
              </label>
              <input
                type="text"
                value={formData.metaTitle}
                onChange={(e) => handleInputChange("metaTitle", e.target.value)}
                placeholder="The Maple Landscaping | Luxury Pool Construction Dubai"
                className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={formData.metaDescription}
                onChange={(e) => handleInputChange("metaDescription", e.target.value)}
                placeholder="Dubai's leading luxury landscaping and custom pool design firm..."
                className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Quick Pillar Modal */}
      {showPillarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Layers className="text-emerald-400" size={18} />
                <span>Create Service Pillar</span>
              </h3>
              <button
                onClick={() => setShowPillarModal(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleQuickPillarCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Pillar Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newPillarName}
                  onChange={(e) => setNewPillarName(e.target.value)}
                  placeholder="e.g. Softscaping & Flora Architecture"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newPillarDesc}
                  onChange={(e) => setNewPillarDesc(e.target.value)}
                  placeholder="Lawn installation, exotic palm trees, automated irrigation..."
                  className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPillarModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPillar}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition disabled:opacity-50"
                >
                  {creatingPillar ? "Creating..." : "Save Pillar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}