'use client';

import { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectSelectedInquiry,
  selectInquiriesLoading,
  selectInquiriesActionLoading,
} from '@/redux/slices/inquirySlice';
import {
  fetchInquiryById,
  updateInquiryStatus,
  assignConsultant,
  addInquiryNote,
} from '@/redux/actions/inquiryActions';
import {
  ArrowLeft,
  Phone,
  Mail,
  Building,
  MapPin,
  Calendar,
  Crown,
  Sparkles,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  X,
  Send,
  Briefcase,
  DollarSign,
} from 'lucide-react';

function InquiryDetailContent() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const inquiryId = params?.id;

  const inquiry = useSelector(selectSelectedInquiry);
  const loading = useSelector(selectInquiriesLoading);
  const actionLoading = useSelector(selectInquiriesActionLoading);

  const [showManageModal, setShowManageModal] = useState(false);
  const [statusVal, setStatusVal] = useState('');
  const [consultantVal, setConsultantVal] = useState('');
  const [consultationDateVal, setConsultationDateVal] = useState('');
  const [statusNoteVal, setStatusNoteVal] = useState('');

  const [newNoteText, setNewNoteText] = useState('');

  // Fetch from DB
  useEffect(() => {
    if (inquiryId) {
      dispatch(fetchInquiryById(inquiryId));
    }
  }, [inquiryId, dispatch]);

  useEffect(() => {
    if (inquiry) {
      setStatusVal(inquiry.status || 'New Lead');
      setConsultantVal(inquiry.assignedConsultant || 'Unassigned');
      setConsultationDateVal(inquiry.consultationDate || '');
    }
  }, [inquiry]);

  if (loading && !inquiry) {
    return (
      <div className="flex items-center justify-center p-16 text-slate-400 gap-2">
        <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
        <span className="text-sm font-medium">Loading consultation lead details...</span>
      </div>
    );
  }

  if (!inquiry && !loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center max-w-xl mx-auto my-12 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2
          className="text-2xl font-bold text-slate-100"
          style={{ fontFamily: 'var(--font-playfair), serif' }}
        >
          Consultation Inquiry Not Found
        </h2>
        <p className="text-sm text-slate-400">
          The requested inquiry record ID <span className="font-mono text-emerald-400">{inquiryId}</span> does not exist or has been removed.
        </p>
        <Link
          href="/dashboard/inquiries"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Inquiries
        </Link>
      </div>
    );
  }

  const handleSaveModal = async () => {
    const id = inquiry.id || inquiry.customId || inquiry._id;
    await dispatch(
      updateInquiryStatus({
        id,
        status: statusVal,
        consultationDate: consultationDateVal,
        consultant: consultantVal,
        note: statusNoteVal || `Status updated to ${statusVal}`,
      })
    );

    if (consultantVal !== inquiry.assignedConsultant) {
      await dispatch(
        assignConsultant({
          id,
          consultant: consultantVal,
        })
      );
    }
    setShowManageModal(false);
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    const id = inquiry.id || inquiry.customId || inquiry._id;
    await dispatch(
      addInquiryNote({
        id,
        text: newNoteText,
        author: 'Admin Consultant',
      })
    );
    setNewNoteText('');
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'VIP High':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-950/60 text-rose-300 border border-rose-800/60">
            <Crown className="w-3.5 h-3.5 text-rose-400 fill-rose-400/20" /> VIP High Priority
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-950/60 text-amber-300 border border-amber-800/60">
            Medium Priority
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
            Standard Priority
          </span>
        );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New Lead':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-950/60 text-blue-300 border border-blue-800/60">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" /> New Lead
          </span>
        );
      case 'Contacted':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
            <Phone className="w-3.5 h-3.5 text-cyan-400" /> Contacted
          </span>
        );
      case 'Consultation Scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/60 text-amber-300 border border-amber-800/60">
            <Calendar className="w-3.5 h-3.5 text-amber-400" /> Scheduled
          </span>
        );
      case 'Proposal Sent':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-950/60 text-purple-300 border border-purple-800/60">
            <Send className="w-3.5 h-3.5 text-purple-400" /> Proposal Sent
          </span>
        );
      case 'Contract Closed':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Closed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/inquiries"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-slate-950 text-emerald-400 border border-slate-800 px-2.5 py-0.5 rounded">
                {inquiry.id || inquiry.customId}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                {inquiry.submittedAt}
              </span>
            </div>
            <h1
              className="text-xl sm:text-2xl font-bold text-slate-100 mt-1"
              style={{ fontFamily: 'var(--font-playfair), serif' }}
            >
              {inquiry.clientName}
            </h1>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <a
            href={`tel:${inquiry.phone}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium transition-colors shadow-xs"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" /> Call Client
          </a>
          {inquiry.email && (
            <a
              href={`mailto:${inquiry.email}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium transition-colors shadow-xs"
            >
              <Mail className="w-3.5 h-3.5 text-blue-400" /> Email Client
            </a>
          )}
          <button
            onClick={() => setShowManageModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Manage Lead
          </button>
        </div>
      </div>

      {/* 4 Metric Bar */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Priority Ranking</span>
          <div className="mt-2">{getPriorityBadge(inquiry.priority)}</div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pipeline Status</span>
          <div className="mt-2">{getStatusBadge(inquiry.status)}</div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated Budget</span>
          <h3 className="text-lg font-bold text-emerald-400 mt-1 font-mono">{inquiry.estimatedBudget}</h3>
          <p className="text-xs text-slate-400 mt-0.5">{inquiry.serviceCategory}</p>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Site Consultation</span>
          <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-400 font-mono">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>{inquiry.consultationDate || 'Not Scheduled Yet'}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Consultant: {inquiry.assignedConsultant || 'Unassigned'}</p>
        </div>
      </div>

      {/* Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Client Statement Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3
                className="text-base font-bold text-slate-100"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Client Project Scope Statement
              </h3>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>

            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800/80 text-sm text-slate-300 leading-relaxed font-sans italic">
              "{inquiry.message}"
            </div>
          </div>

          {/* Timeline & Action Log */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <h3
              className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3"
              style={{ fontFamily: 'var(--font-playfair), serif' }}
            >
              Lead History & Action Log
            </h3>

            {inquiry.timeline && inquiry.timeline.length > 0 ? (
              <div className="relative pl-6 border-l-2 border-slate-800 space-y-6 my-4">
                {inquiry.timeline.map((event, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-950 border-2 border-emerald-500 ring-2 ring-emerald-950"></div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 mb-1">
                      <span className="font-bold text-slate-200 text-sm">{event.status}</span>
                      <span className="font-mono text-slate-500">{event.date}</span>
                    </div>
                    <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 mt-1">
                      {event.note}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic py-2">No historical log entries recorded yet.</p>
            )}
          </div>

          {/* Internal Team Consultation Notes */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <h3
              className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3"
              style={{ fontFamily: 'var(--font-playfair), serif' }}
            >
              Internal Consultation Notes
            </h3>

            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Log internal details regarding site access, engineering survey notes, or client budget discussions..."
                className="w-full p-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              ></textarea>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNoteText.trim() || actionLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg disabled:opacity-50 transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Post Consultation Note
                </button>
              </div>
            </form>

            <div className="space-y-3 pt-2">
              {inquiry.notes && inquiry.notes.length > 0 ? (
                inquiry.notes.map((note, index) => (
                  <div
                    key={note._id || index}
                    className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                        {note.author || 'Admin'}
                      </span>
                      <span className="text-slate-500 font-mono text-[11px]">{note.date}</span>
                    </div>
                    <p className="text-xs text-slate-300">{note.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 italic">No internal notes added for this lead.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Client Details Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3
                className="text-base font-bold text-slate-100"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Client Dossier
              </h3>
              <Building className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block font-medium">Full Name / Account</span>
                <span className="font-bold text-slate-100 text-sm">{inquiry.clientName}</span>
              </div>

              <div>
                <span className="text-slate-500 block font-medium">Company / Entity</span>
                <span className="font-medium text-slate-300">{inquiry.company || 'Private Owner'}</span>
              </div>

              {inquiry.email && (
                <div className="flex items-center gap-2 text-slate-300 pt-1">
                  <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <a href={`mailto:${inquiry.email}`} className="text-blue-400 hover:underline line-clamp-1">
                    {inquiry.email}
                  </a>
                </div>
              )}

              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{inquiry.phone}</span>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-500 block font-medium mb-1">Site Location</span>
                <div className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium">{inquiry.location}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{inquiry.propertyType}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Senior Consultant Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3
                className="text-base font-bold text-slate-100"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Lead Consultant
              </h3>
              <Briefcase className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                  Assigned Consultant
                </span>
                <span className="font-bold text-slate-100 text-sm">
                  {inquiry.assignedConsultant || 'Unassigned'}
                </span>
              </div>
              <UserCheck className="w-5 h-5 text-emerald-400" />
            </div>

            <button
              onClick={() => setShowManageModal(true)}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors"
            >
              Reassign or Reschedule
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Manage Consultation Lead */}
      {showManageModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3
                className="text-lg font-bold text-slate-100"
                style={{ fontFamily: 'var(--font-playfair), serif' }}
              >
                Manage Consultation Lead
              </h3>
              <button
                onClick={() => setShowManageModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Status</label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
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
                <label className="block text-xs font-semibold text-slate-300 mb-1">Consultant</label>
                <select
                  value={consultantVal}
                  onChange={(e) => setConsultantVal(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Eng. Tariq Al-Mansoor">Eng. Tariq Al-Mansoor</option>
                  <option value="Sarah Jenkins">Sarah Jenkins</option>
                  <option value="Faisal Farooq">Faisal Farooq</option>
                  <option value="Youssef El-Hassan">Youssef El-Hassan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Consultation Date & Time
                </label>
                <input
                  type="text"
                  value={consultationDateVal}
                  onChange={(e) => setConsultationDateVal(e.target.value)}
                  placeholder="e.g. 2025-02-28 11:00 AM"
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Status Note</label>
                <textarea
                  rows={2}
                  value={statusNoteVal}
                  onChange={(e) => setStatusNoteVal(e.target.value)}
                  placeholder="Optional log note regarding change..."
                  className="w-full py-2 px-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowManageModal(false)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white border border-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleSaveModal}
                className="px-4 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg disabled:opacity-50 transition-colors"
              >
                {actionLoading ? 'Saving...' : 'Save Updates'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InquiryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-slate-500 font-medium flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          <span>Loading consultation lead details...</span>
        </div>
      }
    >
      <InquiryDetailContent />
    </Suspense>
  );
}