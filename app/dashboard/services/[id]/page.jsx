"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  Trash2,
  Eye,
  Plus,
  X,
  Layers,
  DollarSign,
  Clock,
  Shield,
  Tag,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  TrendingUp,
  List,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import {
  fetchServiceByIdAction,
  updateServiceAction,
  deleteServiceAction,
  fetchPillarsAction,
  createPillarAction,
} from "@/redux/actions/serviceActions";

export default function EditServicePage() {
  const params = useParams();
  const serviceId = params?.id;
  const router = useRouter();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const servicesState = useSelector((state) => state.services || state.service || {});
  const {
    pillars = [],
    currentService = null,
    loading = false,
  } = servicesState;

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

  const [imageUploadMode, setImageUploadMode] = useState("device");
  const [imagePreview, setImagePreview] = useState("");
  const [newInclusion, setNewInclusion] = useState("");
  const [newExclusion, setNewExclusion] = useState("");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [notification, setNotification] = useState({ type: null, message: "" });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Pillar Modal
  const [showPillarModal, setShowPillarModal] = useState(false);
  const [newPillarName, setNewPillarName] = useState("");
  const [newPillarDesc, setNewPillarDesc] = useState("");
  const [creatingPillar, setCreatingPillar] = useState(false);

  useEffect(() => {
    dispatch(fetchPillarsAction());
    if (serviceId) {
      dispatch(fetchServiceByIdAction(serviceId));
    }
  }, [dispatch, serviceId]);

  // Sync Form State
  useEffect(() => {
    if (currentService && (currentService._id === serviceId || currentService.id === serviceId)) {
      const img = currentService.coverImage || currentService.image || "";
      setImagePreview(img);
      setFormData({
        title: currentService.title || currentService.name || "",
        slug: currentService.slug || "",
        pillar:
          typeof currentService.pillar === "object" && currentService.pillar !== null
            ? currentService.pillar._id || currentService.pillar.id || ""
            : currentService.pillar || currentService.pillarId || "",
        subtitle: currentService.subtitle || currentService.tagline || currentService.shortDescription || "",
        description: currentService.description || currentService.shortDescription || "",
        price: currentService.price !== undefined ? currentService.price : currentService.startingPrice || "",
        pricingModel: currentService.pricingModel || "fixed",
        duration: currentService.duration || "",
        warranty: currentService.warranty || "",
        status: (currentService.status || (currentService.isActive ? "active" : "draft")).toLowerCase(),
        isFeatured: Boolean(currentService.isFeatured),
        coverImage: img,
        galleryImages: Array.isArray(currentService.galleryImages)
          ? currentService.galleryImages
          : Array.isArray(currentService.images)
          ? currentService.images
          : [],
        inclusions: Array.isArray(currentService.inclusions)
          ? currentService.inclusions
          : Array.isArray(currentService.features)
          ? currentService.features
          : [],
        exclusions: Array.isArray(currentService.exclusions) ? currentService.exclusions : [],
        metaTitle: currentService.metaTitle || "",
        metaDescription: currentService.metaDescription || "",
      });
    }
  }, [currentService, serviceId]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Device File Upload Handler
  const handleDeviceImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotification({ type: "error", message: "Please select an image file." });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setFormData((prev) => ({
        ...prev,
        coverImage: reader.result,
        image: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveCoverImage = () => {
    setImagePreview("");
    setFormData((prev) => ({ ...prev, coverImage: "", image: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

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

  const addGalleryImage = () => {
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

  const handleQuickPillarCreate = async (e) => {
    e.preventDefault();
    if (!newPillarName.trim()) return;
    setCreatingPillar(true);
    try {
      const res = await dispatch(
        createPillarAction({ name: newPillarName.trim(), description: newPillarDesc.trim() })
      );
      if (res?._id || res?.data?._id || res?.pillar?._id) {
        const createdId = res._id || res.data?._id || res.pillar?._id;
        setFormData((prev) => ({ ...prev, pillar: createdId }));
      }
      setShowPillarModal(false);
      setNewPillarName("");
      setNewPillarDesc("");
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingPillar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setNotification({ type: null, message: "" });

    try {
      const imgVal = formData.coverImage || imagePreview || "";
      const priceNum = formData.price === "" ? 0 : Number(formData.price);

      const payload = {
        ...formData,
        image: imgVal,
        coverImage: imgVal,
        price: priceNum,
        startingPrice: priceNum,
        status: formData.status === "active" ? "Active" : "Draft",
        isActive: formData.status === "active",
      };

      await dispatch(updateServiceAction(serviceId, payload));
      setNotification({
        type: "success",
        message: "Service specifications updated successfully.",
      });
      setTimeout(() => setNotification({ type: null, message: "" }), 3500);
    } catch (err) {
      setNotification({
        type: "error",
        message: err.message || "Failed to update service.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteServiceAction(serviceId));
      setShowDeleteModal(false);
      router.push("/dashboard/services");
    } catch (err) {
      setNotification({
        type: "error",
        message: err.message || "Failed to delete service.",
      });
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

      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/services"
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-all shadow-sm"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
                {formData.title || "Edit Service Package"}
              </h1>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider border ${
                  formData.status === "active"
                    ? "bg-emerald-950/80 text-emerald-400 border-emerald-800/60"
                    : "bg-amber-950/80 text-amber-400 border-amber-800/60"
                }`}
              >
                {formData.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              The Maple Landscaping LLC &bull; Package ID:{" "}
              <span className="font-mono text-slate-300">{serviceId}</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => dispatch(fetchServiceByIdAction(serviceId))}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 transition text-sm font-medium"
          >
            <RefreshCw className={loading ? "animate-spin text-emerald-400" : ""} size={15} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 hover:bg-rose-900/60 hover:text-rose-100 transition text-sm font-medium"
          >
            <Trash2 size={15} />
            <span className="hidden sm:inline">Delete</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-950/50 transition disabled:opacity-50"
          >
            <Save size={16} />
            <span>{isSubmitting ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Main Form Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* General Specifications */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <Layers size={16} />
              <span>General Specifications</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Service Package Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="e.g. Infinity Pool Deck & Travertine Coping"
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500/60 text-sm"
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
                  placeholder="infinity-pool-deck-travertine-coping"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-xs focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Parent Pillar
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
                  value={formData.pillar}
                  onChange={(e) => handleInputChange("pillar", e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                >
                  <option value="">Select Service Pillar...</option>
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
                placeholder="Brief summary for client catalog..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Detailed Scope of Work
              </label>
              <textarea
                rows={5}
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Full architectural methodology, materials, and engineering process..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60 leading-relaxed"
              />
            </div>
          </div>

          {/* Media & Image Upload: SELECT FROM DEVICE OR URL */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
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

            {imageUploadMode === "device" ? (
              <div className="space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleDeviceImageUpload}
                  className="hidden"
                  id="device-edit-image"
                />

                {!imagePreview ? (
                  <label
                    htmlFor="device-edit-image"
                    className="flex flex-col items-center justify-center border-2 border-dashed border-slate-800 hover:border-emerald-500/60 rounded-2xl p-8 cursor-pointer bg-slate-950 hover:bg-slate-900/50 transition group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 group-hover:border-emerald-500/40 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition mb-3">
                      <UploadCloud size={24} />
                    </div>
                    <p className="text-sm font-semibold text-slate-200 mb-1">
                      Click to choose file from your device
                    </p>
                    <p className="text-xs text-slate-500">
                      PNG, JPG, WEBP, or GIF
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
                        htmlFor="device-edit-image"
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
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
                {formData.coverImage && (
                  <div className="mt-3 relative h-44 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-w-lg">
                    <img
                      src={formData.coverImage}
                      alt="Cover"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scope Inclusions / Exclusions */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <List size={16} />
              <span>Scope of Work (Inclusions & Exclusions)</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">
                Package Inclusions
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newInclusion}
                  onChange={(e) => setNewInclusion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addInclusion())}
                  placeholder="e.g. Bullnose safety-edge travertine coping"
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
                <button
                  type="button"
                  onClick={addInclusion}
                  className="px-4 py-2 bg-emerald-950 border border-emerald-800 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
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
                Package Exclusions
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newExclusion}
                  onChange={(e) => setNewExclusion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addExclusion())}
                  placeholder="e.g. Electrical breaker panel upgrade"
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-rose-500/60"
                />
                <button
                  type="button"
                  onClick={addExclusion}
                  className="px-4 py-2 bg-rose-950 border border-rose-800 text-rose-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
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

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <Tag size={16} />
              <span>Publication & Status</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange("status", e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
              >
                <option value="active">Active (Visible)</option>
                <option value="draft">Draft (Admin Only)</option>
              </select>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800 text-emerald-400 font-semibold text-sm uppercase tracking-wider">
              <DollarSign size={16} />
              <span>Turnkey Investment</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Base Investment (AED)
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
                  placeholder="54000"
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
                  placeholder="e.g. 2 - 4 Weeks"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Warranty Terms
              </label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                <input
                  type="text"
                  value={formData.warranty}
                  onChange={(e) => handleInputChange("warranty", e.target.value)}
                  placeholder="e.g. 5-Year Craftsmanship Guarantee"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400 mb-3">
              <AlertCircle size={24} />
              <h3 className="text-lg font-bold text-slate-100">Delete Service Package?</h3>
            </div>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">"{formData.title}"</span>?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}