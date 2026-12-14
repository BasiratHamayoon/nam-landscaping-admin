'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectSelectedOrder,
  selectOrders,
  selectOrdersLoading,
  selectOrdersActionLoading,
} from '@/redux/slices/orderSlice';
import {
  fetchOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  assignProjectManager,
  addOrderNote,
} from '@/redux/actions/orderActions';
import {
  ArrowLeft,
  Printer,
  Download,
  UserCheck,
  MapPin,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Plus,
  Briefcase,
  Phone,
  Mail,
  Building,
  RefreshCw,
  X,
  CreditCard,
  Layers,
  FileCheck2,
} from 'lucide-react';

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const orderId = params?.id;

  const orders = useSelector(selectOrders) || [];
  const selectedOrder = useSelector(selectSelectedOrder);
  const loading = useSelector(selectOrdersLoading);
  const actionLoading = useSelector(selectOrdersActionLoading);

  // Match order from state or selected
  const order =
    (selectedOrder && (selectedOrder.id || selectedOrder.customId || selectedOrder._id) === orderId)
      ? selectedOrder
      : orders.find((o) => (o.id || o.customId || o._id) === orderId);

  // Modals
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Local form state
  const [statusVal, setStatusVal] = useState('');
  const [milestoneVal, setMilestoneVal] = useState('');
  const [completionVal, setCompletionVal] = useState(0);
  const [statusNoteVal, setStatusNoteVal] = useState('');

  const [paymentStatusVal, setPaymentStatusVal] = useState('');
  const [paidAmountVal, setPaidAmountVal] = useState(0);

  const [pmVal, setPmVal] = useState('');
  const [engineerVal, setEngineerVal] = useState('');

  const [newNoteText, setNewNoteText] = useState('');

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
  }, [dispatch, orderId]);

  useEffect(() => {
    if (order) {
      setStatusVal(order.status || 'Pending Approval');
      setMilestoneVal(order.milestone || '');
      setCompletionVal(order.completionPercentage || 0);
      setPaymentStatusVal(order.paymentStatus || 'Unpaid');
      setPaidAmountVal(order.paidAmount || 0);
      setPmVal(order.projectManager || 'Eng. Tariq Al-Mansoor');
      setEngineerVal(order.leadEngineer || 'Youssef El-Hassan');
    }
  }, [order]);

  if (loading && !order) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center text-xs text-slate-400">
        <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mb-3" />
        <p>Loading contract specifications from database...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-8 flex items-center justify-center">
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-10 text-center max-w-md w-full shadow-2xl space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Record Not Found</h2>
          <p className="text-xs text-slate-400">
            The requested contract ID <span className="font-mono text-emerald-400">{orderId}</span> does not exist or has been removed.
          </p>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Orders List
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveStatus = async () => {
    await dispatch(
      updateOrderStatus({
        id: orderId,
        status: statusVal,
        milestone: milestoneVal,
        completionPercentage: Number(completionVal),
        note: statusNoteVal || `Status updated to ${statusVal}`,
      })
    );
    setShowStatusModal(false);
  };

  const handleSavePayment = async () => {
    await dispatch(
      updatePaymentStatus({
        id: orderId,
        paymentStatus: paymentStatusVal,
        paidAmount: Number(paidAmountVal),
      })
    );
    setShowPaymentModal(false);
  };

  const handleSaveAssign = async () => {
    await dispatch(
      assignProjectManager({
        id: orderId,
        projectManager: pmVal,
        leadEngineer: engineerVal,
      })
    );
    setShowAssignModal(false);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    await dispatch(
      addOrderNote({
        id: orderId,
        text: newNoteText,
        author: 'Admin Team',
      })
    );
    setNewNoteText('');
  };

  const totalAmount = Number(order.totalAmount) || 0;
  const subtotal = order.subtotal || Math.round(totalAmount / 1.05);
  const vatAmount = order.vatAmount || (totalAmount - subtotal);
  const remainingBalance = Math.max(0, totalAmount - (order.paidAmount || 0));

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active Contract':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Active Contract
          </span>
        );
      case 'In Progress':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> In Progress
          </span>
        );
      case 'Pending Approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-3.5 h-3.5" /> Pending Approval
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/orders"
            className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                {order.customId || order.id}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {order.type}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1 tracking-tight">
              {order.serviceTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white text-xs font-medium transition-colors shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" /> Print Summary
          </button>
          <button
            onClick={() => setShowStatusModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-md shadow-emerald-950/40"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Update Status
          </button>
        </div>
      </div>

      {/* Top Banner KPI Grid */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Contract Status</span>
          <div className="mt-2">{getStatusBadge(order.status)}</div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Project Value</span>
          <h3 className="text-xl font-bold text-white mt-1 font-mono">
            AED {totalAmount.toLocaleString()}
          </h3>
          <p className="text-[11px] text-emerald-400 font-medium mt-0.5">Includes 5% UAE Federal VAT</p>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Payment Status</span>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold border ${
                order.paymentStatus === 'Paid'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}
            >
              {order.paymentStatus}
            </span>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="text-xs font-medium text-sky-400 hover:underline"
            >
              Edit
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Paid: AED {Number(order.paidAmount || 0).toLocaleString()}
          </p>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Site Execution Progress</span>
          <div className="mt-1 flex items-center justify-between text-xs font-semibold text-slate-200">
            <span className="line-clamp-1">{order.milestone || 'Site Execution'}</span>
            <span className="font-mono text-emerald-400">{order.completionPercentage || 0}%</span>
          </div>
          <div className="w-full bg-slate-950 rounded-full h-2 mt-2 overflow-hidden border border-slate-800">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${order.completionPercentage || 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Main Detail Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Items, Timeline, Engineering Notes */}
        <div className="lg:col-span-8 space-y-6">
          {/* Scope of Work & Procurement Items */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Scope of Work & Procurement Bill of Quantities
              </h3>
              <span className="text-xs font-semibold text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-full">
                {order.items?.length || 0} Line Items
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-3">Item Description</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 text-right">Unit Price</th>
                    <th className="py-3 px-3 text-center">Qty</th>
                    <th className="py-3 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <tr key={item.id || idx} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-3 font-semibold text-white">{item.name}</td>
                        <td className="py-3.5 px-3 text-slate-400">{item.category}</td>
                        <td className="py-3.5 px-3 text-right font-mono text-slate-300">
                          AED {Number(item.price || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center font-bold text-slate-200">{item.quantity}</td>
                        <td className="py-3.5 px-3 text-right font-bold text-emerald-400 font-mono">
                          AED {Number(item.total || item.price * item.quantity).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-xs text-slate-500">
                        Custom Turnkey Contract (Lump-Sum Agreed Milestone Billing)
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="border-t border-slate-800 pt-4 flex flex-col items-end space-y-2 text-xs">
              <div className="flex justify-between w-64 text-slate-400">
                <span>Subtotal (Excl. VAT):</span>
                <span className="font-mono text-slate-200">AED {Math.round(subtotal).toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-64 text-slate-400">
                <span>UAE VAT (5%):</span>
                <span className="font-mono text-slate-200">AED {Math.round(vatAmount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-64 text-sm font-bold text-white pt-2 border-t border-slate-800">
                <span>Total Contract Sum:</span>
                <span className="font-mono text-emerald-400">AED {totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between w-64 text-slate-400 pt-1">
                <span>Amount Collected:</span>
                <span className="font-mono text-emerald-400 font-bold">AED {Number(order.paidAmount || 0).toLocaleString()}</span>
              </div>
              {remainingBalance > 0 && (
                <div className="flex justify-between w-64 text-rose-400 font-bold pt-1">
                  <span>Balance Outstanding:</span>
                  <span className="font-mono">AED {remainingBalance.toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Project Execution Log & History */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Project Execution Log & Lifecycle History
            </h3>

            <div className="relative pl-6 border-l-2 border-slate-800 space-y-6 my-4">
              {order.timeline && order.timeline.length > 0 ? (
                order.timeline.map((event, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[31px] top-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950 ring-2 ring-emerald-500/20"></div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 mb-1">
                      <span className="font-bold text-white text-sm">{event.status}</span>
                      <span className="font-mono text-slate-500 text-[11px]">{event.date}</span>
                    </div>
                    <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 mt-1">
                      {event.note}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No timeline entries generated yet.</p>
              )}
            </div>
          </div>

          {/* Internal Engineering Notes */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              Internal Engineering Notes & Site Observations
            </h3>

            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Log internal field inspection findings, soil test results, DEWA permits..."
                className="w-full p-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              ></textarea>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNoteText.trim() || actionLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Post Engineering Log
                </button>
              </div>
            </form>

            <div className="space-y-3 pt-2">
              {order.notes && order.notes.length > 0 ? (
                order.notes.map((note) => (
                  <div key={note.id || note._id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <UserCheck className="w-3.5 h-3.5" />
                        {note.author || 'Admin'}
                      </span>
                      <span className="text-slate-500 font-mono text-[11px]">{note.date}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">{note.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No engineering notes recorded yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Site, Management, Billing */}
        <div className="lg:col-span-4 space-y-6">
          {/* Client & Site Info */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Client & Site Information
              </h3>
              <Building className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block font-medium">Customer / Entity</span>
                <span className="font-bold text-white text-sm">{order.customerName}</span>
              </div>

              {order.company && (
                <div>
                  <span className="text-slate-500 block font-medium">Corporate Entity</span>
                  <span className="font-semibold text-slate-300">{order.company}</span>
                </div>
              )}

              <div>
                <span className="text-slate-500 block font-medium">Site Contact</span>
                <span className="font-semibold text-slate-300">{order.contactPerson || order.customerName}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-300 pt-1">
                <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <a href={`mailto:${order.email}`} className="text-sky-400 hover:underline line-clamp-1 font-mono">
                  {order.email}
                </a>
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="font-mono">{order.phone}</span>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-500 block font-medium mb-1">Project Site Location</span>
                <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="font-medium text-xs">{order.location || 'Dubai, UAE'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Operations Team */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Assigned Team
              </h3>
              <button
                onClick={() => setShowAssignModal(true)}
                className="text-xs text-sky-400 hover:underline font-medium"
              >
                Reassign
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Project Manager</span>
                  <span className="font-bold text-white">{order.projectManager || 'Eng. Tariq Al-Mansoor'}</span>
                </div>
                <Briefcase className="w-4 h-4 text-emerald-400" />
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider block">Lead Field Engineer</span>
                  <span className="font-bold text-white">{order.leadEngineer || 'Youssef El-Hassan'}</span>
                </div>
                <UserCheck className="w-4 h-4 text-sky-400" />
              </div>
            </div>
          </div>

          {/* Payment & Official VAT Tax Invoice */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Billing & Tax Invoice
              </h3>
              <CreditCard className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-semibold text-slate-200">{order.paymentMethod || 'Bank Wire / Cheque'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-500">Order Placed Date:</span>
                <span className="font-mono text-slate-300">{order.orderDate || 'Recent'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Official Tax Invoice:</span>
                <span className="font-mono text-emerald-400 font-bold">
                  INV-{(order.customId || order.id || '2025').replace('ORD-', '')}
                </span>
              </div>
            </div>

            <button
              onClick={() => alert(`Generating Official VAT Tax Invoice for ${order.customId || order.id}...`)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" /> Download VAT Tax Invoice (PDF)
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Status */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Update Contract Status</h3>
              <button onClick={() => setShowStatusModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Status</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="Active Contract">Active Contract</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Current Milestone</label>
                <input
                  type="text"
                  value={milestoneVal}
                  onChange={(e) => setMilestoneVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-300 uppercase mb-1">
                  <span>Progress</span>
                  <span className="font-mono text-emerald-400">{completionVal}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={completionVal}
                  onChange={(e) => setCompletionVal(e.target.value)}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Log Note</label>
                <textarea
                  rows={2}
                  value={statusNoteVal}
                  onChange={(e) => setStatusNoteVal(e.target.value)}
                  placeholder="Optional log entry..."
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowStatusModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStatus}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl"
              >
                {actionLoading ? 'Saving...' : 'Save Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Payment */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Update Payment Status</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Payment Status</label>
                <select
                  value={paymentStatusVal}
                  onChange={(e) => setPaymentStatusVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="Paid">Paid</option>
                  <option value="Deposit Paid">Deposit Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Paid Amount (AED)</label>
                <input
                  type="number"
                  value={paidAmountVal}
                  onChange={(e) => setPaidAmountVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePayment}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl"
              >
                {actionLoading ? 'Updating...' : 'Update Payment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Team Assignment */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Reassign Project Management</h3>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Project Manager</label>
                <input
                  type="text"
                  value={pmVal}
                  onChange={(e) => setPmVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase mb-1">Lead Field Engineer</label>
                <input
                  type="text"
                  value={engineerVal}
                  onChange={(e) => setEngineerVal(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white border border-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAssign}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl"
              >
                {actionLoading ? 'Saving...' : 'Save Team'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8 text-xs text-slate-400 font-mono">
          Loading contract specifications...
        </div>
      }
    >
      <OrderDetailContent />
    </Suspense>
  );
}