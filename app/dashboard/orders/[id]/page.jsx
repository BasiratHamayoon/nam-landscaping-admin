'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CreditCard,
  Trash2,
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Wallet,
  ListChecks,
  StickyNote,
  Flag,
  PackageSearch,
  Info,
  Briefcase,
  Clock,
  PlusCircle,
} from 'lucide-react';
import {
  fetchOrders,
  updateOrderStatus,
  updatePaymentStatus,
  addOrderNote,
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
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold ${
        styles || 'border-slate-700 bg-slate-800 text-slate-300'
      }`}
    >
      {label}
    </span>
  );
}

function Card({ icon: Icon, title, children, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 ${className}`}>
      <div className="flex items-center gap-2 border-b border-slate-800 px-5 py-4">
        <Icon size={15} className="text-emerald-400" />
        <h2 className="text-sm font-bold text-white">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function OrderDetailPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const params = useParams();
  const orderId = String(params?.id || '');

  const { orders, isLoading, isLoaded } = useSelector((state) => state.orders);
  const [busy, setBusy] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoaded && !isLoading) dispatch(fetchOrders());
  }, [dispatch, isLoaded, isLoading]);

  const order = useMemo(
    () =>
      (orders || []).find((o) =>
        [o._id, o.id, o.customId, o.orderNumber]
          .filter(Boolean)
          .map(String)
          .includes(orderId)
      ),
    [orders, orderId]
  );

  const subtotal = useMemo(
    () => (order?.items || []).reduce((sum, item) => sum + Number(item.total || 0), 0),
    [order]
  );

  const balance = order
    ? Math.max(0, Number(order.totalAmount || 0) - Number(order.paidAmount || 0))
    : 0;

  const runAction = async (fn) => {
    if (!order || busy) return;
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const handleStatus = (status) =>
    runAction(() => dispatch(updateOrderStatus(order._id || order.id, status)));

  const handleMarkPaid = () =>
    runAction(() => dispatch(updatePaymentStatus(order._id || order.id, 'Paid')));

  const handleDelete = () => {
    if (!order) return;
    if (window.confirm(`Delete order ${order.id}? This action cannot be undone.`)) {
      runAction(async () => {
        await dispatch(deleteOrder(order._id || order.id));
        router.push('/dashboard/orders');
      });
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || !order || noteSubmitting) return;
    setNoteSubmitting(true);
    await dispatch(addOrderNote(order._id || order.id, newNote.trim()));
    setNewNote('');
    setNoteSubmitting(false);
  };

  /* ------------------------------ Loading & 404 ------------------------------ */
  if (isLoading && !order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="text-center">
          <RefreshCw size={24} className="mx-auto animate-spin text-emerald-500" />
          <p className="mt-3 text-sm text-slate-500">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <PackageSearch size={28} className="mx-auto text-slate-600" />
          <h1 className="mt-4 text-lg font-bold text-white">Order not found</h1>
          <p className="mt-2 text-sm text-slate-500">
            No order matches <span className="font-mono text-slate-400">{orderId}</span>.
          </p>
          <Link
            href="/dashboard/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
          >
            <ArrowLeft size={14} /> Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'Cancelled';
  const isCompleted = order.status === 'Completed';
  const actionable = !isCancelled && !isCompleted;

  return (
    <div className="min-h-screen bg-slate-950 p-4 sm:p-6 lg:p-8">
      {/* Back link */}
      <Link
        href="/dashboard/orders"
        className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={14} /> Back to Orders
      </Link>

      {/* Header bar */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl font-bold text-white sm:text-2xl">{order.id}</h1>
            <Badge label={order.type} styles={TYPE_STYLES[order.type]} />
            <Badge label={order.status} styles={STATUS_STYLES[order.status]} />
            <Badge label={order.paymentStatus} styles={PAYMENT_STYLES[order.paymentStatus]} />
          </div>
          <p className="mt-2 text-sm text-slate-500">{order.serviceTitle}</p>
        </div>

        {/* Status Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {order.status === 'Pending Approval' && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleStatus('Active Contract')}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                <Briefcase size={14} /> Approve Contract
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleStatus('In Progress')}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50"
              >
                <Clock size={14} /> Start Execution
              </button>
            </>
          )}

          {order.status === 'Active Contract' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatus('In Progress')}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50"
            >
              <Clock size={14} /> Move to In Progress
            </button>
          )}

          {actionable && order.status !== 'Pending Approval' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatus('Completed')}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-50"
            >
              <CheckCircle2 size={14} /> Mark Completed
            </button>
          )}

          {order.paymentStatus !== 'Paid' && !isCancelled && (
            <button
              type="button"
              disabled={busy}
              onClick={handleMarkPaid}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <CreditCard size={14} /> Mark as Paid
            </button>
          )}

          {actionable && (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleStatus('Cancelled')}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
            >
              <XCircle size={14} /> Cancel
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-400 transition-colors hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Current Milestone
            </p>
            <p className="mt-1 text-sm font-semibold text-white">{order.milestone}</p>
          </div>
          <span className="text-2xl font-bold text-emerald-400">
            {order.completionPercentage}%
          </span>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-500"
            style={{ width: `${Math.min(100, Math.max(0, order.completionPercentage))}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ------------------------- Left column ------------------------- */}
        <div className="space-y-6 xl:col-span-2">
          {/* Items */}
          <Card icon={ListChecks} title="Ordered Items & Specifications">
            {order.items.length === 0 ? (
              <p className="text-sm text-slate-500">
                No itemized products attached to this order.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="pb-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">Item</th>
                      <th className="pb-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">Qty</th>
                      <th className="pb-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">Price</th>
                      <th className="pb-3 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3">
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{item.category}</p>
                        </td>
                        <td className="py-3 text-right text-slate-300">{item.quantity}</td>
                        <td className="py-3 text-right text-slate-300">{formatAED(item.price)}</td>
                        <td className="py-3 text-right font-semibold text-white">{formatAED(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Internal Notes with Interactive Input */}
          <Card icon={StickyNote} title="Internal Project & Order Notes">
            <form onSubmit={handleAddNote} className="mb-5 space-y-3">
              <label htmlFor="new-order-note" className="block text-xs font-semibold text-slate-400">
                Add an internal note or supervisor comment:
              </label>
              <textarea
                id="new-order-note"
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Type note details here (e.g., Site survey scheduled for Thursday at 10 AM)..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm text-slate-200 placeholder-slate-600 outline-none transition-colors focus:border-emerald-500/50"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={noteSubmitting || !newNote.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
                >
                  <PlusCircle size={14} /> {noteSubmitting ? 'Saving Note...' : 'Add Note'}
                </button>
              </div>
            </form>

            <div className="border-t border-slate-800 pt-4">
              {order.notes.length === 0 ? (
                <p className="text-xs text-slate-500">No notes recorded for this order yet.</p>
              ) : (
                <ul className="space-y-3">
                  {order.notes.map((note, idx) => {
                    const text = typeof note === 'string' ? note : note.text || note.note || '';
                    const author = note.author || 'Supervisor';
                    const date = note.date || 'Recent';
                    return (
                      <li key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                        <p className="text-sm text-slate-300">{text}</p>
                        <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                          {author} • {date}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </Card>

          {/* Timeline */}
          <Card icon={Flag} title="Execution Milestone Timeline">
            {order.timeline.length === 0 ? (
              <p className="text-sm text-slate-500">No timeline updates recorded yet.</p>
            ) : (
              <ol className="relative space-y-5 border-l border-slate-800 pl-5">
                {order.timeline.map((step, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full border-2 border-emerald-500 bg-slate-950" />
                    <p className="text-sm font-semibold text-white">{step.title || step.label || 'Update'}</p>
                    {step.date && <p className="mt-0.5 text-[11px] text-slate-500">{step.date}</p>}
                    {step.description && (
                      <p className="mt-1 text-xs text-slate-400">{step.description}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        {/* ------------------------- Right column ------------------------ */}
        <div className="space-y-6">
          {/* Customer */}
          <Card icon={User} title="Customer Information">
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <User size={15} className="mt-0.5 shrink-0 text-slate-500" />
                <span className="font-medium text-white">{order.customerName}</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={15} className="mt-0.5 shrink-0 text-slate-500" />
                <span className="break-all text-slate-300">{order.email}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={15} className="mt-0.5 shrink-0 text-slate-500" />
                <span className="text-slate-300">{order.phone}</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={15} className="mt-0.5 shrink-0 text-slate-500" />
                <span className="text-slate-300">{order.location}</span>
              </li>
            </ul>
          </Card>

          {/* Payment summary */}
          <Card icon={Wallet} title="Payment Summary">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Items Subtotal</dt>
                <dd className="font-medium text-slate-300">{formatAED(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                <dt className="text-slate-500">Order Total</dt>
                <dd className="font-bold text-white">{formatAED(order.totalAmount)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Amount Paid</dt>
                <dd className="font-semibold text-emerald-400">{formatAED(order.paidAmount)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Balance Due</dt>
                <dd className={`font-semibold ${balance > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {formatAED(balance)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                <dt className="text-slate-500">Payment Method</dt>
                <dd className="text-slate-300">{order.paymentMethod}</dd>
              </div>
            </dl>
          </Card>

          {/* Meta */}
          <Card icon={Info} title="Order Specifications">
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <CalendarDays size={14} /> Order Date
                </span>
                <span className="text-slate-300">{order.orderDate}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <CreditCard size={14} /> Payment Status
                </span>
                <Badge label={order.paymentStatus} styles={PAYMENT_STYLES[order.paymentStatus]} />
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-500">
                  <Flag size={14} /> Milestone
                </span>
                <span className="max-w-[55%] text-right text-xs text-slate-300">{order.milestone}</span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}