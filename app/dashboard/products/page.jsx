// app/dashboard/products/page.jsx
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAdminProducts,
  toggleProductStatusAction,
  deleteProductAction,
} from "@/redux/actions/productActions";
import {
  Plus,
  Search,
  Filter,
  X,
  LayoutGrid,
  Table as TableIcon,
  RefreshCw,
  MoreVertical,
  ExternalLink,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Package,
  Layers,
  TrendingDown,
  DollarSign,
  ArrowUpDown,
} from "lucide-react";

export default function ProductsPage() {
  const dispatch = useDispatch();
  const { products, stats, loading, error } = useSelector((state) => state.products);

  // View mode persistence via localStorage (defaults to table)
  const [viewMode, setViewMode] = useState("table");
  const [hasMounted, setHasMounted] = useState(false);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL"); // ALL, IN_STOCK, LOW_STOCK, OUT_OF_STOCK
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, Active, Draft
  const [sortBy, setSortBy] = useState("newest");

  // Dropdown tracking
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [deleteModalProduct, setDeleteModalProduct] = useState(null);

  // Mount logic for view persistence
  useEffect(() => {
    setHasMounted(true);
    try {
      const saved = localStorage.getItem("maple_products_view_mode");
      if (saved === "table" || saved === "grid") {
        setViewMode(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleViewChange = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem("maple_products_view_mode", mode);
    } catch {
      // Ignore storage errors
    }
  };

  // Fetch products on initial render
  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  // Close menus on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".action-menu-container")) {
        setActiveMenuId(null);
      }
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Compute available categories from products
  const availableCategories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category.trim());
    });
    return Array.from(set).sort();
  }, [products]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = p.title?.toLowerCase().includes(q);
          const matchSku = p.sku?.toLowerCase().includes(q);
          const matchCat = p.category?.toLowerCase().includes(q);
          const matchSub = p.subcategory?.toLowerCase().includes(q);
          if (!matchTitle && !matchSku && !matchCat && !matchSub) return false;
        }

        if (selectedCategory !== "ALL" && p.category !== selectedCategory) {
          return false;
        }

        if (stockFilter === "IN_STOCK") {
          const threshold = p.lowStockThreshold ?? 5;
          if (p.stock <= threshold) return false;
        } else if (stockFilter === "LOW_STOCK") {
          const threshold = p.lowStockThreshold ?? 5;
          if (p.stock <= 0 || p.stock > threshold) return false;
        } else if (stockFilter === "OUT_OF_STOCK") {
          if (p.stock > 0) return false;
        }

        if (statusFilter !== "ALL" && p.status !== statusFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "price_asc":
            return (a.price || 0) - (b.price || 0);
          case "price_desc":
            return (b.price || 0) - (a.price || 0);
          case "stock_asc":
            return (a.stock || 0) - (b.stock || 0);
          case "stock_desc":
            return (b.stock || 0) - (a.stock || 0);
          case "title_asc":
            return (a.title || "").localeCompare(b.title || "");
          case "newest":
          default:
            return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
      });
  }, [products, searchQuery, selectedCategory, stockFilter, statusFilter, sortBy]);

  const isAnyFilterActive =
    searchQuery.trim() !== "" ||
    selectedCategory !== "ALL" ||
    stockFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    sortBy !== "newest";

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setStockFilter("ALL");
    setStatusFilter("ALL");
    setSortBy("newest");
  };

  const handleToggleStatus = async (id) => {
    setActiveMenuId(null);
    await dispatch(toggleProductStatusAction(id));
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModalProduct) return;
    await dispatch(deleteProductAction(deleteModalProduct._id));
    setDeleteModalProduct(null);
  };

  return (
    <div className="space-y-6 pb-16 text-slate-100">
      {/* ======================================================== */}
      {/* 1. Header Banner & Quick Actions                         */}
      {/* ======================================================== */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              The Maple Landscaping LLC
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-white mt-1">
            Botanical Specimens & Inventory
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-0.5">
            Manage your master catalog of architectural palms, ancient olive trees, and luxury landscape materials.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => dispatch(fetchAdminProducts())}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors disabled:opacity-50"
            title="Refresh Catalog Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-400" : ""}`} />
          </button>

          {/* View Mode Toggle Switch (Table / Grid) */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => handleViewChange("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "table"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => handleViewChange("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "grid"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
          </div>

          <Link
            href="/dashboard/products/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs tracking-wide shadow-lg shadow-emerald-950 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Specimen</span>
          </Link>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Key Telemetry KPI Cards (Dark Luxury Contrast)        */}
      {/* ======================================================== */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 md:gap-4">
        {/* Total Products */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Catalog
            </span>
            <div className="p-2 rounded-xl bg-slate-800 text-slate-300">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold font-serif text-white">
            {stats?.totalProducts || products.length || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            <span className="text-emerald-400 font-semibold">
              {stats?.activeProducts ?? products.filter((p) => p.status === "Active").length}
            </span>{" "}
            specimens active
          </p>
        </div>

        {/* Total Valuation */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Holding Value
            </span>
            <div className="p-2 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold font-serif text-emerald-400">
            AED {(stats?.totalValuation || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Nursery specimen asset reserve</p>
        </div>

        {/* Low Stock Warning */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              Low Stock Alert
            </span>
            <div className="p-2 rounded-xl bg-amber-950/60 text-amber-400 border border-amber-800/40">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold font-serif text-amber-400">
            {stats?.lowStockCount ??
              products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 5)).length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Below minimum nursery threshold</p>
        </div>

        {/* Out of Stock */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
              Depleted Stock
            </span>
            <div className="p-2 rounded-xl bg-rose-950/60 text-rose-400 border border-rose-800/40">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold font-serif text-rose-400">
            {stats?.outOfStockCount ?? products.filter((p) => p.stock <= 0).length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Requires procurement requisition</p>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. High-Contrast Search & Multi-Filter Console           */}
      {/* ======================================================== */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Main Search Bar */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, SKU, or botanical type..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-800 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
            >
              <option value="ALL">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Stock Filter Dropdown */}
          <div className="md:col-span-2">
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
            >
              <option value="ALL">All Stock Levels</option>
              <option value="IN_STOCK">In Stock (Healthy)</option>
              <option value="LOW_STOCK">Low Stock (Alert)</option>
              <option value="OUT_OF_STOCK">Depleted (0 Stock)</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active (Published)</option>
              <option value="Draft">Draft (Unlisted)</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="md:col-span-2 relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium appearance-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_desc">Highest Stock</option>
              <option value="stock_asc">Lowest Stock</option>
              <option value="title_asc">Name: A to Z</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Active Filter Pills Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-slate-400">
            <span>
              Showing <strong className="text-white font-semibold">{filteredProducts.length}</strong> of{" "}
              {products.length} specimens
            </span>

            {selectedCategory !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 font-medium">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory("ALL")} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {stockFilter !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 font-medium">
                Stock: {stockFilter.replace("_", " ")}
                <button onClick={() => setStockFilter("ALL")} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 font-medium">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter("ALL")} className="hover:text-white">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {isAnyFilterActive && (
            <button
              onClick={resetAllFilters}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4. Catalog Presentation (Table / Grid)                   */}
      {/* ======================================================== */}
      {loading && products.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-slate-900 border border-slate-800">
          <RefreshCw className="w-7 h-7 animate-spin text-emerald-400 mx-auto" />
          <p className="mt-3 text-xs uppercase tracking-wider text-slate-400 font-semibold">
            Connecting to The Maple Landscaping Catalog...
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 px-4 text-center rounded-2xl bg-slate-900 border border-slate-800">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white mt-3 font-serif">
            No Botanical Specimens Found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            No specimens match your current filter parameters or search term. Try resetting your criteria.
          </p>
          {isAnyFilterActive && (
            <button
              onClick={resetAllFilters}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-all"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : hasMounted && viewMode === "table" ? (
        /* ---------------- Table View ---------------- */
        <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Specimen Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Price (AED)</th>
                  <th className="py-3.5 px-4 text-center">Nursery Stock</th>
                  <th className="py-3.5 px-4 text-center">Visibility</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {filteredProducts.map((p) => {
                  const isLowStock = p.stock > 0 && p.stock <= (p.lowStockThreshold || 5);
                  const isOutOfStock = p.stock <= 0;

                  return (
                    <tr
                      key={p._id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Specimen Details & Thumbnail */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0 border border-slate-800">
                            {p.image ? (
                              <Image
                                src={p.image}
                                alt={p.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-500">
                                <Package className="w-5 h-5" />
                              </div>
                            )}
                            {p.isFeatured && (
                              <span className="absolute top-0.5 right-0.5 px-1 py-0.2 rounded text-[8px] font-bold bg-amber-500 text-white">
                                ★
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/dashboard/products/${p._id}`}
                              className="font-medium text-white hover:text-emerald-400 transition-colors line-clamp-1"
                            >
                              {p.title}
                            </Link>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                              <span className="font-mono text-emerald-400/80">{p.sku}</span>
                              {p.dimensions && <span>• {p.dimensions}</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {p.category || "General"}
                        </span>
                        {p.subcategory && (
                          <p className="text-[10px] text-slate-400 mt-0.5 pl-0.5">{p.subcategory}</p>
                        )}
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="font-semibold text-white">
                          AED {Number(p.price || 0).toLocaleString()}
                        </div>
                        {p.comparePrice && p.comparePrice > p.price && (
                          <div className="text-[11px] text-slate-500 line-through">
                            AED {Number(p.comparePrice).toLocaleString()}
                          </div>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            isOutOfStock
                              ? "bg-rose-950/60 text-rose-300 border-rose-800/60"
                              : isLowStock
                              ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                              : "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                          }`}
                        >
                          {isOutOfStock ? (
                            <>
                              <AlertCircle className="w-3 h-3" /> Out of Stock
                            </>
                          ) : isLowStock ? (
                            <>
                              <AlertTriangle className="w-3 h-3" /> {p.stock} (Low)
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> {p.stock} Available
                            </>
                          )}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(p._id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-all border ${
                            p.status === "Active"
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/60"
                              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
                          }`}
                          title="Click to toggle status"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              p.status === "Active" ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                            }`}
                          />
                          {p.status}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="relative inline-block action-menu-container">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === p._id ? null : p._id);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {activeMenuId === p._id && (
                            <div className="absolute right-0 mt-1 w-44 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 z-30 text-left">
                              <Link
                                href={`/dashboard/products/${p._id}`}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Edit Specimen</span>
                              </Link>
                              <button
                                onClick={() => handleToggleStatus(p._id)}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>
                                  Set as {p.status === "Active" ? "Draft" : "Active"}
                                </span>
                              </button>
                              <div className="my-1 border-t border-slate-800" />
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setDeleteModalProduct(p);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-950/40 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Specimen</span>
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
        /* ---------------- Grid View ---------------- */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((p) => {
            const isLowStock = p.stock > 0 && p.stock <= (p.lowStockThreshold || 5);
            const isOutOfStock = p.stock <= 0;

            return (
              <div
                key={p._id}
                className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden">
                    {p.image ? (
                      <Image
                        src={p.image}
                        alt={p.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-600">
                        <Package className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-90" />

                    {/* Stock pill */}
                    <div className="absolute top-2.5 left-2.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md shadow-sm border ${
                          isOutOfStock
                            ? "bg-rose-950/80 text-rose-300 border-rose-800/80"
                            : isLowStock
                            ? "bg-amber-950/80 text-amber-300 border-amber-800/80"
                            : "bg-emerald-950/80 text-emerald-300 border-emerald-800/80"
                        }`}
                      >
                        {isOutOfStock ? "Out of Stock" : `${p.stock} in Nursery`}
                      </span>
                    </div>

                    {/* Featured star */}
                    {p.isFeatured && (
                      <div className="absolute top-2.5 right-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white shadow-sm">
                          Featured
                        </span>
                      </div>
                    )}

                    {/* Bottom overlay: SKU and Category */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white">
                      <span className="font-mono text-emerald-400">{p.sku}</span>
                      <span className="truncate max-w-[120px] font-medium text-slate-300">{p.category}</span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 space-y-2">
                    <Link
                      href={`/dashboard/products/${p._id}`}
                      className="font-serif font-bold text-sm text-white hover:text-emerald-400 transition-colors line-clamp-1"
                    >
                      {p.title}
                    </Link>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description || "No botanical narrative provided."}
                    </p>

                    <div className="pt-2 flex items-baseline justify-between border-t border-slate-800">
                      <div>
                        <span className="text-xs font-bold text-white">
                          AED {Number(p.price || 0).toLocaleString()}
                        </span>
                        {p.comparePrice && p.comparePrice > p.price && (
                          <span className="ml-1.5 text-[11px] text-slate-500 line-through">
                            AED {Number(p.comparePrice).toLocaleString()}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleToggleStatus(p._id)}
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          p.status === "Active"
                            ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }`}
                      >
                        {p.status}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid Card Footer Actions */}
                <div className="p-3 bg-slate-950/50 border-t border-slate-800 flex items-center justify-between">
                  <Link
                    href={`/dashboard/products/${p._id}`}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Link>

                  <button
                    onClick={() => setDeleteModalProduct(p)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. Delete Specimen Confirmation Modal                    */}
      {/* ======================================================== */}
      {deleteModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-950/60 text-rose-400 border border-rose-800/50 flex items-center justify-center">
              <Trash2 className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-serif font-bold text-white">
                Delete Botanical Specimen
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Are you sure you want to permanently remove{" "}
                <strong className="text-white">"{deleteModalProduct.title}"</strong> from The Maple Landscaping master catalog?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalProduct(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md shadow-rose-950"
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