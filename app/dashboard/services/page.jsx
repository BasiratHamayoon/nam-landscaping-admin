"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchServices,
  fetchPillars,
  createPillar,
  deleteService,
  toggleServiceStatus,
} from "@/redux/actions/serviceActions";
import {
  Layers,
  Plus,
  Search,
  Filter,
  RefreshCw,
  MoreVertical,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Sparkles,
  DollarSign,
  Briefcase,
  X,
  FolderPlus,
} from "lucide-react";

export default function ServicesPage() {
  const dispatch = useDispatch();
  const {
    services = [],
    pillars = [],
    loading = false,
    actionLoading = false,
    error = null,
  } = useSelector((state) => state.services || state.service || {});

  // Layout View State
  const [viewMode, setViewMode] = useState("table");

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPillar, setSelectedPillar] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  // Interaction States
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, service: null });
  const [isPillarModalOpen, setIsPillarModalOpen] = useState(false);
  const [pillarFormData, setPillarFormData] = useState({
    title: "",
    description: "",
    icon: "",
  });
  const [toastMessage, setToastMessage] = useState(null);

  const menuRef = useRef(null);

  // Close open dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Restore preferred view mode
  useEffect(() => {
    const saved = localStorage.getItem("maple_services_view_mode");
    if (saved === "grid" || saved === "table") {
      setViewMode(saved);
    }
    loadData();
  }, [dispatch]);

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem("maple_services_view_mode", mode);
  };

  const loadData = () => {
    dispatch(fetchServices());
    dispatch(fetchPillars());
  };

  const showToast = (msg, type = "success") => {
    setToastMessage({ text: msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Toggle Status Handler
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await dispatch(toggleServiceStatus(id, currentStatus));
      showToast("Service status updated successfully!");
    } catch (err) {
      showToast(err.message || "Failed to update status", "error");
    }
  };

  // Delete Package Handler
  const handleDeleteConfirm = async () => {
    if (!deleteModal.service) return;
    const targetId = deleteModal.service.id || deleteModal.service._id;
    try {
      await dispatch(deleteService(targetId));
      setDeleteModal({ isOpen: false, service: null });
      showToast("Service package deleted successfully!");
    } catch (err) {
      showToast(err.message || "Failed to delete service", "error");
    }
  };

  // Create Pillar Handler
  const handleCreatePillarSubmit = async (e) => {
    e.preventDefault();
    if (!pillarFormData.title.trim()) {
      alert("Please enter a pillar name.");
      return;
    }

    try {
      await dispatch(
        createPillar({
          title: pillarFormData.title.trim(),
          name: pillarFormData.title.trim(),
          description: pillarFormData.description.trim(),
          icon: pillarFormData.icon.trim() || "Layers",
        })
      );
      setIsPillarModalOpen(false);
      setPillarFormData({ title: "", description: "", icon: "" });
      showToast("New Service Pillar created successfully!");
      dispatch(fetchPillars());
    } catch (err) {
      showToast(err.message || "Failed to create pillar", "error");
    }
  };

  // Filtered & Sorted Services
  const filteredServices = useMemo(() => {
    let result = Array.isArray(services) ? [...services] : [];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (s) =>
          (s.title || s.name || "").toLowerCase().includes(term) ||
          (s.subtitle || s.tagline || "").toLowerCase().includes(term) ||
          (s.description || "").toLowerCase().includes(term)
      );
    }

    if (selectedPillar !== "all") {
      result = result.filter(
        (s) =>
          s.pillar === selectedPillar ||
          s.pillarId === selectedPillar ||
          s.pillarSlug === selectedPillar ||
          s.category === selectedPillar
      );
    }

    if (selectedStatus !== "all") {
      result = result.filter((s) => {
        const itemStatus = (s.status || (s.isActive ? "active" : "draft")).toLowerCase();
        return itemStatus === selectedStatus.toLowerCase();
      });
    }

    if (sortBy === "price-asc") {
      result.sort((a, b) => (a.price || a.startingPrice || 0) - (b.price || b.startingPrice || 0));
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (b.price || b.startingPrice || 0) - (a.price || a.startingPrice || 0));
    } else if (sortBy === "name-asc") {
      result.sort((a, b) => (a.title || a.name || "").localeCompare(b.title || b.name || ""));
    }

    return result;
  }, [services, searchTerm, selectedPillar, selectedStatus, sortBy]);

  // Pillar Lookup Helper
  const getPillarLabel = (service) => {
    const pId = service.pillar || service.pillarId || service.category;
    const match = pillars.find((p) => (p._id || p.id) === pId || p.slug === pId);
    return match ? match.title || match.name : service.parentName || "Landscape Care";
  };

  return (
    <div className="space-y-6 pb-24" ref={menuRef}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border text-sm font-medium transition-all duration-300 animate-in fade-in slide-in-from-bottom-5 ${
            toastMessage.type === "error"
              ? "bg-rose-950/95 border-rose-800 text-rose-200 shadow-rose-950/50"
              : "bg-slate-900/95 border-emerald-500/50 text-emerald-300 shadow-emerald-950/50"
          }`}
        >
          {toastMessage.type === "error" ? (
            <AlertCircle size={18} className="text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Header Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
            <Layers size={14} />
            <span>Service Catalog Architecture</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Services & Packages</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Manage landscaping specifications, pillar domains, and service deliverables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Table / Grid Switcher */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => handleViewModeChange("table")}
              title="Table View"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === "table"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <List size={14} />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => handleViewModeChange("grid")}
              title="Grid View"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === "grid"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <LayoutGrid size={14} />
              <span className="hidden sm:inline">Grid</span>
            </button>
          </div>

          {/* Refresh Catalog */}
          <button
            onClick={loadData}
            disabled={loading}
            title="Refresh Catalog"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin text-emerald-400" : ""} />
          </button>

          {/* Add Pillar Button */}
          <button
            onClick={() => setIsPillarModalOpen(true)}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-slate-200 hover:text-emerald-400 px-3.5 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition active:scale-[0.98]"
          >
            <FolderPlus size={15} className="text-emerald-400" />
            <span>Add Pillar</span>
          </button>

          {/* Add Package Button */}
          <Link
            href="/dashboard/services/new"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-emerald-950/40 transition active:scale-[0.98]"
          >
            <Plus size={15} />
            <span>Add Package</span>
          </Link>
        </div>
      </div>

      {/* Metric Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Packages</p>
            <p className="text-xl font-bold text-white mt-1">{services.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Layers size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Live / Active</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">
              {
                services.filter(
                  (s) => (s.status || "").toLowerCase() === "active" || Boolean(s.isActive)
                ).length
              }
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Draft / Pending</p>
            <p className="text-xl font-bold text-amber-400 mt-1">
              {
                services.filter(
                  (s) => (s.status || "").toLowerCase() === "draft" && !Boolean(s.isActive)
                ).length
              }
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Pillars & Domains</p>
            <p className="text-xl font-bold text-cyan-400 mt-1">{pillars.length || 0}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Briefcase size={18} />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              placeholder="Search packages, keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Pillar Selector */}
          <div className="relative">
            <Filter
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={selectedPillar}
              onChange={(e) => setSelectedPillar(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="all">All Service Pillars ({pillars.length})</option>
              {pillars.map((p) => (
                <option key={p._id || p.id || p.slug} value={p._id || p.id || p.slug}>
                  {p.title || p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <SlidersHorizontal
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="all">All Publishing Statuses</option>
              <option value="active">Active / Live</option>
              <option value="draft">Draft / Offline</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="relative">
            <DollarSign
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="default">Default Sorting</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Title: A-Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading && services.length === 0 ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-16 text-center">
          <RefreshCw size={28} className="animate-spin text-emerald-400 mx-auto mb-3" />
          <p className="text-white font-medium text-sm">Loading service packages...</p>
          <p className="text-slate-500 text-xs mt-1">
            Synchronizing catalog with The Maple Landscaping backend
          </p>
        </div>
      ) : error && services.length === 0 ? (
        <div className="bg-slate-950 border border-rose-900/50 rounded-2xl p-12 text-center">
          <AlertCircle size={32} className="text-rose-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-base">Failed to Synchronize Services</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-slate-900 border border-slate-700 hover:border-slate-500 text-white rounded-xl text-xs font-medium transition"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-16 text-center">
          <Layers size={36} className="text-slate-600 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-base">No Service Packages Found</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">
            No service specifications match your filter criteria. Try clearing search keywords or
            add a new service package.
          </p>
          <div className="flex items-center justify-center gap-3 mt-4">
            {(searchTerm || selectedPillar !== "all" || selectedStatus !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedPillar("all");
                  setSelectedStatus("all");
                }}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-medium transition"
              >
                Clear Filters
              </button>
            )}
            <Link
              href="/dashboard/services/new"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition"
            >
              Create First Package
            </Link>
          </div>
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="bg-slate-950 border border-slate-800 rounded-2xl pb-36 min-h-[440px]">
          <div className="overflow-x-auto min-h-[380px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-semibold tracking-wider uppercase text-[11px]">
                  <th className="py-4 px-5">Service / Package</th>
                  <th className="py-4 px-5">Pillar Domain</th>
                  <th className="py-4 px-5">Starting Price</th>
                  <th className="py-4 px-5">Duration & Warranty</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredServices.map((service, index) => {
                  const sId = service.id || service._id;
                  const displayImage =
                    service.coverImage ||
                    service.image ||
                    (Array.isArray(service.galleryImages) && service.galleryImages[0]) ||
                    "";
                  const isBottomRow =
                    index >= filteredServices.length - 2 && filteredServices.length > 2;

                  return (
                    <tr
                      key={sId || index}
                      className="hover:bg-slate-900/40 transition-colors group"
                    >
                      {/* Title & Image */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {displayImage ? (
                              <img
                                src={displayImage}
                                alt={service.title || service.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <Sparkles size={18} className="text-emerald-500/70" />
                            )}
                          </div>
                          <div>
                            <Link
                              href={`/dashboard/services/${sId}`}
                              className="font-semibold text-white hover:text-emerald-400 transition text-sm leading-snug line-clamp-1"
                            >
                              {service.title || service.name || "Untitled Package"}
                            </Link>
                            <p className="text-slate-400 text-xs line-clamp-1 mt-0.5">
                              {service.subtitle ||
                                service.tagline ||
                                service.description ||
                                "No description available"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Pillar Domain */}
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-medium text-[11px]">
                          <Briefcase size={12} className="text-emerald-400 shrink-0" />
                          <span className="truncate max-w-[140px]">{getPillarLabel(service)}</span>
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-white text-sm">
                          AED {Number(service.price || service.startingPrice || 0).toLocaleString()}
                        </div>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">
                          Starting Base
                        </span>
                      </td>

                      {/* Duration & Warranty */}
                      <td className="py-3.5 px-5">
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="flex items-center gap-1.5 text-slate-300">
                            <Clock size={12} className="text-cyan-400 shrink-0" />
                            <span>{service.duration || "On Assessment"}</span>
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                            <span>{service.warranty || "Standard Guarantee"}</span>
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-5">
                        {service.isActive || (service.status || "").toLowerCase() === "active" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-[11px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700/60 text-slate-400 text-[11px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                            Draft
                          </span>
                        )}
                      </td>

                      {/* Actions Column */}
                      <td className="py-3.5 px-5 text-right relative">
                        <div className="relative inline-block text-left">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === sId ? null : sId);
                            }}
                            className={`p-2 rounded-lg border transition ${
                              activeMenuId === sId
                                ? "bg-slate-800 border-slate-700 text-white"
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
                            }`}
                            title="Package Options"
                          >
                            <MoreVertical size={14} />
                          </button>

                          {/* Actions Dropdown Menu */}
                          {activeMenuId === sId && (
                            <div
                              className={`absolute right-0 w-48 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1 z-50 text-left backdrop-blur-md animate-in fade-in ${
                                isBottomRow
                                  ? "bottom-full mb-2 origin-bottom-right"
                                  : "top-full mt-2 origin-top-right"
                              }`}
                            >
                              <Link
                                href={`/dashboard/services/${sId}`}
                                onClick={() => setActiveMenuId(null)}
                                className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-emerald-400 hover:bg-slate-800/90 transition"
                              >
                                <Pencil size={13} className="text-emerald-400" />
                                <span>Edit Specifications</span>
                              </Link>

                              <button
                                onClick={() => {
                                  handleToggleStatus(sId, service.status || (service.isActive ? "active" : "draft"));
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-800/90 transition text-left"
                              >
                                {service.isActive || (service.status || "").toLowerCase() === "active" ? (
                                  <>
                                    <EyeOff size={13} className="text-amber-400" />
                                    <span>Set to Draft</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye size={13} className="text-emerald-400" />
                                    <span>Publish Live</span>
                                  </>
                                )}
                              </button>

                              <div className="border-t border-slate-800 my-1"></div>
                              <button
                                onClick={() => {
                                  setDeleteModal({ isOpen: true, service });
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition text-left"
                              >
                                <Trash2 size={13} className="text-rose-400" />
                                <span>Delete Package</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service, index) => {
            const sId = service.id || service._id;
            const displayImage =
              service.coverImage ||
              service.image ||
              (Array.isArray(service.galleryImages) && service.galleryImages[0]) ||
              "";

            return (
              <div
                key={sId || index}
                className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition flex flex-col group"
              >
                {/* Image Cover */}
                <div className="relative h-44 bg-slate-900 border-b border-slate-800 overflow-hidden">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={service.title || service.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                      <Sparkles size={24} className="text-emerald-500/50" />
                      <span className="text-xs">No Cover Image</span>
                    </div>
                  )}

                  {/* Badges on Cover */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md border border-slate-800 text-slate-200 text-[11px] font-medium">
                      {getPillarLabel(service)}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {service.isActive || (service.status || "").toLowerCase() === "active" ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-700/80 text-emerald-300 text-[10px] font-semibold tracking-wide uppercase shadow-lg">
                        Active
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/90 border border-slate-700 text-slate-400 text-[10px] font-semibold tracking-wide uppercase shadow-lg">
                        Draft
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base group-hover:text-emerald-400 transition line-clamp-1">
                      {service.title || service.name}
                    </h3>
                    <p className="text-slate-400 text-xs mt-1 line-clamp-2">
                      {service.subtitle ||
                        service.tagline ||
                        service.description ||
                        "Standard landscaping specification package."}
                    </p>

                    <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-800/80 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock size={13} className="text-cyan-400 shrink-0" />
                        <span className="truncate">{service.duration || "On Assessment"}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                        <span className="truncate">{service.warranty || "Standard Guarantee"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider block">
                        Starting From
                      </span>
                      <span className="text-base font-bold text-emerald-400">
                        AED {Number(service.price || service.startingPrice || 0).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          handleToggleStatus(sId, service.status || (service.isActive ? "active" : "draft"))
                        }
                        title={service.isActive ? "Set to Draft" : "Publish Live"}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      >
                        {service.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>

                      <Link
                        href={`/dashboard/services/${sId}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 text-slate-200 hover:text-emerald-400 text-xs font-medium transition"
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </Link>

                      <button
                        onClick={() => setDeleteModal({ isOpen: true, service })}
                        className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE NEW PILLAR MODAL */}
      {isPillarModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <FolderPlus size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Create Service Pillar</h3>
                  <p className="text-[11px] text-slate-400">Add a high-level service domain category</p>
                </div>
              </div>
              <button
                onClick={() => setIsPillarModalOpen(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreatePillarSubmit} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Pillar Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Hardscaping & Masonry"
                  value={pillarFormData.title}
                  onChange={(e) =>
                    setPillarFormData({ ...pillarFormData, title: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Description / Domain Scope
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g., Structural stone pathways, retaining walls, interlocking tiles, and boundary works."
                  value={pillarFormData.description}
                  onChange={(e) =>
                    setPillarFormData({ ...pillarFormData, description: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPillarModalOpen(false)}
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/40 transition disabled:opacity-50"
                >
                  {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                  <span>Create Pillar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <Trash2 size={22} />
            </div>
            <h3 className="text-lg font-bold text-white">Delete Service Package?</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="text-white font-semibold">
                "{deleteModal.service?.title || deleteModal.service?.name}"
              </span>
              ? This action will permanently remove the package specifications from the catalog.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, service: null })}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-medium transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={actionLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium shadow-lg shadow-rose-950/50 transition disabled:opacity-50"
              >
                {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                <span>Delete Package</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}