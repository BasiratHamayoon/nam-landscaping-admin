'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import {
  Search,
  RefreshCw,
  MoreVertical,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  ShoppingBag,
  FileText,
  Wallet,
  PackageSearch,
  ClipboardList,
  Briefcase,
} from 'lucide-react';
import {
  fetchOrders,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
} from '@/redux/actions/orderActions';

const STATUS_STYLES = {
  'Pending Approval': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'Active Contract': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  'In Progress': 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  Completed: 'border-teal-500/30 bg-teal-500/10 text-teal-400',
  Cancelled: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

const PAYMENT_STYLES = {
  Paid: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  Partial: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  Unpaid: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

const TYPE_STYLES = {
  'E-Commerce Purchase': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  'Service Contract': 'border-violet-500/30 bg-violet-500/10 text-violet-400',
};

const formatAED = (n) =>
  `AED ${Number(n || 0).toLocaleString('en-AE', { maximumFractionDigits: 2 })}`;

function Badge({ label, styles }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        styles || 'border-slate-700 bg-slate-800 text-slate-300'
      }`}
    >
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Portal Actions Dropdown (No overflow clipping, auto-repositions)  */
/* ------------------------------------------------------------------ */
const MENU_WIDTH = 224;
const MENU_HEIGHT = 290;

function RowActions({ order, onViewDetails, onStatusChange, onMarkPaid, onDelete }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const reposition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();

    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < MENU_HEIGHT + 12 && rect.top > MENU_HEIGHT + 12;

    const top = openUp
      ? Math.max(8, rect.top - MENU_HEIGHT - 8)
      : Math.min(window.innerHeight - MENU_HEIGHT - 8, rect.bottom + 8);

    let left = rect.right - MENU_WIDTH;
    if (left < 8) left = 8;
    if (left + MENU_WIDTH > window.innerWidth - 8) left = window.innerWidth - MENU_WIDTH - 8;

    setCoords({ top, left });
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    reposition();

    const handleScroll = () => reposition();
    const handleResize = () => setOpen(false);
    const handleMouseDown = (e) => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      if (buttonRef.current && buttonRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, reposition]);

  const itemCls =
    'flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white';

  const run = (fn) => () => {
    setOpen(false);
    fn();
  };

  const actionable = order.status !== 'Completed' && order.status !== 'Cancelled';

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Order actions"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
          open
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
            : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600 hover:text-white'
        }`}
      >
        <MoreVertical size={15} />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{ top: coords.top, left: coords.left, width: MENU_WIDTH }}
            className="fixed z-[9999] overflow-hidden rounded-xl border border-slate-700 bg-slate-900 py-1.5 shadow-2xl shadow-black/80"
          >
            <p className="px-3.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
              Order Actions
            </p>

            <button type="button" className={itemCls} onClick={run(() => onViewDetails(order))}>
              <Eye size={14} className="text-slate-400" /> View Details
            </button>

            {actionable && (
              <>
                <div className="mx-3 my-1.5 h-px bg-slate-800" />

                {order.status !== 'Active Contract' && (
                  <button
                    type="button"
                    className={itemCls}
                    onClick={run(() => onStatusChange(order, 'Active Contract'))}
                  >
                    <Briefcase size={14} className="text-emerald-400" /> Mark Active Contract
                  </button>
                )}

                {order.status !== 'In Progress' && (
                  <button
                    type="button"
                    className={itemCls}
                    onClick={run(() => onStatusChange(order, 'In Progress'))}
                  >
                    <Clock size={14} className="text-sky-400" /> Mark In Progress
                  </button>
                )}

                <button
                  type="button"
                  className={itemCls}
                  onClick={run(() => onStatusChange(order, 'Completed'))}
                >
                  <CheckCircle2 size={14} className="text-teal-400" /> Mark Completed
                </button>

                <button
                  type="button"
                  className={itemCls}
                  onClick={run(() => onStatusChange(order, 'Cancelled'))}
                >
                  <XCircle size={14} className="text-rose-400" /> Mark Cancelled
                </button>
              </>
            )}

            {order.paymentStatus !== 'Paid' && order.status !== 'Cancelled' && (
              <>
                <div className="mx-3 my-1.5 h-px bg-slate-800" />
                <button type="button" className={itemCls} onClick={run(() => onMarkPaid(order))}>
                  <CreditCard size={14} className="text-emerald-400" /> Mark as Paid
                </button>
              </>
            )}

            <div className="mx-3 my-1.5 h-px bg-slate-800" />

            <button
              type="button"
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
              onClick={run(() => onDelete(order))}
            >
              <Trash2 size={14} /> Delete Order
            </button>
          </div>,
          document.body
        )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Orders Page Component                                             */
/* ------------------------------------------------------------------ */
export default function OrdersPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { orders, isLoading, error } = useSelector((state) => state.orders);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter((order) => {
      const matchesType = typeFilter === 'All' || order.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const matchesSearch =
        !q ||
        [
          order.id,
          order.customId,
          order.orderNumber,
          order.customerName,
          order.email,
          order.phone,
          order.serviceTitle,
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q));
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [orders, search, typeFilter, statusFilter]);

  const stats = useMemo(() => {
    const list = orders || [];
    return {
      total: list.length,
      ecommerce: list.filter((o) => o.type === 'E-Commerce Purchase').length,
      contracts: list.filter((o) => o.type === 'Service Contract').length,
      revenue: list.reduce((sum, o) => sum + Number(o.paidAmount || 0), 0),
      pending: list.filter((o) => o.status === 'Pending Approval').length,
    };
  }, [orders]);

  const handleView = (order) => router.push(`/dashboard/orders/${order.id}`);

  const handleStatusChange = (order, status) => {
    dispatch(updateOrderStatus(order._id || order.id, status));
  };

  const handleMarkPaid = (order) => {
    dispatch(updatePaymentStatus(order._id || order.id, 'Paid'));
  };

  const handleDelete = (order) => {
    if (window.confirm(`Delete order ${order.id}? This action cannot be undone.`)) {
      dispatch(deleteOrder(order._id || order.id));
    }
  };

  const kpis = [
    { label: 'Total Orders', value: stats.total, icon: ClipboardList, accent: 'text-slate-300' },
    { label: 'E-Commerce', value: stats.ecommerce, icon: ShoppingBag, accent: 'text-emerald-400' },
    { label: 'Contracts', value: stats.contracts, icon: FileText, accent: 'text-violet-400' },
    { label: 'Collected Revenue', value: formatAED(stats.revenue), icon: Wallet, accent: 'text-emerald-400' },
    { label: 'Pending Approval', value: stats.pending, icon: Clock, accent: 'text-amber-400' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">Orders & Contracts</h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            The Maple Landscaping LLC — oversee customer checkout orders and contracts
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch(fetchOrders())}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                {kpi.label}
              </p>
              <kpi.icon size={15} className={kpi.accent} />
            </div>
            <p className={`mt-2 text-lg font-bold sm:text-xl ${kpi.accent}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer, email, or phone..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 outline-none transition-colors focus:border-emerald-500/50"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-slate-300 outline-none transition-colors focus:border-emerald-500/50"
        >
          <option value="All">All Types</option>
          <option value="E-Commerce Purchase">E-Commerce Purchase</option>
          <option value="Service Contract">Service Contract</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-slate-300 outline-none transition-colors focus:border-emerald-500/50"
        >
          <option value="All">All Statuses</option>
          <option value="Pending Approval">Pending Approval</option>
          <option value="Active Contract">Active Contract</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {error}
        </div>
      )}

      {/* Streamlined Table without redundant columns */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60">
              <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Order ID</th>
              <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Customer</th>
              <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Type</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">Total</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">Paid</th>
              <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Payment</th>
              <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/70">
            {isLoading && filteredOrders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-16 text-center">
                  <RefreshCw size={22} className="mx-auto animate-spin text-emerald-500" />
                  <p className="mt-3 text-sm text-slate-500">Loading orders...</p>
                </td>
              </tr>
            )}

            {!isLoading && filteredOrders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-16 text-center">
                  <PackageSearch size={26} className="mx-auto text-slate-600" />
                  <p className="mt-3 text-sm font-medium text-slate-400">No contracts or orders found</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Try adjusting your search criteria or refresh the list.
                  </p>
                </td>
              </tr>
            )}

            {filteredOrders.map((order) => (
              <tr key={order._id || order.id} className="transition-colors hover:bg-slate-800/40">
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleView(order)}
                    className="font-mono text-xs font-bold text-emerald-400 transition-colors hover:text-emerald-300 hover:underline"
                  >
                    {order.id}
                  </button>
                  <p className="mt-0.5 text-[11px] text-slate-500">{order.orderDate}</p>
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-white">{order.customerName}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{order.email}</p>
                </td>

                <td className="px-5 py-4">
                  <Badge label={order.type} styles={TYPE_STYLES[order.type]} />
                </td>

                <td className="px-5 py-4 text-right font-semibold text-white">
                  {formatAED(order.totalAmount)}
                </td>

                <td className="px-5 py-4 text-right font-medium text-emerald-400">
                  {formatAED(order.paidAmount)}
                </td>

                <td className="px-5 py-4">
                  <Badge label={order.paymentStatus} styles={PAYMENT_STYLES[order.paymentStatus]} />
                </td>

                <td className="px-5 py-4">
                  <Badge label={order.status} styles={STATUS_STYLES[order.status]} />
                </td>

                <td className="px-5 py-4 text-right">
                  <RowActions
                    order={order}
                    onViewDetails={handleView}
                    onStatusChange={handleStatusChange}
                    onMarkPaid={handleMarkPaid}
                    onDelete={handleDelete}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-right text-xs text-slate-600">
        Showing {filteredOrders.length} of {(orders || []).length} order(s)
      </p>
    </div>
  );
}