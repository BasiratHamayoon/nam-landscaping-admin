'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchServicesAction,
  fetchPillarsAction,
  deleteServiceAction,
  deletePillarAction,
  createPillarAction,
} from '@/redux/actions/serviceActions'
import {
  Briefcase,
  Layers,
  Plus,
  RotateCw,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  DollarSign,
  Grid,
  List as ListIcon,
  Sparkles,
  ChevronRight,
  Eye,
  X,
  Building2,
  Trees,
} from 'lucide-react'

// Safe Currency Formatter
const formatAED = (amount) => {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    maximumFractionDigits: 0,
  }).format(num)
}

// Universal Service Image Resolver (Handles Base64, coverImage, image, gallery arrays)
const getServiceImage = (item) => {
  if (!item) return ''
  return (
    item.coverImage ||
    item.image ||
    item.thumbnail ||
    (Array.isArray(item.galleryImages) && item.galleryImages[0]) ||
    (Array.isArray(item.images) && item.images[0]) ||
    ''
  )
}

export default function ServicesPage() {
  const dispatch = useDispatch()

  // Tab State: "services" or "pillars"
  const [activeTab, setActiveTab] = useState('services')
  const [viewMode, setViewMode] = useState('table') // "table" | "grid"
  const [searchQuery, setSearchQuery] = useState('')
  const [pillarFilter, setPillarFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')

  // Dropdown Menu State
  const [activeMenuId, setActiveMenuId] = useState(null)
  const menuRef = useRef(null)

  // Notification Toast State
  const [notification, setNotification] = useState({ type: null, message: '' })

  // Quick Pillar Modal
  const [showPillarModal, setShowPillarModal] = useState(false)
  const [newPillarName, setNewPillarName] = useState('')
  const [newPillarDesc, setNewPillarDesc] = useState('')
  const [creatingPillar, setCreatingPillar] = useState(false)

  // Redux State
  const servicesState = useSelector((state) => state.services || state.service || {})
  const {
    services = [],
    pillars = [],
    loading = false,
    actionLoading = false,
  } = servicesState

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Initial Fetch
  useEffect(() => {
    dispatch(fetchServicesAction())
    dispatch(fetchPillarsAction())
  }, [dispatch])

  const handleRefresh = () => {
    dispatch(fetchServicesAction())
    dispatch(fetchPillarsAction())
  }

  // Filtered Services List
  const filteredServices = useMemo(() => {
    if (!Array.isArray(services)) return []
    return services.filter((s) => {
      const title = (s.title || s.name || '').toLowerCase()
      const desc = (s.description || '').toLowerCase()
      const query = searchQuery.toLowerCase()
      const matchesSearch = title.includes(query) || desc.includes(query)

      const sPillarId = s.pillar?._id || s.pillar || s.pillarId || ''
      const matchesPillar =
        pillarFilter === 'All' ||
        sPillarId === pillarFilter ||
        (s.pillar?.name && s.pillar.name === pillarFilter)

      const sStatus = (s.status || (s.isActive ? 'active' : 'draft')).toLowerCase()
      const matchesStatus =
        statusFilter === 'All' || sStatus === statusFilter.toLowerCase()

      return matchesSearch && matchesPillar && matchesStatus
    })
  }, [services, searchQuery, pillarFilter, statusFilter])

  // Filtered Pillars List
  const filteredPillars = useMemo(() => {
    if (!Array.isArray(pillars)) return []
    return pillars.filter((p) => {
      const name = (p.name || p.title || '').toLowerCase()
      const desc = (p.description || '').toLowerCase()
      const query = searchQuery.toLowerCase()
      return name.includes(query) || desc.includes(query)
    })
  }, [pillars, searchQuery])

  // Delete Handlers
  const handleDeleteService = async (id) => {
    if (!window.confirm('Are you sure you want to delete this service package?')) return
    try {
      await dispatch(deleteServiceAction(id))
      setNotification({ type: 'success', message: 'Service package removed successfully.' })
      setTimeout(() => setNotification({ type: null, message: '' }), 3000)
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to delete service.' })
    }
    setActiveMenuId(null)
  }

  const handleDeletePillar = async (id) => {
    if (!window.confirm('Delete this service pillar? Services linked to it may be affected.')) return
    try {
      await dispatch(deletePillarAction(id))
      setNotification({ type: 'success', message: 'Service pillar deleted.' })
      setTimeout(() => setNotification({ type: null, message: '' }), 3000)
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to delete pillar.' })
    }
    setActiveMenuId(null)
  }

  // Create Pillar Submit
  const handleQuickPillarCreate = async (e) => {
    e.preventDefault()
    if (!newPillarName.trim()) return
    setCreatingPillar(true)
    try {
      await dispatch(
        createPillarAction({
          name: newPillarName.trim(),
          description: newPillarDesc.trim(),
        })
      )
      setShowPillarModal(false)
      setNewPillarName('')
      setNewPillarDesc('')
      setNotification({ type: 'success', message: 'Service pillar created successfully!' })
      setTimeout(() => setNotification({ type: null, message: '' }), 3000)
    } catch (err) {
      setNotification({ type: 'error', message: err.message || 'Failed to create pillar.' })
    } finally {
      setCreatingPillar(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Toast Notification */}
      {notification.message && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl border shadow-2xl backdrop-blur-md transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500/40 text-rose-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="text-emerald-400 w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="text-rose-400 w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
          <button
            onClick={() => setNotification({ type: null, message: '' })}
            className="ml-2 text-slate-400 hover:text-slate-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Top Header & Primary Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              Services & Pillars
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-3 h-3" /> Core Offerings
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            The Maple Landscaping LLC • Architecture, Custom Pools, Hardscaping & Flora Services
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Table / Grid Switcher (Services tab only) */}
          {activeTab === 'services' && (
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'table' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Table View"
              >
                <ListIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'grid' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Icon-Only Refresh */}
          <button
            onClick={handleRefresh}
            title="Refresh Data"
            disabled={loading}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-slate-100 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>

          {/* Primary Action Button */}
          {activeTab === 'services' ? (
            <Link
              href="/dashboard/services/new"
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-emerald-950/40 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Service</span>
            </Link>
          ) : (
            <button
              onClick={() => setShowPillarModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-emerald-950/40 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Pillar</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation (Services vs Pillars) */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-4 mb-6">
        <button
          onClick={() => setActiveTab('services')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'services'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Service Packages ({services.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pillars')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'pillars'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Service Pillars ({pillars.length})</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={activeTab === 'services' ? 'Search service packages...' : 'Search pillars...'}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        {activeTab === 'services' && (
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Pillar Filter */}
            <select
              value={pillarFilter}
              onChange={(e) => setPillarFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition"
            >
              <option value="All">All Pillars</option>
              {pillars.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.name || p.title}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition"
            >
              <option value="All">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        )}
      </div>

      {/* Content Section */}
      {activeTab === 'services' ? (
        viewMode === 'table' ? (
          /* Table View with Robust Image Cell */
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-sm pb-36">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Service & Pillar</th>
                    <th className="py-3.5 px-4">Starting Price</th>
                    <th className="py-3.5 px-4">Execution Time</th>
                    <th className="py-3.5 px-4">Warranty</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-normal text-xs">
                  {filteredServices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        No service packages found.
                      </td>
                    </tr>
                  ) : (
                    filteredServices.map((service, index) => {
                      const imgUrl = getServiceImage(service)
                      const isBottomRow = index >= filteredServices.length - 2
                      const isMenuOpen = activeMenuId === service._id

                      return (
                        <tr
                          key={service._id}
                          className="hover:bg-slate-800/40 transition-colors"
                        >
                          {/* Image + Title */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0 flex items-center justify-center relative">
                                {imgUrl ? (
                                  <img
                                    src={imgUrl}
                                    alt={service.title || service.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none'
                                    }}
                                  />
                                ) : (
                                  <span className="text-sm font-bold text-emerald-400">
                                    {(service.title || service.name || 'S').charAt(0).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-100 truncate">
                                  {service.title || service.name}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {service.pillar?.name || service.pillarName || service.pillar || 'General Architectural'}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Price */}
                          <td className="py-3.5 px-4 font-semibold text-slate-100">
                            {formatAED(service.price ?? service.startingPrice ?? 0)}
                          </td>

                          {/* Duration */}
                          <td className="py-3.5 px-4 text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{service.duration || 'On Assessment'}</span>
                            </div>
                          </td>

                          {/* Warranty */}
                          <td className="py-3.5 px-4 text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="truncate max-w-[140px]">
                                {service.warranty || 'Standard Guarantee'}
                              </span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                (service.status || '').toLowerCase() === 'active' || service.isActive
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}
                            >
                              {(service.status || (service.isActive ? 'Active' : 'Draft'))}
                            </span>
                          </td>

                          {/* Anti-Clipping 3-Dots Dropdown Menu */}
                          <td className="py-3.5 px-4 text-right relative">
                            <button
                              onClick={() => setActiveMenuId(isMenuOpen ? null : service._id)}
                              className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {isMenuOpen && (
                              <div
                                ref={menuRef}
                                className={`absolute right-4 w-40 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1 z-50 text-xs ${
                                  isBottomRow ? 'bottom-full mb-2' : 'top-full mt-2'
                                }`}
                              >
                                <Link
                                  href={`/dashboard/services/edit/${service._id}`}
                                  className="flex items-center gap-2 px-3 py-2 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                                >
                                  <Edit className="w-3.5 h-3.5" /> Edit Package
                                </Link>
                                <button
                                  onClick={() => handleDeleteService(service._id)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors text-left"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete Package
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Grid View with Big Cover Image */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const imgUrl = getServiceImage(service)
              return (
                <div
                  key={service._id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:border-slate-700 transition flex flex-col justify-between"
                >
                  <div className="relative h-48 w-full bg-slate-950 flex items-center justify-center overflow-hidden">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={service.title || service.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-600">
                        <Briefcase className="w-10 h-10 mb-2" />
                        <span className="text-xs">No Cover Image</span>
                      </div>
                    )}
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-950/80 text-emerald-400 border border-slate-800 backdrop-blur-md">
                      {service.pillar?.name || service.pillar || 'Landscaping'}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-100 line-clamp-1">
                        {service.title || service.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {service.subtitle || service.description || 'Turnkey architectural execution.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase text-slate-400">Starting From</span>
                        <p className="text-sm font-bold text-emerald-400">
                          {formatAED(service.price ?? service.startingPrice ?? 0)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/dashboard/services/edit/${service._id}`}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition"
                          title="Edit Service"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteService(service._id)}
                          className="p-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-800/60 text-rose-300 rounded-lg transition"
                          title="Delete Service"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : (
        /* Pillars Master List Tab */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPillars.map((pillar) => (
            <div
              key={pillar._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm hover:border-slate-700 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <button
                    onClick={() => handleDeletePillar(pillar._id)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition"
                    title="Delete Pillar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-base font-bold text-slate-100">{pillar.name || pillar.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-3">
                  {pillar.description || 'Service domain category covering turnkey landscape architecture.'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Associated Domain</span>
                <span className="text-emerald-400 font-semibold">Active Pillar</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Pillar Creation Modal */}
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
                  placeholder="e.g. Swimming Pools & Aquatic Architecture"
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
                  placeholder="Infinity pools, jacuzzi spas, water features..."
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
                  {creatingPillar ? 'Creating...' : 'Save Pillar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}