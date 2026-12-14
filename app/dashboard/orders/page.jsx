'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectOrders,
  selectOrderFilters,
  selectOrdersLoading,
  selectOrdersActionLoading,
  selectOrderViewMode,
  setSearchQuery,
  setTypeFilter,
  setStatusFilter,
  setPaymentStatusFilter,
  resetFilters,
  setViewMode,
} from '@/redux/slices/orderSlice';
import {
  fetchOrders,
  updateOrderStatus,
  updatePaymentStatus,
  assignProjectManager,
  deleteOrder,
  createOrder,
} from '@/redux/actions/orderActions';
import {
  Search,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Eye,
  Trash2,
  MapPin,
  Calendar,
  DollarSign,
  Briefcase,
  TrendingUp,
  RefreshCw,
  X,
  Plus,
  LayoutGrid,
  List,
  MoreVertical,
  CreditCard,
  UserCheck,
} from 'lucide-react';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders) || [];
  const filters = useSelector(selectOrderFilters) || {
    search: '',
    type: 'all',
    status: 'all',
    paymentStatus: 'all',
  };
  const loading = useSelector(selectOrdersLoading);
  const actionLoading = useSelector(selectOrdersActionLoading);
  const viewMode = useSelector(selectOrderViewMode);

  // Modals & Menu States
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [statusModalOrder, setStatusModalOrder] = useState(null);
  const [paymentModalOrder, setPaymentModalOrder] = useState(null);
  const [assignModalOrder, setAssignModalOrder] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Status Form States
  const [newStatus, setNewStatus] = useState('Pending Approval');
  const [newMilestone, setNewMilestone] = useState('');
  const [newCompletion, setNewCompletion] = useState(0);
  const [statusNote, setStatusNote] = useState('');

  // Payment Form States
  const [newPaymentStatus, setNewPaymentStatus] = useState('Unpaid');
  const [newPaidAmount, setNewPaidAmount] = useState(0);

  // Assign Form States
  const [newPm, setNewPm] = useState('');
  const [newLeadEngineer, setNewLeadEngineer] = useState('');

  // Create Contract Form State
  const [newContractForm, setNewContractForm] = useState({
    type: 'Service Contract',
    serviceTitle: '',
    customerName: '',
    contactPerson: '',
    company: '',
    email: '',
    phone: '',
    location: 'Dubai, UAE',
    totalAmount: '',
    paidAmount: '0',
    paymentStatus: 'Deposit Paid',
    paymentMethod: 'Bank Wire / Cheque',
    status: 'Pending Approval',
    milestone: 'Contract Review & Site Survey',
    completionPercentage: 0,
    projectManager: 'Eng. Tariq Al-Mansoor',
    leadEngineer: 'Youssef El-Hassan',
  });

  const menuRef = useRef(null);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // Click outside to close actions dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter Logic
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const q = (filters.search || '').toLowerCase();
      const customId = (order.customId || order.id || '').toLowerCase();
      const customer = (order.customerName || '').toLowerCase();
      const service = (order.serviceTitle || '').toLowerCase();
      const location = (order.location || '').toLowerCase();

      const matchesSearch =
        !q ||
        customId.includes(q) ||
        customer.includes(q) ||
        service.includes(q) ||
        location.includes(q);

      const matchesType =
        filters.type === 'all' ||
        (filters.type === 'contract' && order.type === 'Service Contract') ||
        (filters.type === 'ecommerce' && order.type === 'E-Commerce Purchase');

      const matchesStatus =
        filters.status === 'all' ||
        (order.status || '').toLowerCase() === filters.status.toLowerCase();

      const matchesPayment =
        filters.paymentStatus === 'all' ||
        (order.paymentStatus || '').toLowerCase() === filters.paymentStatus.toLowerCase();

      return matchesSearch && matchesType && matchesStatus && matchesPayment;
    });
  }, [orders, filters]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const activeCount = orders.filter(
      (o) => o.status === 'Active Contract' || o.status === 'In Progress'
    ).length;
    const pendingCount = orders.filter((o) => o.status === 'Pending Approval').length;
    const completedCount = orders.filter((o) => o.status === 'Completed').length;
    return { totalRev, activeCount, pendingCount, completedCount };
  }, [orders]);

  // Quick Open Handlers
  const handleOpenStatus = (order) => {
    setStatusModalOrder(order);
    setNewStatus(order.status || 'Pending Approval');
    setNewMilestone(order.milestone || '');
    setNewCompletion(order.completionPercentage || 0);
    setStatusNote('');
    setActiveMenuId(null);
  };

  const handleOpenPayment = (order) => {
    setPaymentModalOrder(order);
    setNewPaymentStatus(order.paymentStatus || 'Unpaid');
    setNewPaidAmount(order.paidAmount || 0);
    setActiveMenuId(null);
  };

  const handleOpenAssign = (order) => {
    setAssignModalOrder(order);
    setNewPm(order.projectManager || 'Unassigned');
    setNewLeadEngineer(order.leadEngineer || 'Unassigned');
    setActiveMenuId(null);
  };

  // Submit Handlers
  const handleSaveStatus = () => {
    if (!statusModalOrder) return;
    const targetId = statusModalOrder.customId || statusModalOrder.id || statusModalOrder._id;
    dispatch(
      updateOrderStatus({
        id: targetId,
        status: newStatus,
        milestone: newMilestone,
        completionPercentage: Number(newCompletion),
        note: statusNote || `Status updated to ${newStatus} via Admin Console`,
      })
    );
    setStatusModalOrder(null);
  };

  const handleSavePayment = () => {
    if (!paymentModalOrder) return;
    const targetId = paymentModalOrder.customId || paymentModalOrder.id || paymentModalOrder._id;
    dispatch(
      updatePaymentStatus({
        id: targetId,
        paymentStatus: newPaymentStatus,
        paidAmount: Number(newPaidAmount),
      })
    );
    setPaymentModalOrder(null);
  };

  const handleSaveAssign = () => {
    if (!assignModalOrder) return;
    const targetId = assignModalOrder.customId || assignModalOrder.id || assignModalOrder._id;
    dispatch(
      assignProjectManager({
        id: targetId,
        projectManager: newPm,
        leadEngineer: newLeadEngineer,
      })
    );
    setAssignModalOrder(null);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      dispatch(deleteOrder(deleteConfirmId));
      setDeleteConfirmId(null);
      setActiveMenuId(null);
    }
  };

  const handleCreateContractSubmit = async (e) => {
    e.preventDefault();
    await dispatch(
      createOrder({
        ...newContractForm,
        totalAmount: Number(newContractForm.totalAmount) || 0,
        paidAmount: Number(newContractForm.paidAmount) || 0,
        completionPercentage: Number(newContractForm.completionPercentage) || 0,
      })
    );
    setIsCreateModalOpen(false);
  };

  // Badges
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active Contract':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Active Contract
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <RefreshCw className="w-3.5 h-3.5 text-sky-400 animate-spin" /> In Progress
          </span>
        );
      case 'Pending Approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Pending Approval
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5 text-rose-400" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  const getPaymentBadge = (pStatus) => {
    switch (pStatus) {
      case 'Paid':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            Paid
          </span>
        );
      case 'Deposit Paid':
      case 'Partial':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            {pStatus}
          </span>
        );
      case 'Refunded':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            Refunded
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
            {pStatus}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Header - Aligned with Products, Services & Areas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
              The Maple Landscaping LLC
            </span>
            <span className="text-xs text-slate-500">• Operations Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
            Orders & Landscape Contracts
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Commercial landscape contracts, turnkey residential estates, and luxury horticultural orders.
          </p>
        </div>

        {/* Top Controls Grid: View Switcher, Icon-only Refresh, Create Contract Button */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Table / Grid Switcher */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 shadow-inner">
            <button
              onClick={() => dispatch(setViewMode('table'))}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatch(setViewMode('cards'))}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'cards' || viewMode === 'grid'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {/* Refresh Icon Button (No Text) */}
          <button
            onClick={() => dispatch(fetchOrders())}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
            title="Refresh database records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>

          {/* Create Contract Button at Top */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs sm:text-sm rounded-xl transition-colors shadow-lg shadow-emerald-950/40"
          >
            <Plus className="w-4 h-4" />
            Create Contract
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Contract Value</p>
              <h3 className="text-2xl font-bold text-white mt-1.5 tracking-tight font-mono">
                AED {kpis.totalRev.toLocaleString()}
              </h3>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-400 mt-2 font-medium">
                <TrendingUp className="w-3.5 h-3.5" /> Across {orders.length} Accounts
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Field Contracts</p>
              <h3 className="text-2xl font-bold text-white mt-1.5 tracking-tight font-mono">{kpis.activeCount}</h3>
              <span className="inline-flex items-center gap-1 text-xs text-sky-400 mt-2 font-medium">
                <Briefcase className="w-3.5 h-3.5" /> Under Site Execution
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <RefreshCw className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Approvals</p>
              <h3 className="text-2xl font-bold text-white mt-1.5 tracking-tight font-mono">{kpis.pendingCount}</h3>
              <span className="inline-flex items-center gap-1 text-xs text-amber-400 mt-2 font-medium">
                <Clock className="w-3.5 h-3.5" /> Requires Sign-Off
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800/80 shadow-sm relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed Projects</p>
              <h3 className="text-2xl font-bold text-white mt-1.5 tracking-tight font-mono">{kpis.completedCount}</h3>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-2 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Handed Over & Commissioned
              </span>
            </div>
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => dispatch(setTypeFilter('all'))}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filters.type === 'all'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => dispatch(setTypeFilter('contract'))}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filters.type === 'contract'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Service Contracts
            </button>
            <button
              onClick={() => dispatch(setTypeFilter('ecommerce'))}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                filters.type === 'ecommerce'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              E-Commerce Purchases
            </button>
          </div>

          <div className="text-xs text-slate-400">
            Showing <span className="font-bold text-slate-200">{filteredOrders.length}</span> of {orders.length} Records
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by Order ID, customer, service, or UAE location..."
              value={filters.search}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.status}
              onChange={(e) => dispatch(setStatusFilter(e.target.value))}
              className="w-full py-2 px-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            >
              <option value="all">All Contract Statuses</option>
              <option value="Active Contract">Active Contract</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={filters.paymentStatus}
              onChange={(e) => dispatch(setPaymentStatusFilter(e.target.value))}
              className="w-full py-2 px-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
            >
              <option value="all">All Payment Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Deposit Paid">Deposit Paid</option>
              <option value="Partial">Partial</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>

          <div className="md:col-span-1 flex items-center">
            <button
              onClick={() => dispatch(resetFilters())}
              className="w-full py-2 px-2 text-xs font-semibold text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-900/50 rounded-xl bg-slate-950 flex items-center justify-center gap-1.5 transition-colors"
              title="Reset All Filters"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Table or Cards View */}
      {filteredOrders.length === 0 ? (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-12 text-center shadow-sm">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No contracts or orders found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or resetting filters to view all entries.
          </p>
          <button
            onClick={() => dispatch(resetFilters())}
            className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-500 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-sm overflow-hidden pb-36">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Order / Contract</th>
                  <th className="py-3.5 px-4">Client & Site</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Amount & Payment</th>
                  <th className="py-3.5 px-4">Milestone & Execution</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-xs">
                {filteredOrders.map((order, index) => {
                  const targetId = order.customId || order.id || order._id;
                  const isBottomRow = index >= filteredOrders.length - 2 && filteredOrders.length > 2;
                  const isOpen = activeMenuId === targetId;

                  return (
                    <tr key={targetId} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-emerald-400 font-bold">{targetId}</div>
                        <div className="text-xs text-slate-200 font-medium line-clamp-1 mt-0.5">{order.serviceTitle}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3" /> {order.orderDate || 'Recent'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-200">{order.customerName}</div>
                        {order.company && (
                          <div className="text-[11px] text-slate-400 line-clamp-1">{order.company}</div>
                        )}
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 line-clamp-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{order.location || 'Dubai, UAE'}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
                            order.type === 'Service Contract'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                          }`}
                        >
                          {order.type === 'Service Contract' ? (
                            <Briefcase className="w-3 h-3" />
                          ) : (
                            <FileText className="w-3 h-3" />
                          )}
                          {order.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white font-mono text-xs">
                          AED {Number(order.totalAmount || 0).toLocaleString()}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          {getPaymentBadge(order.paymentStatus || 'Unpaid')}
                          <span className="text-[10px] text-slate-500 font-mono">
                            Paid: AED {Number(order.paidAmount || 0).toLocaleString()}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="text-xs text-slate-300 line-clamp-1 font-medium">
                          {order.milestone || 'Site Execution'}
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-1.5 mt-1.5 overflow-hidden border border-slate-800">
                          <div
                            className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, Math.max(0, order.completionPercentage || 0))}%` }}
                          ></div>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1 flex justify-between font-mono">
                          <span>PM: {order.projectManager || 'Unassigned'}</span>
                          <span className="font-bold text-emerald-400">{order.completionPercentage || 0}%</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">{getStatusBadge(order.status)}</td>

                      {/* Anti-clipping 3-dots actions menu */}
                      <td className="py-3.5 px-4 text-right relative">
                        <button
                          onClick={() => setActiveMenuId(isOpen ? null : targetId)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                          title="Actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {isOpen && (
                          <div
                            ref={menuRef}
                            className={`absolute right-4 w-52 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl py-1.5 z-50 text-left backdrop-blur-md animate-in fade-in ${
                              isBottomRow
                                ? 'bottom-full mb-2 origin-bottom-right'
                                : 'top-full mt-2 origin-top-right'
                            }`}
                          >
                            <Link
                              href={`/dashboard/orders/${targetId}`}
                              className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors"
                              onClick={() => setActiveMenuId(null)}
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-400" />
                              View Contract Details
                            </Link>

                            <button
                              onClick={() => handleOpenStatus(order)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800/80 hover:text-emerald-400 transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                              Update Status & Progress
                            </button>

                            <button
                              onClick={() => handleOpenPayment(order)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800/80 hover:text-sky-400 transition-colors"
                            >
                              <CreditCard className="w-3.5 h-3.5 text-sky-400" />
                              Record Payment
                            </button>

                            <button
                              onClick={() => handleOpenAssign(order)}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-200 hover:bg-slate-800/80 hover:text-amber-400 transition-colors"
                            >
                              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                              Assign Project Team
                            </button>

                            <div className="my-1 border-t border-slate-800"></div>

                            <button
                              onClick={() => {
                                setDeleteConfirmId(targetId);
                                setActiveMenuId(null);
                              }}
                              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                              Delete Contract
                            </button>
                          </div>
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
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOrders.map((order) => {
            const targetId = order.customId || order.id || order._id;
            return (
              <div
                key={targetId}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-sm hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                      {targetId}
                    </span>
                    {getStatusBadge(order.status)}
                  </div>

                  <h3 className="text-base font-bold text-white mt-3 line-clamp-1">{order.serviceTitle}</h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">{order.customerName}</p>

                  <div className="mt-4 space-y-2.5 text-xs text-slate-400 border-t border-b border-slate-800 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="line-clamp-1">{order.location || 'Dubai, UAE'}</span>
                    </div>

                    <div className="flex items-center justify-between font-mono">
                      <span className="flex items-center gap-1 text-slate-500">
                        <Calendar className="w-3.5 h-3.5" />
                        {order.orderDate || 'Recent'}
                      </span>
                      <span className="font-bold text-white">AED {Number(order.totalAmount || 0).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500">Payment:</span>
                      {getPaymentBadge(order.paymentStatus || 'Unpaid')}
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span className="line-clamp-1 text-[11px] font-medium text-slate-300">
                        {order.milestone || 'In Site Progress'}
                      </span>
                      <span className="font-mono text-emerald-400 font-bold">{order.completionPercentage || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${order.completionPercentage || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <button
                    onClick={() => handleOpenStatus(order)}
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Update Status
                  </button>

                  <Link
                    href={`/dashboard/orders/${targetId}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-xl border border-slate-700 transition-colors"
                  >
                    Full Details <Eye className="w-3.5 h-3.5 ml-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Update Status & Milestone */}
      {statusModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-800 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Update Contract Status & Milestone</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {statusModalOrder.customId || statusModalOrder.id} • {statusModalOrder.customerName}
                </p>
              </div>
              <button
                onClick={() => setStatusModalOrder(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Contract Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Active Contract">Active Contract</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Current Execution Milestone
                </label>
                <input
                  type="text"
                  placeholder="e.g. Phase 2: Pergola Framing & Soil Prep"
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  <span>Execution Progress</span>
                  <span className="font-mono text-emerald-400">{newCompletion}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={newCompletion}
                  onChange={(e) => setNewCompletion(e.target.value)}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Engineering Status Log Note
                </label>
                <textarea
                  rows={3}
                  placeholder="Log the rationale or site status for this change..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setStatusModalOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStatus}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Saving...' : 'Save Updates'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Update Payment */}
      {paymentModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Record Payment & Settlement</h3>
              <button onClick={() => setPaymentModalOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Payment Status
                </label>
                <select
                  value={newPaymentStatus}
                  onChange={(e) => setNewPaymentStatus(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Paid">Paid</option>
                  <option value="Deposit Paid">Deposit Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Total Collected Amount (AED)
                </label>
                <input
                  type="number"
                  value={newPaidAmount}
                  onChange={(e) => setNewPaidAmount(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Total Contract Sum: AED {Number(paymentModalOrder.totalAmount || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setPaymentModalOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePayment}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Updating...' : 'Update Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Assign Team */}
      {assignModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Assign Operations Management</h3>
              <button onClick={() => setAssignModalOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Project Manager
                </label>
                <input
                  type="text"
                  value={newPm}
                  onChange={(e) => setNewPm(e.target.value)}
                  placeholder="e.g. Eng. Tariq Al-Mansoor"
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Lead Field Engineer
                </label>
                <input
                  type="text"
                  value={newLeadEngineer}
                  onChange={(e) => setNewLeadEngineer(e.target.value)}
                  placeholder="e.g. Youssef El-Hassan"
                  className="w-full py-2.5 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setAssignModalOrder(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAssign}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Assigning...' : 'Save Assignments'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Contract */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Create New Landscape Contract</h3>
                <p className="text-xs text-slate-400 mt-0.5">Register a direct villa or commercial project</p>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContractSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Scope Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Emirates Hills Luxury Villa Landscape"
                    value={newContractForm.serviceTitle}
                    onChange={(e) => setNewContractForm({ ...newContractForm, serviceTitle: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Client Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. HE Sheikh Mansoor Al Otaiba"
                    value={newContractForm.customerName}
                    onChange={(e) => setNewContractForm({ ...newContractForm, customerName: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="client@emirateshills.ae"
                    value={newContractForm.email}
                    onChange={(e) => setNewContractForm({ ...newContractForm, email: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="+971 50 123 4567"
                    value={newContractForm.phone}
                    onChange={(e) => setNewContractForm({ ...newContractForm, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Site Location</label>
                  <input
                    type="text"
                    placeholder="Emirates Hills Sector E, Villa 14, Dubai"
                    value={newContractForm.location}
                    onChange={(e) => setNewContractForm({ ...newContractForm, location: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Total Amount (AED)</label>
                  <input
                    type="number"
                    required
                    placeholder="450000"
                    value={newContractForm.totalAmount}
                    onChange={(e) => setNewContractForm({ ...newContractForm, totalAmount: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Initial Deposit Paid (AED)</label>
                  <input
                    type="number"
                    placeholder="150000"
                    value={newContractForm.paidAmount}
                    onChange={(e) => setNewContractForm({ ...newContractForm, paidAmount: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 uppercase mb-1">Payment Status</label>
                  <select
                    value={newContractForm.paymentStatus}
                    onChange={(e) => setNewContractForm({ ...newContractForm, paymentStatus: e.target.value })}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  >
                    <option value="Deposit Paid">Deposit Paid</option>
                    <option value="Partial">Partial</option>
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors"
                >
                  {actionLoading ? 'Creating Contract...' : 'Create Contract Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-white">Delete Order Record?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Are you sure you want to permanently delete contract{' '}
                <span className="font-mono font-bold text-emerald-400">{deleteConfirmId}</span>? This action cannot be reversed.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors"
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