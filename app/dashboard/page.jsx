"use client"

import { useState } from "react"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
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
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { selectDashboard } from "@/redux/slices/dashboardSlice"
import { fetchDashboard, markInquiryRead } from "@/redux/actions/dashboardActions"

export default function DashboardPage() {
  const dispatch = useDispatch()
  const {
    timeframe,
    metricsByTimeframe,
    revenueChart,
    serviceBreakdown,
    recentOrders,
    recentInquiries,
    loading,
  } = useSelector(selectDashboard)

  const [localFilter, setLocalFilter] = useState("All")

  const handleTimeframeChange = (tf) => {
    dispatch(fetchDashboard(tf))
  }

  const currentMetrics = metricsByTimeframe?.[timeframe] || {
    revenue: "AED 0",
    revenueChange: "+0%",
    activeProjects: "0 Projects",
    projectsChange: "+0",
    storeOrders: "0 Orders",
    ordersChange: "+0",
    consultations: "0 Leads",
    consultationsChange: "+0",
  }

  const filteredOrders =
    localFilter === "All"
      ? recentOrders
      : recentOrders.filter((ord) => ord.status === localFilter)

  return (
    <div className="space-y-6">
      {/* Top Banner / Timeframe Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Executive Operations
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time financial telemetry & active landscape contracts
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
          {["week", "month", "year"].map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                timeframe === tf
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Revenue</span>
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white font-serif">{currentMetrics.revenue}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> {currentMetrics.revenueChange} vs prev
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Contracts</span>
            <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">{currentMetrics.activeProjects}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-teal-400">
              {currentMetrics.projectsChange}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Store Purchases</span>
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">{currentMetrics.storeOrders}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-400">
              {currentMetrics.ordersChange}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Consultations</span>
            <div className="rounded-xl bg-amber-500/10 p-2 text-amber-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white">{currentMetrics.consultations}</p>
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
              {currentMetrics.consultationsChange}
            </span>
          </div>
        </div>
      </div>

      {/* Charts & Breakdown Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Revenue Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Revenue Trajectory & Targets
              </h2>
              <p className="text-xs text-slate-400">Monthly gross output against 118% target projection</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChart} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `AED ${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090d16",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                  formatter={(value) => [`AED ${Number(value).toLocaleString()}`, "Amount"]}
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

        {/* Division Share Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-white mb-1">
            Revenue by Division
          </h2>
          <p className="text-xs text-slate-400 mb-4">Top commercial & residential sectors</p>

          <div className="space-y-4">
            {serviceBreakdown && serviceBreakdown.length > 0 ? (
              serviceBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200 truncate max-w-[180px]">
                      {item.name}
                    </span>
                    <span className="text-slate-400">{item.share}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: item.share,
                        backgroundColor: item.color || "#10b981",
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No division data recorded</p>
            )}
          </div>
        </div>
      </div>

      {/* Orders Table & VIP Consultation Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders / Contracts (2 cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Recent Contracts & Orders
              </h2>
              <p className="text-xs text-slate-400">Live execution & procurement stream</p>
            </div>

            <div className="flex items-center gap-1.5">
              {["All", "In Progress", "Completed", "Pending"].map((st) => (
                <button
                  key={st}
                  onClick={() => setLocalFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    localFilter === st
                      ? "bg-slate-800 text-emerald-400 border border-slate-700"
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
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Contract ID</th>
                  <th className="pb-3">Client</th>
                  <th className="pb-3">Service</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders && filteredOrders.length > 0 ? (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-900/60 transition group">
                      <td className="py-3 pl-2 font-mono text-emerald-400">
                        <Link href={ord.href} className="hover:underline">
                          {ord.id}
                        </Link>
                      </td>
                      <td className="py-3 font-semibold text-slate-200">{ord.client}</td>
                      <td className="py-3 text-slate-400">{ord.service}</td>
                      <td className="py-3 font-medium text-white">{ord.amount}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            ord.status === "Completed"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : ord.status === "In Progress"
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No contracts matching filter
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* VIP Inquiries Stream */}
        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                VIP Consultations
              </h2>
              <p className="text-xs text-slate-400">Prospective residential inquiries</p>
            </div>
            <Link
              href="/dashboard/inquiries"
              className="text-xs font-medium text-emerald-400 hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentInquiries && recentInquiries.length > 0 ? (
              recentInquiries.map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => dispatch(markInquiryRead(inq.id))}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    inq.unread
                      ? "border-emerald-500/30 bg-emerald-950/20 hover:border-emerald-500/50"
                      : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-200">{inq.name}</span>
                    <span className="text-[10px] text-slate-400">{inq.time}</span>
                  </div>
                  <p className="text-xs text-emerald-400 font-medium mt-1">{inq.service}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                    <span>{inq.area}</span>
                    <span className="font-semibold text-slate-300">{inq.budget}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No consultations registered</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}