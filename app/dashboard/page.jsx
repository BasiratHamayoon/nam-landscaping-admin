// app/dashboard/page.jsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
  TrendingUp,
  Briefcase,
  ShoppingBag,
  Sparkles,
  ArrowUpRight,
  Filter,
  CheckCircle2,
  Clock,
  Phone,
  Calendar,
  Layers,
  RefreshCw,
  Building2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { selectDashboard } from "@/redux/slices/dashboardSlice";
import { fetchDashboard, markInquiryRead } from "@/redux/actions/dashboardActions";

export default function DashboardPage() {
  const dispatch = useDispatch();
  const {
    timeframe,
    metricsByTimeframe,
    revenueChart,
    serviceBreakdown,
    recentOrders,
    recentInquiries,
    loading,
  } = useSelector(selectDashboard);

  const [localFilter, setLocalFilter] = useState("All");

  // Fetch initial dashboard metrics on first render or refresh
  useEffect(() => {
    dispatch(fetchDashboard(timeframe || "month"));
  }, [dispatch, timeframe]);

  const handleTimeframeChange = (tf) => {
    dispatch(fetchDashboard(tf));
  };

  const currentMetrics = metricsByTimeframe?.[timeframe] || {
    revenue: "AED 0",
    revenueChange: "+0%",
    activeProjects: "0 Projects",
    projectsChange: "+0",
    storeOrders: "0 Orders",
    ordersChange: "+0",
    consultations: "0 Leads",
    consultationsChange: "+0",
  };

  const filteredOrders =
    localFilter === "All"
      ? recentOrders || []
      : (recentOrders || []).filter((ord) => ord.status === localFilter);

  return (
    <div className="space-y-6 text-slate-100 pb-16">
      {/* ======================================================== */}
      {/* 1. Top Executive Banner & Timeframe Controls             */}
      {/* ======================================================== */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              The Maple Landscaping LLC • Executive Intelligence
            </span>
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Executive Operations Matrix
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time financial telemetry, royal estate contracts & active nursery procurement
          </p>
        </div>

        {/* Timeframe & Manual Refresh Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(fetchDashboard(timeframe))}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
            title="Refresh Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-emerald-400" : ""}`} />
          </button>

          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
            {["week", "month", "year"].map((tf) => (
              <button
                key={tf}
                onClick={() => handleTimeframeChange(tf)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                  timeframe === tf
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. Primary KPI Cards Grid (High-Contrast Obsidian)       */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Gross Revenue */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Gross Revenue
            </span>
            <div className="rounded-xl bg-emerald-950/70 border border-emerald-800/50 p-2 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-serif text-white tracking-tight">
              {currentMetrics.revenue}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-400">
                <ArrowUpRight className="h-3 w-3" /> {currentMetrics.revenueChange}
              </span>
              <span className="text-[11px] text-slate-500">vs prev cycle</span>
            </div>
          </div>
        </div>

        {/* Active Contracts */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Contracts
            </span>
            <div className="rounded-xl bg-teal-950/70 border border-teal-800/50 p-2 text-teal-400">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-serif text-white tracking-tight">
              {currentMetrics.activeProjects}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center text-xs font-semibold text-teal-400">
                {currentMetrics.projectsChange}
              </span>
              <span className="text-[11px] text-slate-500">under execution</span>
            </div>
          </div>
        </div>

        {/* Store Purchases */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Store Purchases
            </span>
            <div className="rounded-xl bg-blue-950/70 border border-blue-800/50 p-2 text-blue-400">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-serif text-white tracking-tight">
              {currentMetrics.storeOrders}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center text-xs font-semibold text-blue-400">
                {currentMetrics.ordersChange}
              </span>
              <span className="text-[11px] text-slate-500">procurement orders</span>
            </div>
          </div>
        </div>

        {/* VIP Consultations */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Consultations
            </span>
            <div className="rounded-xl bg-amber-950/70 border border-amber-800/50 p-2 text-amber-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold font-serif text-white tracking-tight">
              {currentMetrics.consultations}
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center text-xs font-semibold text-amber-400">
                {currentMetrics.consultationsChange}
              </span>
              <span className="text-[11px] text-slate-500">pipeline leads</span>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 3. Charts & Division Share Breakdown                     */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Revenue Trajectory Chart (2 cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-2 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Revenue Trajectory & Targets
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Monthly gross output against UAE estate expansion projections
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/50">
              Target 118% On-Track
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `AED ${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#020617",
                    borderColor: "#334155",
                    borderRadius: "14px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.7)",
                    fontSize: "12px",
                    color: "#f8fafc",
                    padding: "10px 14px",
                  }}
                  itemStyle={{ color: "#34d399", fontWeight: "600" }}
                  formatter={(value) => [`AED ${Number(value).toLocaleString()}`, "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Division Share Breakdown (1 col) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Revenue by Division
              </h2>
              <Layers className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-xs text-slate-400 mb-5">Share across commercial & residential sectors</p>

            <div className="space-y-4">
              {serviceBreakdown && serviceBreakdown.length > 0 ? (
                serviceBreakdown.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200 truncate max-w-[180px]">
                        {item.name}
                      </span>
                      <span className="font-semibold text-white">{item.share}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: item.share,
                          backgroundColor: item.color || "#10b981",
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-slate-500">
                  No division records found
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Primary Focus:</span>
            <span className="font-semibold text-emerald-400">Turnkey Villa Architecture</span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4. Orders Table & VIP Consultation Feed                  */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders / Contracts (2 cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-2 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                Recent Contracts & Orders
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Live execution & procurement stream</p>
            </div>

            {/* Filter Buttons */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {["All", "In Progress", "Completed", "Pending"].map((st) => (
                <button
                  key={st}
                  onClick={() => setLocalFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    localFilter === st
                      ? "bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 pl-3">Contract ID</th>
                  <th className="py-3">Client</th>
                  <th className="py-3">Service</th>
                  <th className="py-3">Amount</th>
                  <th className="py-3 pr-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredOrders && filteredOrders.length > 0 ? (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="py-3.5 pl-3 font-mono text-emerald-400 font-medium">
                        <Link href={ord.href || "#"} className="hover:underline">
                          {ord.id}
                        </Link>
                      </td>
                      <td className="py-3.5 font-semibold text-slate-200">{ord.client}</td>
                      <td className="py-3.5 text-slate-400">{ord.service}</td>
                      <td className="py-3.5 font-semibold text-white">{ord.amount}</td>
                      <td className="py-3.5 pr-3 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            ord.status === "Completed"
                              ? "bg-emerald-950/70 text-emerald-300 border-emerald-800/60"
                              : ord.status === "In Progress"
                              ? "bg-blue-950/70 text-blue-300 border-blue-800/60"
                              : "bg-amber-950/70 text-amber-300 border-amber-800/60"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No contracts matching filter criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* VIP Inquiries Stream (1 col) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-white">
                VIP Consultations
              </h2>
              <Link
                href="/dashboard/inquiries"
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                View All
              </Link>
            </div>
            <p className="text-xs text-slate-400 mb-4">Prospective residential inquiries</p>

            <div className="space-y-2.5">
              {recentInquiries && recentInquiries.length > 0 ? (
                recentInquiries.map((inq) => (
                  <div
                    key={inq.id}
                    onClick={() => dispatch(markInquiryRead(inq.id))}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      inq.unread
                        ? "border-emerald-600/50 bg-emerald-950/30 hover:border-emerald-500"
                        : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {inq.unread && (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                        <span className="font-semibold text-xs text-slate-100">{inq.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{inq.time}</span>
                    </div>

                    <p className="text-xs text-emerald-400 font-medium mt-1">{inq.service}</p>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                      <span>{inq.area}</span>
                      <span className="font-semibold text-slate-200">{inq.budget}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-xs text-slate-500">
                  No new consultations registered
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800/80 text-center">
            <Link
              href="/dashboard/inquiries"
              className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
            >
              Manage all client consultation requests →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}