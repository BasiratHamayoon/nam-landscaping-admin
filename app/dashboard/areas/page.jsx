"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminAreas,
  deleteAreaAction,
  toggleAreaStatusAction,
} from "@/redux/actions/areaActions";
import {
  setSearchQuery,
  setStatusFilter,
  setEmirateFilter,
  setSortBy,
  resetFilters,
} from "@/redux/slices/areaSlice";
import {
  MapPin,
  Building2,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  RefreshCw,
  Droplets,
  Users,
  Award,
  MoreVertical,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  Compass,
  AlertCircle,
} from "lucide-react";

export default function ServiceAreasPage() {
  const dispatch = useDispatch();

  // Safe inline selector that will never receive undefined
  const areasState = useSelector((state) => state.areas || state.area || {});
  const areas = areasState.areas || [];
  const filters = areasState.filters || {
    search: "",
    status: "all",
    emirate: "all",
    sortBy: "default",
  };
  const loading = Boolean(areasState.loading);
  const actionLoading = Boolean(areasState.actionLoading);
  const error = areasState.error || null;

  // Compute or read KPIs safely
  const kpis = useMemo(() => {
    if (areasState.kpis && typeof areasState.kpis === "object") {
      return areasState.kpis;
    }
    const totalZones = areas.length;
    const activeZones = areas.filter(
      (a) => (a.status || "").toLowerCase() === "active operations"
    ).length;
    const totalContracts = areas.reduce(
      (sum, a) => sum + (Number(a.activeContractsCount) || 0),
      0
    );
    return { totalZones, activeZones, totalContracts };
  }, [areasState.kpis, areas]);

  const [viewMode, setViewMode] = useState("table");
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, area: null });
  const [toastMessage, setToastMessage] = useState(null);

  const menuRef = useRef(null);

  // Close menus on outside click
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
    const saved = localStorage.getItem("maple_areas_view_mode");
    if (saved === "grid" || saved === "table") {
      setViewMode(saved);
    }
    loadData();
  }, [dispatch]);

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem("maple_areas_view_mode", mode);
  };

  const loadData = () => {
    dispatch(fetchAdminAreas());
  };

  const showToast = (text, type = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Status Toggle
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await dispatch(toggleAreaStatusAction(id, currentStatus));
      showToast("Service zone operational status updated!");
    } catch (err) {
      showToast(err.message || "Failed to update status", "error");
    }
  };

  // Delete Zone
  const handleDeleteConfirm = async () => {
    if (!deleteModal.area) return;
    const targetId =
      deleteModal.area.id || deleteModal.area.customId || deleteModal.area._id;
    try {
      await dispatch(deleteAreaAction(targetId));
      setDeleteModal({ isOpen: false, area: null });
      showToast("Service zone removed from operational coverage!");
    } catch (err) {
      showToast(err.message || "Failed to delete service zone", "error");
    }
  };

  // Filtered & Sorted Areas
  const filteredAreas = useMemo(() => {
    let result = Array.isArray(areas) ? [...areas] : [];

    if (filters.search?.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (a) =>
          (a.name || "").toLowerCase().includes(q) ||
          (a.id || "").toLowerCase().includes(q) ||
          (a.customId || "").toLowerCase().includes(q) ||
          (a.sectorCode || "").toLowerCase().includes(q) ||
          (a.description || "").toLowerCase().includes(q) ||
          (a.emirate || "").toLowerCase().includes(q)
      );
    }

    if (filters.status && filters.status !== "all") {
      result = result.filter(
        (a) => (a.status || "").toLowerCase() === filters.status.toLowerCase()
      );
    }

    if (filters.emirate && filters.emirate !== "all") {
      result = result.filter(
        (a) => (a.emirate || "").toLowerCase() === filters.emirate.toLowerCase()
      );
    }

    if (filters.sortBy === "estates-desc") {
      result.sort((a, b) => (b.activeContractsCount || 0) - (a.activeContractsCount || 0));
    } else if (filters.sortBy === "name-asc") {
      result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    return result;
  }, [areas, filters]);

  // Operational Status Badge
  const renderStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "active operations") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 text-[11px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Active Operations
        </span>
      );
    }
    if (s === "limited coverage") {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-800/60 text-amber-300 text-[11px] font-medium">
          <Clock size={12} className="text-amber-400" />
          Limited Coverage
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-400 text-[11px] font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
        {status || "Draft"}
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-24" ref={menuRef}>
      {/* Toast Alert */}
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
            <Compass size={14} />
            <span>Operational Logistics & Territories</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Service Zones & Areas We Serve
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Manage operational UAE sectors, municipal water approvals, and site engineer assignments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Layout Switcher */}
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

          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={loading}
            title="Refresh Zones"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin text-emerald-400" : ""} />
          </button>

          {/* Add Zone Button */}
          <Link
            href="/dashboard/areas/new"
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-emerald-950/40 transition active:scale-[0.98]"
          >
            <Plus size={15} />
            <span>Add Service Zone</span>
          </Link>
        </div>
      </div>

      {/* Metric Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Coverage Sectors</p>
            <p className="text-xl font-bold text-white mt-1">{kpis.totalZones || areas.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MapPin size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Active Operations</p>
            <p className="text-xl font-bold text-emerald-400 mt-1">
              {kpis.activeZones !== undefined
                ? kpis.activeZones
                : areas.filter((a) => (a.status || "").toLowerCase() === "active operations").length}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Users size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Serviced Estates</p>
            <p className="text-xl font-bold text-cyan-400 mt-1">
              {kpis.totalContracts !== undefined
                ? kpis.totalContracts
                : areas.reduce((sum, a) => sum + (Number(a.activeContractsCount) || 0), 0)}
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Award size={18} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">DEWA & Water Permits</p>
            <p className="text-xl font-bold text-amber-400 mt-1">
              {
                areas.filter((a) =>
                  (a.waterPermitStatus || "").toLowerCase().includes("approved")
                ).length
              }
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Droplets size={18} />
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
              placeholder="Search zone, sector code..."
              value={filters.search}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
            />
            {filters.search && (
              <button
                onClick={() => dispatch(setSearchQuery(""))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="relative">
            <SlidersHorizontal
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={filters.status}
              onChange={(e) => dispatch(setStatusFilter(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="all">All Operational Statuses</option>
              <option value="Active Operations">Active Operations</option>
              <option value="Limited Coverage">Limited Coverage</option>
              <option value="Draft">Draft / Inactive</option>
            </select>
          </div>

          {/* Emirate Filter */}
          <div className="relative">
            <Building2
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <select
              value={filters.emirate}
              onChange={(e) => dispatch(setEmirateFilter(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="all">All Emirates</option>
              <option value="Dubai">Dubai</option>
              <option value="Abu Dhabi">Abu Dhabi</option>
              <option value="Sharjah">Sharjah</option>
              <option value="Ajman">Ajman</option>
              <option value="Ras Al Khaimah">Ras Al Khaimah</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex gap-2">
            <select
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              <option value="default">Default Sorting</option>
              <option value="estates-desc">Active Estates (High - Low)</option>
              <option value="name-asc">Zone Title (A - Z)</option>
            </select>

            <button
              onClick={() => dispatch(resetFilters())}
              title="Reset Filters"
              className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading && areas.length === 0 ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-16 text-center">
          <RefreshCw size={28} className="animate-spin text-emerald-400 mx-auto mb-3" />
          <p className="text-white font-medium text-sm">Loading service zones...</p>
          <p className="text-slate-500 text-xs mt-1">
            Synchronizing operational sectors with The Maple Landscaping backend
          </p>
        </div>
      ) : error && areas.length === 0 ? (
        <div className="bg-slate-950 border border-rose-900/50 rounded-2xl p-12 text-center">
          <AlertCircle size={32} className="text-rose-400 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-base">Failed to Synchronize Service Zones</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">{error}</p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-slate-900 border border-slate-700 hover:border-slate-500 text-white rounded-xl text-xs font-medium transition"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredAreas.length === 0 ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-16 text-center">
          <MapPin size={36} className="text-slate-600 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-base">No Service Zones Found</h3>
          <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">
            No operational sectors match your filter parameters. Clear the query or register a new zone.
          </p>
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              onClick={() => dispatch(resetFilters())}
              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-medium transition"
            >
              Clear Filters
            </button>
            <Link
              href="/dashboard/areas/new"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition"
            >
              Register First Zone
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
                  <th className="py-4 px-5">Sector Code & Zone Name</th>
                  <th className="py-4 px-5">Emirate</th>
                  <th className="py-4 px-5">Active Estates</th>
                  <th className="py-4 px-5">Assigned Engineers</th>
                  <th className="py-4 px-5">Water Compliance</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {filteredAreas.map((area, index) => {
                  const areaId = area.id || area.customId || area._id;
                  const isBottomRow =
                    index >= filteredAreas.length - 2 && filteredAreas.length > 2;

                  return (
                    <tr
                      key={areaId || index}
                      className="hover:bg-slate-900/40 transition-colors group"
                    >
                      {/* Name & Sector Code */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {area.coverImage || area.image ? (
                              <img
                                src={area.coverImage || area.image}
                                alt={area.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <MapPin size={18} className="text-emerald-500/70" />
                            )}
                          </div>
                          <div>
                            <div className="font-mono text-[11px] font-bold text-emerald-400">
                              {area.sectorCode || "DXB-SEC-01"}
                            </div>
                            <Link
                              href={`/dashboard/areas/${areaId}`}
                              className="font-semibold text-white hover:text-emerald-400 transition text-sm leading-snug line-clamp-1 mt-0.5"
                            >
                              {area.name}
                            </Link>
                            <span className="text-[10px] text-slate-500 font-mono">
                              ID: {areaId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Emirate */}
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-medium text-[11px]">
                          <Building2 size={12} className="text-cyan-400 shrink-0" />
                          <span>{area.emirate || "Dubai"}</span>
                        </span>
                      </td>

                      {/* Active Estates */}
                      <td className="py-3.5 px-5">
                        <div className="font-semibold text-white text-sm">
                          {area.activeContractsCount || 0} Properties
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {area.avgProjectBudget || "Avg. AED 150K"}
                        </span>
                      </td>

                      {/* Lead Engineers */}
                      <td className="py-3.5 px-5">
                        <div className="text-xs text-slate-300 max-w-xs truncate">
                          {Array.isArray(area.leadEngineers) && area.leadEngineers.length > 0
                            ? area.leadEngineers.join(", ")
                            : "Site Engineers Assigned"}
                        </div>
                      </td>

                      {/* Water Compliance */}
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 text-[11px] font-medium">
                          <Droplets size={12} className="text-emerald-400 shrink-0" />
                          <span className="truncate max-w-[120px]">
                            {area.waterPermitStatus || "DEWA Approved"}
                          </span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-5">{renderStatusBadge(area.status)}</td>

                      {/* Actions Column */}
                      <td className="py-3.5 px-5 text-right relative">
                        <div className="relative inline-block text-left">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === areaId ? null : areaId);
                            }}
                            className={`p-2 rounded-lg border transition ${
                              activeMenuId === areaId
                                ? "bg-slate-800 border-slate-700 text-white"
                                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800"
                            }`}
                            title="Zone Actions"
                          >
                            <MoreVertical size={14} />
                          </button>

                          {activeMenuId === areaId && (
                            <div
                              className={`absolute right-0 w-48 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1 z-50 text-left backdrop-blur-md animate-in fade-in ${
                                isBottomRow
                                  ? "bottom-full mb-2 origin-bottom-right"
                                  : "top-full mt-2 origin-top-right"
                              }`}
                            >
                              <Link
                                href={`/dashboard/areas/${areaId}`}
                                onClick={() => setActiveMenuId(null)}
                                className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-emerald-400 hover:bg-slate-800/90 transition"
                              >
                                <Pencil size={13} className="text-emerald-400" />
                                <span>Edit Specifications</span>
                              </Link>

                              <button
                                onClick={() => {
                                  handleToggleStatus(areaId, area.status);
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:text-cyan-400 hover:bg-slate-800/90 transition text-left"
                              >
                                {area.status === "Active Operations" ? (
                                  <>
                                    <EyeOff size={13} className="text-amber-400" />
                                    <span>Limit Operations</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye size={13} className="text-emerald-400" />
                                    <span>Activate Operations</span>
                                  </>
                                )}
                              </button>

                              <div className="border-t border-slate-800 my-1"></div>
                              <button
                                onClick={() => {
                                  setDeleteModal({ isOpen: true, area });
                                  setActiveMenuId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition text-left"
                              >
                                <Trash2 size={13} className="text-rose-400" />
                                <span>Delete Zone</span>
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
          {filteredAreas.map((area, index) => {
            const areaId = area.id || area.customId || area._id;
            const displayImage = area.coverImage || area.image;

            return (
              <div
                key={areaId || index}
                className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition flex flex-col group"
              >
                {/* Image Cover */}
                <div className="relative h-44 bg-slate-900 border-b border-slate-800 overflow-hidden">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={area.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                      <MapPin size={24} className="text-emerald-500/50" />
                      <span className="text-xs">No Cover Image</span>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3">
                    <span className="font-mono text-xs font-bold bg-slate-950/90 text-emerald-400 px-2.5 py-1 rounded-lg backdrop-blur-md border border-slate-800">
                      {area.sectorCode || "DXB-SEC-01"}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3">
                    {renderStatusBadge(area.status)}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {area.emirate || "Dubai"}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">ID: {areaId}</span>
                    </div>

                    <h3 className="font-bold text-white text-base mt-1 group-hover:text-emerald-400 transition line-clamp-1">
                      {area.name}
                    </h3>
                    <p className="text-slate-400 text-xs mt-1 line-clamp-2">
                      {area.description ||
                        "Standard landscaping operational sector with municipal water infrastructure."}
                    </p>

                    <div className="space-y-2 mt-4 pt-4 border-t border-slate-800/80 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Active Estates:</span>
                        <span className="font-bold text-white">
                          {area.activeContractsCount || 0} Properties
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Water Compliance:</span>
                        <span className="font-medium text-emerald-400 flex items-center gap-1">
                          <Droplets size={12} />
                          {area.waterPermitStatus || "DEWA Approved"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-500">Lead Engineers:</span>
                        <span className="font-medium text-slate-300 truncate max-w-[160px]">
                          {Array.isArray(area.leadEngineers) && area.leadEngineers.length > 0
                            ? area.leadEngineers.join(", ")
                            : "On Assignment"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider block">
                        Est. Budget
                      </span>
                      <span className="text-sm font-bold text-emerald-400">
                        {area.avgProjectBudget || "AED 150K"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/areas/${areaId}`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800 text-slate-200 hover:text-emerald-400 text-xs font-medium transition"
                      >
                        <Pencil size={13} />
                        <span>Manage</span>
                      </Link>

                      <button
                        onClick={() => setDeleteModal({ isOpen: true, area })}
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

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <Trash2 size={22} />
            </div>
            <h3 className="text-lg font-bold text-white">Delete Service Zone?</h3>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Are you sure you want to remove{" "}
              <span className="text-white font-semibold">
                "{deleteModal.area?.name}" ({deleteModal.area?.sectorCode})
              </span>
              ? This action will remove operational routing for this territory.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, area: null })}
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
                <span>Delete Zone</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}