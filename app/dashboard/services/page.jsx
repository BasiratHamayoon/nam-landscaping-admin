"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminServices,
  toggleServiceStatusAction,
  deleteServiceAction,
  createPillarAction,
} from "@/redux/actions/serviceActions";
import {
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Layers,
  DollarSign,
  TrendingUp,
  Clock,
  Sparkles,
  LayoutGrid,
  List,
  AlertCircle,
  X,
  RotateCcw,
} from "lucide-react";

export default function ServicesDashboardPage() {
  const dispatch = useDispatch();

  const servicesState = useSelector((state) => state.services || state.service || {});
  const { services = [], pillars = [], loading = false } = servicesState;

  // Filter & Layout States
  const [viewMode, setViewMode] = useState("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPillar, setSelectedPillar] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Interaction States
  const [actionMenuOpenId, setActionMenuOpenId] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState({ type: null, message: "" });

  // Quick Pillar Modal
  const [showPillarModal, setShowPillarModal] = useState(false);
  const [newPillarName, setNewPillarName] = useState("");
  const [newPillarDesc, setNewPillarDesc] = useState("");
  const [creatingPillar, setCreatingPillar] = useState(false);

  const loadData = () => {
    dispatch(fetchAdminServices());
  };

  useEffect(() => {
    loadData();
    const saved = localStorage.getItem("maple_services_view_mode");
    if (saved) setViewMode(saved);
  }, [dispatch]);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".action-menu-container")) {
        setActionMenuOpenId(null);
      }
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem("maple_services_view_mode", mode);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedPillar("all");
    setSelectedStatus("all");
    setSortBy("newest");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedPillar !== "all" ||
    selectedStatus !== "all" ||
    sortBy !== "newest";

  // KPIs
  const stats = useMemo(() => {
    const total = services.length;
    const active = services.filter((s) => (s.status || "").toLowerCase() === "active").length;
    const pillarCount = pillars.length;
    const avgPrice =
      total > 0
        ? Math.round(
            services.reduce((acc, curr) => acc + (Number(curr.price) || Number(curr.startingPrice) || 0), 0) / total
          )
        : 0;
    return { total, active, pillarCount, avgPrice };
  }, [services, pillars]);

  // Filtered Services List
  const filteredServices = useMemo(() => {
    return services
      .filter((s) => {
        const title = (s.title || s.name || "").toLowerCase();
        const desc = (s.shortDescription || s.description || "").toLowerCase();
        const query = searchQuery.toLowerCase();
        const matchesSearch = !searchQuery.trim() || title.includes(query) || desc.includes(query);

        const pillarId = typeof s.pillar === "object" ? s.pillar?._id : s.pillar || s.pillarId;
        const matchesPillar =
          selectedPillar === "all" ||
          String(pillarId) === String(selectedPillar) ||
          String(s.pillarSlug) === String(selectedPillar);

        const curStatus = (s.status || "").toLowerCase();
        const matchesStatus =
          selectedStatus === "all" || curStatus === selectedStatus.toLowerCase();

        return matchesSearch && matchesPillar && matchesStatus;
      })
      .sort((a, b) => {
        const priceA = Number(a.price) || Number(a.startingPrice) || 0;
        const priceB = Number(b.price) || Number(b.startingPrice) || 0;
        if (sortBy === "newest") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        if (sortBy === "oldest") return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        if (sortBy === "price_high") return priceB - priceA;
        if (sortBy === "price_low") return priceA - priceB;
        if (sortBy === "name_asc") return (a.title || "").localeCompare(b.title || "");
        return 0;
      });
  }, [services, searchQuery, selectedPillar, selectedStatus, sortBy]);

  // Status Toggle
  const handleToggleStatus = async (service) => {
    try {
      const cur = (service.status || "draft").toLowerCase();
      await dispatch(toggleServiceStatusAction(service._id || service.id, cur));
      setNotification({
        type: "success",
        message: `Package status updated to ${cur === "active" ? "Draft" : "Active"}.`,
      });
      setTimeout(() => setNotification({ type: null, message: "" }), 3500);
    } catch (err) {
      setNotification({ type: "error", message: err.message || "Failed to update status." });
    }
  };

  // Delete Service
  const handleDeleteConfirm = async () => {
    if (!serviceToDelete) return;
    setIsDeleting(true);
    try {
      await dispatch(deleteServiceAction(serviceToDelete._id || serviceToDelete.id));
      setNotification({ type: "success", message: "Service package deleted." });
      setServiceToDelete(null);
      setTimeout(() => setNotification({ type: null, message: "" }), 3500);
    } catch (err) {
      setNotification({ type: "error", message: err.message || "Failed to delete service." });
    } finally {
      setIsDeleting(false);
    }
  };

  // Create Pillar
  const handleCreatePillar = async (e) => {
    e.preventDefault();
    if (!newPillarName.trim()) return;
    setCreatingPillar(true);
    try {
      await dispatch(
        createPillarAction({ name: newPillarName.trim(), description: newPillarDesc.trim() })
      );
      setShowPillarModal(false);
      setNewPillarName("");
      setNewPillarDesc("");
      setNotification({ type: "success", message: "Service Pillar category created." });
      setTimeout(() => setNotification({ type: null, message: "" }), 3500);
    } catch (err) {
      setNotification({ type: "error", message: err.message || "Failed to create pillar." });
    } finally {
      setCreatingPillar(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Toast Notification */}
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

      {/* Top Header with Layout Switcher like Product Page */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Services Catalog
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
              {filteredServices.length} Active Packages
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            The Maple Landscaping LLC &bull; Manage architectural landscape design, swimming pool, and softscaping packages
          </p>
        </div>

        {/* Action Controls & Top Layout Switcher */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Top Grid / Table Layout Switcher */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => handleViewModeChange("table")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === "table"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
              title="Table View"
            >
              <List size={14} />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              onClick={() => handleViewModeChange("grid")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                viewMode === "grid"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
              title="Grid View"
            >
              <LayoutGrid size={14} />
              <span className="hidden sm:inline">Grid</span>
            </button>
          </div>

          <button
            onClick={() => setShowPillarModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 transition text-sm font-medium"
          >
            <Layers size={16} className="text-emerald-400" />
            <span>New Pillar</span>
          </button>

          <button
            onClick={loadData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 transition disabled:opacity-50"
            title="Refresh database"
          >
            <RefreshCw size={16} className={loading ? "animate-spin text-emerald-400" : ""} />
          </button>

          <Link
            href="/dashboard/services/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-950/50 transition"
          >
            <Plus size={16} />
            <span>Add Service</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Packages</p>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 font-mono">{stats.total}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
            <Layers size={20} />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Service Pillars</p>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 font-mono">{stats.pillarCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-950/80 border border-teal-800/60 flex items-center justify-center text-teal-400">
            <Sparkles size={20} />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live & Active</p>
            <h3 className="text-xl sm:text-2xl font-bold text-emerald-400 mt-1 font-mono">{stats.active}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between shadow-lg">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Investment</p>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 font-mono">
              AED {stats.avgPrice.toLocaleString()}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-800/60 flex items-center justify-center text-amber-400">
            <DollarSign size={20} />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, scope, features..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500/60 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
            <select
              value={selectedPillar}
              onChange={(e) => setSelectedPillar(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-sm focus:outline-none focus:border-emerald-500/60"
            >
              <option value="all">All Service Pillars</option>
              {pillars.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.title || p.name}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-sm focus:outline-none focus:border-emerald-500/60"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-sm focus:outline-none focus:border-emerald-500/60"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_high">Price: High to Low</option>
              <option value="price_low">Price: Low to High</option>
              <option value="name_asc">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-6 flex-wrap animate-fade-in">
          <span className="text-xs font-semibold text-slate-400">Active Filters:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs">
              Search: "{searchQuery}"
              <button onClick={() => setSearchQuery("")} className="hover:text-rose-400">
                <X size={12} />
              </button>
            </span>
          )}
          {selectedPillar !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs">
              Pillar: {pillars.find((p) => (p._id || p.id) === selectedPillar)?.title || selectedPillar}
              <button onClick={() => setSelectedPillar("all")} className="hover:text-rose-400">
                <X size={12} />
              </button>
            </span>
          )}
          {selectedStatus !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs capitalize">
              Status: {selectedStatus}
              <button onClick={() => setSelectedStatus("all")} className="hover:text-rose-400">
                <X size={12} />
              </button>
            </span>
          )}
          <button
            onClick={handleResetFilters}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 ml-1"
          >
            <RotateCcw size={12} /> Clear All Filters
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {loading && filteredServices.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
          <RefreshCw className="animate-spin text-emerald-400 w-8 h-8" />
          <p className="text-sm font-medium">Synchronizing service catalog with database...</p>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="text-center py-16 px-4 bg-slate-900/60 rounded-2xl border border-slate-800/80">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Services Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-5">
            {hasActiveFilters
              ? "No services match your active search and filter criteria."
              : "Get started by publishing your first architectural landscaping package."}
          </p>
          <div className="flex items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-semibold"
              >
                Reset Filters
              </button>
            )}
            <Link
              href="/dashboard/services/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              <Plus size={14} /> Create Package
            </Link>
          </div>
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW - CLEAN ACTION COLUMN WITHOUT COPY ICON */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                  <th className="py-3.5 px-4">Service Details</th>
                  <th className="py-3.5 px-4">Pillar</th>
                  <th className="py-3.5 px-4">Investment</th>
                  <th className="py-3.5 px-4">Timeline</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {filteredServices.map((service) => {
                  const sId = service._id || service.id;
                  const curStatus = (service.status || "active").toLowerCase();

                  const pillarObj = pillars.find(
                    (p) =>
                      (p._id || p.id) === service.pillar ||
                      (p._id || p.id) === service.pillarId ||
                      p.slug === service.pillarSlug
                  );
                  const pillarTitle =
                    service.parentName ||
                    pillarObj?.title ||
                    pillarObj?.name ||
                    (typeof service.pillar === "object" ? service.pillar?.title : "General");

                  // Safe Image Extraction
                  const displayImage =
                    service.coverImage ||
                    service.image ||
                    (Array.isArray(service.galleryImages) && service.galleryImages[0]) ||
                    (Array.isArray(service.images) && service.images[0]) ||
                    "";

                  const priceDisplay = Number(service.price) || Number(service.startingPrice) || 0;

                  return (
                    <tr
                      key={sId}
                      className="hover:bg-slate-800/40 transition group"
                    >
                      {/* Service Details & Image */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0 relative">
                            {displayImage ? (
                              <img
                                src={displayImage}
                                alt={service.title || "Service"}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                  e.target.nextElementSibling.style.display = "flex";
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: displayImage ? "none" : "flex" }}
                              className="w-full h-full items-center justify-center text-slate-600 bg-slate-950"
                            >
                              <Layers size={18} />
                            </div>
                          </div>
                          <div className="min-w-0 max-w-xs sm:max-w-md">
                            <Link
                              href={`/dashboard/services/${sId}`}
                              className="font-semibold text-slate-100 hover:text-emerald-400 transition truncate block"
                            >
                              {service.title || service.name}
                            </Link>
                            <p className="text-xs text-slate-400 truncate mt-0.5">
                              {service.shortDescription || service.description || "Architectural service package."}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Pillar */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-medium text-slate-300">
                          <Layers size={12} className="text-emerald-400" />
                          {pillarTitle}
                        </span>
                      </td>

                      {/* Investment */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-200">
                        {priceDisplay > 0
                          ? `AED ${priceDisplay.toLocaleString()}`
                          : "Custom Quote"}
                      </td>

                      {/* Timeline */}
                      <td className="py-3.5 px-4 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1.5 text-slate-400">
                          <Clock size={12} />
                          {service.duration || "On Assessment"}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize border ${
                            curStatus === "active"
                              ? "bg-emerald-950/80 text-emerald-400 border-emerald-800/60"
                              : "bg-amber-950/80 text-amber-400 border-amber-800/60"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              curStatus === "active" ? "bg-emerald-400" : "bg-amber-400"
                            }`}
                          />
                          {curStatus}
                        </span>
                      </td>

                      {/* ACTIONS COLUMN - NO COPY ICON, MATCHES PRODUCT TABLE */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Direct Edit */}
                          <Link
                            href={`/dashboard/services/${sId}`}
                            className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-100 hover:border-slate-700 transition"
                            title="Edit Service"
                          >
                            <Edit2 size={14} />
                          </Link>

                          {/* Action Menu Dropdown */}
                          <div className="relative action-menu-container">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActionMenuOpenId(actionMenuOpenId === sId ? null : sId);
                              }}
                              className={`p-2 rounded-lg border transition ${
                                actionMenuOpenId === sId
                                  ? "bg-slate-800 text-emerald-400 border-emerald-500/40"
                                  : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                              }`}
                              title="Options"
                            >
                              <MoreVertical size={14} />
                            </button>

                            {actionMenuOpenId === sId && (
                              <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 z-30 animate-fade-in divide-y divide-slate-800/80">
                                <div className="py-1">
                                  <Link
                                    href={`/dashboard/services/${sId}`}
                                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition"
                                  >
                                    <Edit2 size={13} />
                                    <span>Edit Specifications</span>
                                  </Link>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleToggleStatus(service);
                                      setActionMenuOpenId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition text-left"
                                  >
                                    {curStatus === "active" ? (
                                      <>
                                        <XCircle size={13} className="text-amber-400" />
                                        <span>Set as Draft</span>
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle2 size={13} className="text-emerald-400" />
                                        <span>Publish (Active)</span>
                                      </>
                                    )}
                                  </button>
                                </div>

                                <div className="py-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setServiceToDelete(service);
                                      setActionMenuOpenId(null);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition text-left"
                                  >
                                    <Trash2 size={13} />
                                    <span>Delete Package</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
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
          {filteredServices.map((service) => {
            const sId = service._id || service.id;
            const curStatus = (service.status || "active").toLowerCase();
            const displayImage =
              service.coverImage ||
              service.image ||
              (Array.isArray(service.galleryImages) && service.galleryImages[0]) ||
              "";

            const pillarObj = pillars.find(
              (p) =>
                (p._id || p.id) === service.pillar ||
                (p._id || p.id) === service.pillarId ||
                p.slug === service.pillarSlug
            );
            const pillarTitle =
              service.parentName ||
              pillarObj?.title ||
              pillarObj?.name ||
              "Architectural";

            const priceDisplay = Number(service.price) || Number(service.startingPrice) || 0;

            return (
              <div
                key={sId}
                className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col justify-between hover:border-slate-700 transition group shadow-xl"
              >
                <div>
                  <div className="relative h-48 bg-slate-950 overflow-hidden">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={service.title || "Service"}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextElementSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <div
                      style={{ display: displayImage ? "none" : "flex" }}
                      className="w-full h-full items-center justify-center text-slate-700 bg-slate-950"
                    >
                      <Layers size={36} />
                    </div>

                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold capitalize border backdrop-blur-md ${
                        curStatus === "active"
                          ? "bg-emerald-950/90 text-emerald-300 border-emerald-800/80"
                          : "bg-amber-950/90 text-amber-300 border-amber-800/80"
                      }`}
                    >
                      {curStatus}
                    </span>

                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 text-slate-200 text-xs font-medium border border-slate-800 backdrop-blur-md flex items-center gap-1.5">
                      <Layers size={11} className="text-emerald-400" />
                      {pillarTitle}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <Link
                      href={`/dashboard/services/${sId}`}
                      className="font-bold text-slate-100 text-base leading-snug line-clamp-1 group-hover:text-emerald-400 transition"
                    >
                      {service.title || service.name}
                    </Link>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {service.shortDescription || service.description || "No description provided."}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0 mt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">
                      Turnkey Investment
                    </span>
                    <span className="font-mono text-sm font-bold text-emerald-400">
                      {priceDisplay > 0
                        ? `AED ${priceDisplay.toLocaleString()}`
                        : "Custom Quote"}
                    </span>
                  </div>

                  {/* Card Actions: Edit & Delete Only (No Copy Icon) */}
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/dashboard/services/${sId}`}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-emerald-400 transition"
                      title="Edit Service"
                    >
                      <Edit2 size={14} />
                    </Link>
                    <button
                      onClick={() => setServiceToDelete(service)}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400 transition"
                      title="Delete Service"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {serviceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400 mb-3">
              <AlertCircle size={24} />
              <h3 className="text-lg font-bold text-slate-100">Delete Service Package?</h3>
            </div>
            <p className="text-sm text-slate-300 mb-6 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-white">"{serviceToDelete.title || serviceToDelete.name}"</span>?
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setServiceToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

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

            <form onSubmit={handleCreatePillar} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Pillar Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newPillarName}
                  onChange={(e) => setNewPillarName(e.target.value)}
                  placeholder="e.g. Architectural Pools & Water Features"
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
                  placeholder="Comprehensive landscape architecture, swimming pool installation..."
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