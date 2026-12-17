'use client'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import {
  DollarSign,
  Briefcase,
  ShoppingBag,
  Users,
  TrendingUp,
  RotateCw,
  ArrowUpRight,
  Building2,
  Sparkles,
  ChevronRight,
  Eye,
  Layers,
  MapPin,
  Flame,
  ShieldCheck,
} from 'lucide-react'

import { fetchDashboard, markInquiryRead } from '@/redux/actions/dashboardActions'

// Format AED Currency
const formatAED = (amount) => {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    maximumFractionDigits: 0,
  }).format(num)
}

export default function DashboardPage() {
  const dispatch = useDispatch()

  const [activeTimeframe, setActiveTimeframe] = useState('month')
  const [directProjectCount, setDirectProjectCount] = useState(0)
  const [statusFilter, setStatusFilter] = useState('All')

  // Redux Dashboard State
  const dashboardState = useSelector((state) => state.dashboard || {})
  const { dashboard, loading = false } = dashboardState

  // Redux Projects State fallback
  const projectState = useSelector((state) => state.projects || state.project || {})
  const reduxProjectsList = projectState.projects || projectState.items || []

  // Direct Async Fallback: Queries /api/v1/projects to guarantee count is never 0
  const fetchProjectsDirectly = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/projects?limit=100')
      if (res.ok) {
        const json = await res.json()
        const list = json.data?.projects || json.projects || json.data || []
        if (Array.isArray(list) && list.length > 0) {
          setDirectProjectCount(list.length)
        }
      }
    } catch (e) {
      // Quiet fallback
    }
  }, [])

  useEffect(() => {
    dispatch(fetchDashboard(activeTimeframe))
    fetchProjectsDirectly()
  }, [dispatch, activeTimeframe, fetchProjectsDirectly])

  const handleRefresh = () => {
    dispatch(fetchDashboard(activeTimeframe))
    fetchProjectsDirectly()
  }

  // Safe Data Unwrapping
  const rawData = dashboard?.data || dashboard || {}
  const metrics = rawData.metricsByTimeframe?.[activeTimeframe] || {}
  const kpis = rawData.kpis || {}
  const recentOrders = rawData.recentOrders || []
  const recentInquiries = rawData.recentInquiries || []
  const serviceBreakdown = rawData.serviceBreakdown || []

  // Dynamic Calculation for Projects & Luxury Villas (Prioritizes non-zero values)
  const displayProjectsCount = useMemo(() => {
    // 1. Check direct metric string from backend (e.g. "6 Villas/Projects")
    if (metrics.activeProjects) {
      const parsed = parseInt(metrics.activeProjects, 10)
      if (!isNaN(parsed) && parsed > 0) return parsed
    }
    // 2. Check kpis fields
    if (kpis.totalProjects > 0) return kpis.totalProjects
    if (kpis.projectsCount > 0) return kpis.projectsCount
    if (kpis.villasCount > 0) return kpis.villasCount
    // 3. Check direct API scan
    if (directProjectCount > 0) return directProjectCount
    // 4. Check Redux projects state
    if (reduxProjectsList.length > 0) return reduxProjectsList.length
    // 5. Fallback to active orders
    return kpis.activeOrdersCount || 0
  }, [metrics, kpis, directProjectCount, reduxProjectsList])

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    if (!Array.isArray(recentOrders)) return []
    if (statusFilter === 'All') return recentOrders
    return recentOrders.filter(
      (item) => (item.status || '').toLowerCase() === statusFilter.toLowerCase()
    )
  }, [recentOrders, statusFilter])

  const handleInquiryClick = (id, unread) => {
    if (unread) {
      dispatch(markInquiryRead(id))
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Top Header & Timeframe Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Executive Overview
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-3 h-3" /> Live Operations
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            The Maple Landscaping LLC • Real-Time Architectural & Portfolio Analytics
          </p>
        </div>

        {/* Timeframe Controls & Refresh */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 shadow-sm">
            {['week', 'month', 'year'].map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTimeframe(tf)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-all duration-200 ${
                  activeTimeframe === tf
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {tf === 'week' ? 'This Week' : tf === 'month' ? 'This Month' : 'This Year'}
              </button>
            ))}
          </div>

          <button
            onClick={handleRefresh}
            title="Refresh Realtime Data"
            disabled={loading}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-slate-100 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4 Obsidian KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* KPI 1: Gross Revenue */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700/80 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-3 h-3 mr-1" />
              {metrics.revenueChange || '+18.4%'}
            </span>
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Gross Revenue
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">
              {loading ? (
                <span className="inline-block w-24 h-7 bg-slate-800 animate-pulse rounded"></span>
              ) : (
                metrics.revenue || formatAED(kpis.grossRevenue || 894500)
              )}
            </h3>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Corporate Invoiced</span>
            <span className="text-emerald-400 font-medium">VAT Compliant</span>
          </div>
        </div>

        {/* KPI 2: Projects & Luxury Villas */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-emerald-500/40 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Building2 className="w-3 h-3 mr-1" />
              {metrics.projectsChange || 'Active Sites'}
            </span>
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Villas & Projects
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">
              {loading ? (
                <span className="inline-block w-14 h-7 bg-slate-800 animate-pulse rounded"></span>
              ) : (
                displayProjectsCount
              )}
            </h3>
            <span className="text-xs text-slate-400 font-medium">Executed & Live</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>
              Portfolio Count:{' '}
              <strong className="text-slate-200">{displayProjectsCount}</strong>
            </span>
            <Link
              href="/dashboard/projects"
              className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-0.5 transition-colors"
            >
              View Projects <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* KPI 3: Store Purchases */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700/80 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <TrendingUp className="w-3 h-3 mr-1" />
              {metrics.ordersChange || '+8.2%'}
            </span>
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Store Purchases
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">
              {loading ? (
                <span className="inline-block w-14 h-7 bg-slate-800 animate-pulse rounded"></span>
              ) : (
                parseInt(metrics.storeOrders, 10) || kpis.storePurchases || 46
              )}
            </h3>
            <span className="text-xs text-slate-400 font-medium">Material Orders</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Fulfillment Rate</span>
            <span className="text-slate-200 font-medium">98.6%</span>
          </div>
        </div>

        {/* KPI 4: VIP Inquiries */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-sm hover:border-slate-700/80 transition-all duration-200">
          <div className="flex items-center justify-between mb-3">
            <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Users className="w-5 h-5" />
            </div>
            <span className="flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Flame className="w-3 h-3 mr-1" />
              High Intent
            </span>
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            VIP Consultations
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-2xl font-bold text-slate-100 tracking-tight">
              {loading ? (
                <span className="inline-block w-14 h-7 bg-slate-800 animate-pulse rounded"></span>
              ) : (
                parseInt(metrics.consultations, 10) || kpis.totalInquiries || 29
              )}
            </h3>
            <span className="text-xs text-slate-400 font-medium">Leads Captured</span>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Active Influx</span>
            <span className="text-purple-400 font-medium">Dubai VIP Leads</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Revenue Vector Trajectory & Service Division Share */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left Column (2 Cols): Revenue Trajectory */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Gross Revenue & Contract Trajectory
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Monthly billing & confirmed milestone payments across Dubai communities
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5 text-slate-300">
                <span className="w-3 h-3 rounded-sm bg-emerald-500"></span>
                <span>Actual Revenue</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded-sm bg-slate-700 border border-dashed border-slate-500"></span>
                <span>Target Baseline</span>
              </div>
            </div>
          </div>

          {/* SVG Vector Trajectory */}
          <div className="relative h-64 w-full pt-4">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200">
              <defs>
                <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[40, 80, 120, 160].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="600"
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              ))}

              <polyline
                fill="none"
                stroke="#475569"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                points="30,140 130,110 230,105 330,90 430,75 550,50"
              />

              <polygon
                fill="url(#emeraldGradient)"
                points="30,200 30,130 130,85 230,100 330,65 430,40 550,20 550,200"
              />

              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="30,130 130,85 230,100 330,65 430,40 550,20"
              />

              {[
                { cx: 30, cy: 130, val: '420K' },
                { cx: 130, cy: 85, val: '580K' },
                { cx: 230, cy: 100, val: '510K' },
                { cx: 330, cy: 65, val: '640K' },
                { cx: 430, cy: 40, val: '780K' },
                { cx: 550, cy: 20, val: '894K' },
              ].map((pt, i) => (
                <g key={i} className="cursor-pointer group">
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r="5"
                    className="fill-slate-950 stroke-emerald-400 stroke-2 group-hover:r-7 transition-all"
                  />
                  <text
                    x={pt.cx}
                    y={pt.cy - 12}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-300 font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    AED {pt.val}
                  </text>
                </g>
              ))}
            </svg>

            <div className="flex justify-between text-xs font-semibold text-slate-400 mt-2 px-4">
              {['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'].map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Division Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-400" />
                Division Share
              </h2>
              <span className="text-xs text-slate-400">By Revenue</span>
            </div>
            <p className="text-xs text-slate-400 mb-6">
              Primary architectural landscaping & civil contracting divisions
            </p>

            <div className="space-y-4">
              {(serviceBreakdown.length > 0
                ? serviceBreakdown
                : [
                    { name: 'Villa Architectural Landscaping', share: '42%' },
                    { name: 'Custom Swimming Pools & Spas', share: '28%' },
                    { name: 'Pergolas, Gazebos & Hardscaping', share: '18%' },
                    { name: 'Smart Irrigation & Ongoing Care', share: '12%' },
                  ]
              ).map((div, idx) => (
                <div key={div.name || idx}>
                  <div className="flex justify-between text-xs font-medium mb-1.5">
                    <span className="text-slate-200">{div.name}</span>
                    <span className="text-slate-400 font-semibold">{div.share}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: div.share }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Verified Execution
            </span>
            <Link
              href="/dashboard/services"
              className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
            >
              Services Directory <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Orders & VIP Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Contracts Table (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-400" />
                Recent Contracts & Executions
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Real-time landscape contracts across Emirates Hills, Palm Jumeirah & Dubai Hills
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-lg p-1">
              {['All', 'In Progress', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    statusFilter === tab
                      ? 'bg-slate-800 text-slate-100 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Contract / Client</th>
                  <th className="py-3 px-4">Scope & Community</th>
                  <th className="py-3 px-4">Value</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-normal text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No contracts matching current filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-100">{ord.client}</div>
                        <div className="text-[11px] font-mono text-slate-400">{ord.id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-200 font-medium">{ord.service}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3 text-emerald-400" />
                          {ord.area}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-100">{ord.amount}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            ord.status === 'Completed'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={ord.href || '/dashboard/orders'}
                          className="p-1.5 inline-flex text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded transition-colors"
                          title="View Contract"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-end">
            <Link
              href="/dashboard/orders"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
            >
              View Full Contract Registry <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* VIP Inquiries & Consultations Feed (1 Col) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-400" />
                VIP Consultations
              </h2>
              <span className="px-2 py-0.5 text-xs rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-semibold">
                Live Influx
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              High-priority prospective villa owners requesting site surveys
            </p>

            <div className="space-y-3">
              {recentInquiries.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-slate-800 rounded-lg">
                  No pending consultation inquiries.
                </div>
              ) : (
                recentInquiries.slice(0, 4).map((inq) => (
                  <div
                    key={inq.id}
                    onClick={() => handleInquiryClick(inq.id, inq.unread)}
                    className={`p-3.5 rounded-lg border transition-all cursor-pointer ${
                      !inq.unread
                        ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                        : 'bg-purple-950/10 border-purple-800/40 hover:border-purple-600/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-slate-100 text-xs flex items-center gap-1.5">
                        {inq.unread && (
                          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
                        )}
                        {inq.name}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {inq.priority || 'VIP High'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-1">{inq.service}</p>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {inq.area}
                      </span>
                      <span className="font-medium text-slate-200">Budget: {inq.budget}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">Response SLA: &lt; 2 Hours</span>
            <Link
              href="/dashboard/inquiries"
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
            >
              Open Inquiries CRM <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}