import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  inquiries: [],
  selectedInquiry: null,
  kpis: {
    total: 0,
    vipCount: 0,
    scheduledCount: 0,
    closedCount: 0,
  },
  loading: false,
  actionLoading: false,
  error: null,
  filters: {
    search: '',
    category: 'all',
    status: 'all',
    priority: 'all',
  },
  viewMode: 'table', // 'table' | 'cards'
};

const inquirySlice = createSlice({
  name: 'inquiries',
  initialState,
  reducers: {
    // UI Filter & Mode Reducers
    setSearchQuery: (state, action) => {
      state.filters.search = action.payload;
    },
    setCategoryFilter: (state, action) => {
      state.filters.category = action.payload;
    },
    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },
    setPriorityFilter: (state, action) => {
      state.filters.priority = action.payload;
    },
    resetFilters: (state) => {
      state.filters = {
        search: '',
        category: 'all',
        status: 'all',
        priority: 'all',
      };
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },

    // Inquiries Async State Reducers
    fetchInquiriesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchInquiriesSuccess: (state, action) => {
      state.loading = false;
      state.inquiries = action.payload.inquiries || [];
      if (action.payload.kpis) {
        state.kpis = action.payload.kpis;
      }
      state.error = null;
    },
    fetchInquiriesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Single Inquiry
    fetchInquiryByIdStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchInquiryByIdSuccess: (state, action) => {
      state.loading = false;
      state.selectedInquiry = action.payload;
      state.error = null;
    },
    fetchInquiryByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Mutations (Create, Update, Note, Delete)
    actionStart: (state) => {
      state.actionLoading = true;
      state.error = null;
    },
    actionFailure: (state, action) => {
      state.actionLoading = false;
      state.error = action.payload;
    },
    createInquirySuccess: (state, action) => {
      state.actionLoading = false;
      state.inquiries.unshift(action.payload);
      state.kpis.total += 1;
      if (action.payload.priority === 'VIP High') state.kpis.vipCount += 1;
    },
    updateInquirySuccess: (state, action) => {
      state.actionLoading = false;
      const updated = action.payload;
      const id = updated.id || updated.customId || updated._id;
      state.inquiries = state.inquiries.map((item) =>
        (item.id === id || item._id === id || item.customId === id) ? updated : item
      );
      if (
        state.selectedInquiry &&
        (state.selectedInquiry.id === id ||
          state.selectedInquiry._id === id ||
          state.selectedInquiry.customId === id)
      ) {
        state.selectedInquiry = updated;
      }
    },
    deleteInquirySuccess: (state, action) => {
      state.actionLoading = false;
      const targetId = action.payload;
      state.inquiries = state.inquiries.filter(
        (i) => i.id !== targetId && i._id !== targetId && i.customId !== targetId
      );
      if (
        state.selectedInquiry &&
        (state.selectedInquiry.id === targetId ||
          state.selectedInquiry._id === targetId ||
          state.selectedInquiry.customId === targetId)
      ) {
        state.selectedInquiry = null;
      }
      state.kpis.total = Math.max(0, state.kpis.total - 1);
    },
  },
});

export const {
  setSearchQuery,
  setCategoryFilter,
  setStatusFilter,
  setPriorityFilter,
  resetFilters,
  setViewMode,
  fetchInquiriesStart,
  fetchInquiriesSuccess,
  fetchInquiriesFailure,
  fetchInquiryByIdStart,
  fetchInquiryByIdSuccess,
  fetchInquiryByIdFailure,
  actionStart,
  actionFailure,
  createInquirySuccess,
  updateInquirySuccess,
  deleteInquirySuccess,
} = inquirySlice.actions;

// Safe Root State Selectors
export const selectInquiries = (state) => state.inquiries?.inquiries || state.inquiry?.inquiries || [];
export const selectSelectedInquiry = (state) => state.inquiries?.selectedInquiry || state.inquiry?.selectedInquiry || null;
export const selectInquiryKPIs = (state) => state.inquiries?.kpis || state.inquiry?.kpis || { total: 0, vipCount: 0, scheduledCount: 0, closedCount: 0 };
export const selectInquiryFilters = (state) => state.inquiries?.filters || state.inquiry?.filters || initialState.filters;
export const selectInquiriesLoading = (state) => state.inquiries?.loading || state.inquiry?.loading || false;
export const selectInquiriesActionLoading = (state) => state.inquiries?.actionLoading || state.inquiry?.actionLoading || false;
export const selectInquiryViewMode = (state) => state.inquiries?.viewMode || state.inquiry?.viewMode || 'table';

export default inquirySlice.reducer;