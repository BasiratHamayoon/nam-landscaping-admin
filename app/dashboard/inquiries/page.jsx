'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectInquiries,
  selectInquiryKPIs,
  selectInquiryFilters,
  selectInquiriesLoading,
  selectInquiriesActionLoading,
  selectInquiryViewMode,
  setSearchQuery,
  setCategoryFilter,
  setStatusFilter,
  setPriorityFilter,
  resetFilters,
  setViewMode,
} from '@/redux/slices/inquirySlice';
import {
  fetchInquiries,
  createInquiry,
  updateInquiryStatus,
  assignConsultant,
  deleteInquiry,
  exportInquiriesCsv,
} from '@/redux/actions/inquiryActions';
import {
  Search,
  TableProperties,
  LayoutGrid,
  RefreshCw,
  Plus,
  Download,
  Calendar,
  UserCheck,
  Crown,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  Trash2,
  MoreVertical,
  X,
  Send,
  Building,
} from 'lucide-react';

export default function InquiriesPage() {
  const dispatch = useDispatch();

  const inquiries = useSelector(selectInquiries) || [];
  const serverKpis = useSelector(selectInquiryKPIs);
  const filters = useSelector(selectInquiryFilters) || {
    search: '',
    category: 'all',
    status: 'all',
    priority: 'all',
  };
  const loading = useSelector(selectInquiriesLoading);
  const actionLoading = useSelector(selectInquiriesActionLoading);
  const viewMode = useSelector(selectInquiryViewMode);

  // ---- Floating Action Dropdown (Portal-based: zero clipping from overflow-x) ----
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [dropdownPos, setDropdownPos] = useState(null);
  const menuRef = useRef(null);
  const buttonRefs = useRef({});

  const closeDropdown = useCallback(() => {
    setOpenDropdownId(null);
    setDropdownPos(null);
  }, []);

  const handleToggleDropdown = (id, e) => {
    e.stopPropagation();
    if (openDropdownId === id) {
      closeDropdown();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const MENU_W = 192; // w-48
    const MENU_H = 176; // approximate dropdown height

    const spaceBelow = window.innerHeight - rect.bottom;
    const flipUp = spaceBelow < MENU_H + 16 && rect.top > MENU_H + 16;

    const top = flipUp
      ? Math.max(8, rect.top - MENU_H - 8)
      : rect.bottom + 8;

    const left = Math.min(
      Math.max(8, rect.right - MENU_W),
      window.innerWidth - MENU_W - 8
    );

    setDropdownPos({ top, left });
    setOpenDropdownId(id);
  };

  // Close dropdown on click outside
  useEffect(() => {
    if (!openDropdownId) return;

    const handleClickOutside = (e) => {
      const menu = menuRef.current;
      const btn = buttonRefs.current[openDropdownId];
      const insideMenu = menu && menu.contains(e.target);
      const insideTrigger = btn && btn.contains(e.target);
      if (!insideMenu && !insideTrigger) closeDropdown();
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdownId, closeDropdown]);

  // Close dropdown on page or table scroll
  useEffect(() => {
    if (!openDropdownId) return;
    window.addEventListener('scroll', closeDropdown, true);
    window.addEventListener('resize', closeDropdown);
    return () => {
      window.removeEventListener('scroll', closeDropdown, true);
      window.removeEventListener('resize', closeDropdown);
    };
  }, [openDropdownId, closeDropdown]);

  // Modals state
  const [manageModalData, setManageModalData] = useState(null);
  const [newStatus, setNewStatus] = useState('New Lead');
  const [newConsultant, setNewConsultant] = useState('Unassigned');
  const [newConsultationDate, setNewConsultationDate] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    clientName: '',
    email: '',
    phone: '',
    company: 'Private Owner',
    serviceCategory: 'Villa Landscape Design',
    propertyType: 'Residential Villa',
    location: 'Dubai Hills Estate, Dubai',
    estimatedBudget: 'AED 75,000 - 150,000',
    priority: 'VIP High',
    message: '',
  });

  const [deleteTarget, setDeleteTarget] = useState(null);

  // Initial load
  useEffect(() => {
    dispatch(fetchInquiries());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchInquiries(filters));
  };

  // Filter inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inquiry) => {
      const q = (filters.search || '').toLowerCase().trim();
      const inqId = (inquiry.id || inquiry.customId || '').toLowerCase();
      const inqName = (inquiry.clientName || '').toLowerCase();
      const inqCompany = (inquiry.company || '').toLowerCase();
      const inqCategory = (inquiry.serviceCategory || '').toLowerCase();
      const inqLocation = (inquiry.location || '').toLowerCase();

      const matchesSearch =
        !q ||
        inqId.includes(q) ||
        inqName.includes(q) ||
        inqCompany.includes(q) ||
        inqCategory.includes(q) ||
        inqLocation.includes(q);

      const matchesCategory =
        filters.category === 'all' ||
        inqCategory === filters.category.toLowerCase();

      const matchesStatus =
        filters.status === 'all' ||
        (inquiry.status || '').toLowerCase() === filters.status.toLowerCase();

      const matchesPriority =
        filters.priority === 'all' ||
        (inquiry.priority || '').toLowerCase() === filters.priority.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
    });
  }, [inquiries, filters]);

  // Dynamic or server KPI computation
  const kpis = useMemo(() => {
    if (serverKpis?.total > 0 && !filters.search && filters.status === 'all') {
      return serverKpis;
    }
    const total = inquiries.length;
    const vipCount = inquiries.filter((i) => i.priority === 'VIP High').length;
    const scheduledCount = inquiries.filter((i) => i.status === 'Consultation Scheduled').length;
    const closedCount = inquiries.filter((i) => i.status === 'Contract Closed').length;
    return { total, vipCount, scheduledCount, closedCount };
  }, [inquiries, serverKpis, filters]);

  // Open modal prefilled
  const handleOpenManageModal = (inquiry) => {
    setManageModalData(inquiry);
    setNewStatus(inquiry.status || 'New Lead');
    setNewConsultant(inquiry.assignedConsultant || 'Unassigned');
    setNewConsultationDate(inquiry.consultationDate || '');
    setStatusNote('');
    closeDropdown();
  };

  const handleSaveManageModal = async () => {
    if (!manageModalData) return;
    const id = manageModalData.id || manageModalData.customId || manageModalData._id;

    await dispatch(
      updateInquiryStatus({
        id,
        status: newStatus,
        consultationDate: newConsultationDate,
        consultant: newConsultant,
        note: statusNote || `Status updated to ${newStatus}`,
      })
    );

    if (newConsultant !== manageModalData.assignedConsultant) {
      await dispatch(
        assignConsultant({
          id,
          consultant: newConsultant,
        })
      );
    }

    setManageModalData(null);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.clientName || !createForm.phone || !createForm.message) return;
    await dispatch(createInquiry(createForm));
    setIsCreateOpen(false);
    setCreateForm({
      clientName: '',
      email: '',
      phone: '',
      company: 'Private Owner',
      serviceCategory: 'Villa Landscape Design',
      propertyType: 'Residential Villa',
      location: 'Dubai Hills Estate, Dubai',
      estimatedBudget: 'AED 75,000 - 150,000',
      priority: 'VIP High',
      message: '',
    });
  };

  const handleDeleteConfirm = async () => {
    if (deleteTarget) {
      const id = deleteTarget.id || deleteTarget.customId || deleteTarget._id;
      await dispatch(deleteInquiry(id));
      setDeleteTarget(null);
    }
  };

  const handleExportCsv = () => {
    dispatch(exportInquiriesCsv());
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'VIP High':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950/60 text-rose-300 border border-rose-800/60">
            <Crown className="w-3 h-3 text-rose-400 fill-rose-400/20" /> VIP High
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/60">
            Medium
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
            Standard
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New Lead':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-950/60 text-blue-300 border border-blue-800/60">
            <Sparkles className="w-3 h-3 text-blue-400" /> New Lead
          </span>
        );
      case 'Contacted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
            <Phone className="w-3 h-3 text-cyan-400" /> Contacted
          </span>
        );
      case 'Consultation Scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/60">
            <Calendar className="w-3 h-3 text-amber-400" /> Scheduled
          </span>
        );
      case 'Proposal Sent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-950/60 text-purple-300 border border-purple-800/60">
            <Send className="w-3 h-3 text-purple-400" /> Proposal Sent
          </span>
        );
      case 'Contract Closed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Closed
          </span>
        );
      case 'Archived / Lost':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800/80 text-slate-400 border border-slate-700/60">
            <XCircle className="w-3 h-3 text-slate-500" /> Archived
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight"
            style={{ fontFamily: 'var(--font-playfair), serif' }}
          >
            VIP Inquiries & Consultation Leads
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track incoming villa landscape inquiries, commercial RFPs, and site survey bookings.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Table / Grid Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 shadow-sm">
            <button
              onClick={() => dispatch(setViewMode('table'))}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'table'
                  ? 'bg-slate-800 text-emerald-400 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Table View"
            >
              <TableProperties className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatch(setViewMode('cards'))}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'cards'
                  ? 'bg-slate-800 text-emerald-400 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Grid Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {/* Icon-Only Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
            title="Refresh Inquiries"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 font-medium text-sm transition-colors shadow-sm"
            title="Export CSV Dataset"
          >
            <Download className="w-4 h-4 text-slate-400" />
            <span className="hidden md:inline">Export CSV</span>
          </button>

          {/* Log New Lead Primary Button */}
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-colors shadow-sm shadow-emerald-950/40"
          >
            <Plus className="w-4 h-4" /> Log Lead
          </button>
        </div>
      </div>

      {/* 4 KPI Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Consultation Leads</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{kpis.total}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-blue-400 mt-1 font-medium">
              <Sparkles className="w-3 h-3" /> Active Pipeline
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-950/60 border border-blue-800/50 flex items-center justify-center text-blue-400 shadow-inner">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">VIP High Priority</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{kpis.vipCount}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-rose-400 mt-1 font-medium">
              <Crown className="w-3 h-3" /> Estate Accounts
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-950/60 border border-rose-800/50 flex items-center justify-center text-rose-400 shadow-inner">
            <Crown className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Scheduled Site Surveys</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{kpis.scheduledCount}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-amber-400 mt-1 font-medium">
              <Calendar className="w-3 h-3" /> Confirmed Meetings
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-950/60 border border-amber-800/50 flex items-center justify-center text-amber-400 shadow-inner">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contracts Closed</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{kpis.closedCount}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 mt-1 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Converted to Project
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center text-emerald-400 shadow-inner">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control & Search Bar */}
      <div className="bg-slate-900/90 rounded-xl border border-slate-800 p-4 shadow-sm space-y-4">
        {/* Priority Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            {['all', 'VIP High', 'Medium', 'Standard'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => dispatch(setPriorityFilter(lvl))}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  filters.priority === lvl
                    ? lvl === 'VIP High'
                      ? 'bg-rose-950/80 text-rose-300 border border-rose-800/70 shadow-xs'
                      : 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lvl === 'all' ? 'All Priorities' : lvl}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-400">
            Showing <span className="font-semibold text-slate-200 font-mono">{filteredInquiries.length}</span> of{' '}
            <span className="font-semibold text-slate-200 font-mono">{inquiries.length}</span> records
          </div>
        </div>

        {/* Input filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search reference ID, client, company, or site location..."
              value={filters.search}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-950 text-slate-200 placeholder-slate-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.status}
              onChange={(e) => dispatch(setStatusFilter(e.target.value))}
              className="w-full py-2 px-3 text-sm border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-950 text-slate-200"
            >
              <option value="all">All Lead Statuses</option>
              <option value="New Lead">New Lead</option>
              <option value="Contacted">Contacted</option>
              <option value="Consultation Scheduled">Consultation Scheduled</option>
              <option value="Proposal Sent">Proposal Sent</option>
              <option value="Contract Closed">Contract Closed</option>
              <option value="Archived / Lost">Archived / Lost</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.category}
              onChange={(e) => dispatch(setCategoryFilter(e.target.value))}
              className="w-full py-2 px-3 text-sm border border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-slate-950 text-slate-200"
            >
              <option value="all">All Service Pillars</option>
              <option value="Villa Landscape Design">Villa Landscape Design</option>
              <option value="Custom Swimming Pool">Custom Swimming Pool</option>
              <option value="Hydroponic Living Walls">Hydroponic Living Walls</option>
              <option value="Turf & Irrigation System">Turf & Irrigation System</option>
              <option value="Indoor Specimen Plants">Indoor Specimen Plants</option>
              <option value="Commercial Maintenance">Commercial Maintenance</option>
            </select>
          </div>

          <div className="md:col-span-1 flex items-center">
            <button
              onClick={() => dispatch(resetFilters())}
              className="w-full py-2 px-2 text-xs font-semibold text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/60 rounded-lg bg-slate-950 flex items-center justify-center gap-1 transition-colors"
              title="Reset Filters"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredInquiries.length === 0 ? (
        <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-12 text-center shadow-sm">
          <UserCheck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-200">No consultation inquiries found</h3>
          <p className="text-sm text-slate-400 mt-1">Try relaxing your search terms or priority filters.</p>
          <button
            onClick={() => dispatch(resetFilters())}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors shadow-xs"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-slate-900/90 rounded-xl border border-slate-800 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Lead / Client</th>
                  <th className="py-3.5 px-4">Service & Budget</th>
                  <th className="py-3.5 px-4">Site Location</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Consultant & Meeting</th>
                  <th className="py-3.5 px-4">Pipeline Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filteredInquiries.map((inquiry) => {
                  const id = inquiry.id || inquiry.customId || inquiry._id;

                  return (
                    <tr key={id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Client */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-400 bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded">
                            {id}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {(inquiry.submittedAt || '').split(' ')[0]}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-100 text-xs mt-1">{inquiry.clientName}</div>
                        <div className="text-xs text-slate-400 line-clamp-1">{inquiry.phone}</div>
                      </td>

                      {/* Service & Budget */}
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-200 text-xs">{inquiry.serviceCategory}</div>
                        <div className="text-xs text-emerald-400 font-mono font-medium mt-0.5">
                          {inquiry.estimatedBudget}
                        </div>
                      </td>

                      {/* Site Location */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="text-xs text-slate-300 flex items-center gap-1 line-clamp-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{inquiry.location}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{inquiry.propertyType}</div>
                      </td>

                      {/* Priority */}
                      <td className="py-3.5 px-4">{getPriorityBadge(inquiry.priority)}</td>

                      {/* Consultant */}
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-medium text-slate-200">
                          {inquiry.assignedConsultant || 'Unassigned'}
                        </div>
                        {inquiry.consultationDate && (
                          <div className="text-[11px] text-amber-400 font-mono flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" /> {inquiry.consultationDate}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">{getStatusBadge(inquiry.status)}</td>

                      {/* Actions: Portal-based floating dropdown */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          ref={(el) => {
                            if (el) buttonRefs.current[id] = el;
                            else delete buttonRefs.current[id];
                          }}
                          onClick={(e) => handleToggleDropdown(id, e)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            openDropdownId === id
                              ? 'bg-slate-800 text-white'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800'
                          }`}
                          title="Lead Actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Render Dropdown outside the table via React Portal */}
                        {openDropdownId === id && dropdownPos && typeof document !== 'undefined' && createPortal(
                          <div
                            ref={menuRef}
                            style={{ top: dropdownPos.top, left: dropdownPos.left }}
                            className="fixed z-[9999] w-48 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-1 text-left animate-in fade-in-50 zoom-in-95 duration-100"
                          >
                            <Link
                              href={`/dashboard/inquiries/${id}`}
                              onClick={closeDropdown}
                              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-blue-400" /> View Details
                            </Link>

                            <button
                              onClick={() => {
                                closeDropdown();
                                handleOpenManageModal(inquiry);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Update Lead & Schedule
                            </button>

                            <a
                              href={`tel:${inquiry.phone}`}
                              onClick={closeDropdown}
                              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 text-cyan-400" /> Call Client
                            </a>

                            <div className="border-t border-slate-800 my-1"></div>

                            <button
                              onClick={() => {
                                closeDropdown();
                                setDeleteTarget(inquiry);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete Inquiry
                            </button>
                          </div>,
                          document.body
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Cards Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredInquiries.map((inquiry) => {
            const id = inquiry.id || inquiry.customId || inquiry._id;

            return (
              <div
                key={id}
                className="bg-slate-900/90 rounded-xl border border-slate-800 p-5 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded">
                      {id}
                    </span>
                    {getPriorityBadge(inquiry.priority)}
                  </div>

                  <h3 className="text-base font-bold text-slate-100 mt-3 line-clamp-1">
                    {inquiry.clientName}
                  </h3>
                  <p className="text-xs text-emerald-400 font-medium mt-0.5">
                    {inquiry.serviceCategory}
                  </p>

                  <p className="text-xs text-slate-300 bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 mt-3 line-clamp-2 italic">
                    "{inquiry.message}"
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-400 border-t border-b border-slate-800/80 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="line-clamp-1 text-slate-300">{inquiry.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Budget:</span>
                      <span className="font-semibold text-slate-200 font-mono">
                        {inquiry.estimatedBudget}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500">Consultant:</span>
                      <span className="font-medium text-slate-300">
                        {inquiry.assignedConsultant || 'Unassigned'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>{getStatusBadge(inquiry.status)}</div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenManageModal(inquiry)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Update"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      href={`/dashboard/inquiries/${id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition-colors shadow-xs"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Update Consultation Lead & Schedule */}
      {manageModalData && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3
                  className="text-lg font-bold text-slate-100"
                  style={{ fontFamily: 'var(--font-playfair), serif' }}
                >
                  Manage Consultation Lead
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {manageModalData.id} - {manageModalData.clientName}
                </p>
              </div>
              <button
                onClick={() => setManageModalData(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Pipeline Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Consultation Scheduled">Consultation Scheduled</option>
                  <option value="Proposal Sent">Proposal Sent</option>
                  <option value="Contract Closed">Contract Closed</option>
                  <option value="Archived / Lost">Archived / Lost</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Assign Senior Landscape Consultant
                </label>
                <select
                  value={newConsultant}
                  onChange={(e) => setNewConsultant(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Eng. Tariq Al-Mansoor">Eng. Tariq Al-Mansoor</option>
                  <option value="Sarah Jenkins">Sarah Jenkins</option>
                  <option value="Faisal Farooq">Faisal Farooq</option>
                  <option value="Youssef El-Hassan">Youssef El-Hassan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Site Survey / Meeting Date & Time
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2025-02-28 11:00 AM"
                  value={newConsultationDate}
                  onChange={(e) => setNewConsultationDate(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Status Change Note / Log Entry
                </label>
                <textarea
                  rows={2}
                  placeholder="Internal note regarding meeting schedule, client preferences, or site survey readiness..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setManageModalData(null)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleSaveManageModal}
                className="px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors shadow-sm disabled:opacity-50"
              >
                {actionLoading ? 'Saving...' : 'Save Updates'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create / Log New Consultation Inquiry */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl my-8 space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3
                  className="text-lg font-bold text-slate-100"
                  style={{ fontFamily: 'var(--font-playfair), serif' }}
                >
                  Log Consultation Inquiry
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Register a walk-in, phone lead, or commercial tender inquiry.
                </p>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.clientName}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, clientName: e.target.value })
                    }
                    placeholder="e.g. Sheikh Mohammed Al-Falasi"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.phone}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, phone: e.target.value })
                    }
                    placeholder="+971 50 123 4567"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, email: e.target.value })
                    }
                    placeholder="client@domain.ae"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Company / Entity
                  </label>
                  <input
                    type="text"
                    value={createForm.company}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, company: e.target.value })
                    }
                    placeholder="Private Owner or Developer"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Service Pillar
                  </label>
                  <select
                    value={createForm.serviceCategory}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, serviceCategory: e.target.value })
                    }
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Villa Landscape Design">Villa Landscape Design</option>
                    <option value="Custom Swimming Pool">Custom Swimming Pool</option>
                    <option value="Hydroponic Living Walls">Hydroponic Living Walls</option>
                    <option value="Turf & Irrigation System">Turf & Irrigation System</option>
                    <option value="Indoor Specimen Plants">Indoor Specimen Plants</option>
                    <option value="Commercial Maintenance">Commercial Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Priority Rating
                  </label>
                  <select
                    value={createForm.priority}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, priority: e.target.value })
                    }
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="VIP High">VIP High Priority</option>
                    <option value="Medium">Medium</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Site Location
                  </label>
                  <input
                    type="text"
                    value={createForm.location}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, location: e.target.value })
                    }
                    placeholder="e.g. Emirates Hills, Dubai"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Estimated Budget
                  </label>
                  <input
                    type="text"
                    value={createForm.estimatedBudget}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, estimatedBudget: e.target.value })
                    }
                    placeholder="AED 50,000 - 150,000"
                    className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Project Scope Statement *
                </label>
                <textarea
                  rows={3}
                  required
                  value={createForm.message}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, message: e.target.value })
                  }
                  placeholder="Detail client specifications, site surface area, swimming pool dimensions, or special architectural requirements..."
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors shadow-sm disabled:opacity-50"
                >
                  {actionLoading ? 'Submitting...' : 'Register Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3
                className="text-lg font-bold text-slate-100"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Delete Consultation Inquiry?
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to remove inquiry record{' '}
                <span className="font-mono font-bold text-rose-400">
                  {deleteTarget.id || deleteTarget.customId}
                </span>{' '}
                for <span className="text-slate-200 font-semibold">{deleteTarget.clientName}</span>?
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors shadow-sm"
              >
                Delete Lead
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}