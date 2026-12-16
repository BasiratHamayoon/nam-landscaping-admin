import {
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
} from '../slices/inquirySlice';

const API_BASE = '/api/v1/inquiries';
const FALLBACK_BASE = 'http://127.0.0.1:5001/api/v1/inquiries';

const getAuthHeaders = () => {
  let token = '';
  if (typeof window !== 'undefined') {
    token =
      localStorage.getItem('adminToken') ||
      localStorage.getItem('token') ||
      sessionStorage.getItem('adminToken') ||
      sessionStorage.getItem('token') ||
      '';
  }
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const normalizeInquiry = (item = {}) => ({
  ...item,
  id: item.customId || item._id?.toString() || item.id,
  submittedAt:
    item.submittedAt ||
    (item.createdAt
      ? new Date(item.createdAt).toISOString().replace('T', ' ').substring(0, 16)
      : 'Just now'),
  timeline: Array.isArray(item.timeline) ? item.timeline : [],
  notes: Array.isArray(item.notes) ? item.notes : [],
});

const safeFetch = async (urlPath, options = {}) => {
  const primaryUrl = `${API_BASE}${urlPath}`;
  try {
    const res = await fetch(primaryUrl, options);
    if (res.ok || (res.status !== 404 && res.status !== 502)) {
      return res;
    }
    return await fetch(`${FALLBACK_BASE}${urlPath}`, options);
  } catch {
    return await fetch(`${FALLBACK_BASE}${urlPath}`, options);
  }
};

// 1. Fetch All Inquiries & KPIs
export const fetchInquiries = (queryParams = {}) => async (dispatch) => {
  dispatch(fetchInquiriesStart());
  try {
    const params = new URLSearchParams();
    if (queryParams.search) params.append('search', queryParams.search);
    if (queryParams.status && queryParams.status !== 'all') params.append('status', queryParams.status);
    if (queryParams.category && queryParams.category !== 'all') params.append('category', queryParams.category);
    if (queryParams.priority && queryParams.priority !== 'all') params.append('priority', queryParams.priority);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const res = await safeFetch(`/admin/all${queryString}`, {
      headers: getAuthHeaders(),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch consultation inquiries');
    }

    const payload = data.data || {};
    const rawInquiries = payload.inquiries || (Array.isArray(payload) ? payload : []);
    const normalizedInquiries = rawInquiries.map(normalizeInquiry);

    const kpis = payload.kpis || {
      total: normalizedInquiries.length,
      vipCount: normalizedInquiries.filter((i) => i.priority === 'VIP High').length,
      scheduledCount: normalizedInquiries.filter((i) => i.status === 'Consultation Scheduled').length,
      closedCount: normalizedInquiries.filter((i) => i.status === 'Contract Closed').length,
    };

    dispatch(fetchInquiriesSuccess({ inquiries: normalizedInquiries, kpis }));
    return normalizedInquiries;
  } catch (err) {
    dispatch(fetchInquiriesFailure(err.message));
    throw err;
  }
};

// 2. Fetch Single Inquiry By ID
export const fetchInquiryById = (id) => async (dispatch) => {
  dispatch(fetchInquiryByIdStart());
  try {
    const res = await safeFetch(`/admin/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || `Inquiry ${id} not found`);
    }

    const normalized = normalizeInquiry(data.data || data);
    dispatch(fetchInquiryByIdSuccess(normalized));
    return normalized;
  } catch (err) {
    dispatch(fetchInquiryByIdFailure(err.message));
    throw err;
  }
};

// 3. Create / Log New Consultation Inquiry
export const createInquiry = (inquiryData) => async (dispatch) => {
  dispatch(actionStart());
  try {
    const res = await safeFetch('/', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(inquiryData),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to submit consultation lead');
    }

    const doc = data.data?.inquiry || data.data || inquiryData;
    const normalized = normalizeInquiry(doc);
    dispatch(createInquirySuccess(normalized));
    return normalized;
  } catch (err) {
    dispatch(actionFailure(err.message));
    throw err;
  }
};

// 4. Update Inquiry Status, Schedule & Timeline Note
export const updateInquiryStatus = ({ id, status, consultationDate, consultant, note }) => async (dispatch) => {
  dispatch(actionStart());
  try {
    const res = await safeFetch(`/admin/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, consultationDate, consultant, note }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to update consultation lead status');
    }

    const normalized = normalizeInquiry(data.data || data);
    dispatch(updateInquirySuccess(normalized));
    return normalized;
  } catch (err) {
    dispatch(actionFailure(err.message));
    throw err;
  }
};

// 5. Assign Senior Consultant
export const assignConsultant = ({ id, consultant }) => async (dispatch) => {
  dispatch(actionStart());
  try {
    const res = await safeFetch(`/admin/${id}/assign`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ consultant }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to assign consultant');
    }

    const normalized = normalizeInquiry(data.data || data);
    dispatch(updateInquirySuccess(normalized));
    return normalized;
  } catch (err) {
    dispatch(actionFailure(err.message));
    throw err;
  }
};

// 6. Add Internal Note
export const addInquiryNote = ({ id, text, author }) => async (dispatch) => {
  dispatch(actionStart());
  try {
    const res = await safeFetch(`/admin/${id}/notes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ text, author }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to add internal note');
    }

    const normalized = normalizeInquiry(data.data || data);
    dispatch(updateInquirySuccess(normalized));
    return normalized;
  } catch (err) {
    dispatch(actionFailure(err.message));
    throw err;
  }
};

// 7. Delete Inquiry
export const deleteInquiry = (id) => async (dispatch) => {
  dispatch(actionStart());
  try {
    const res = await safeFetch(`/admin/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to delete inquiry');
    }

    dispatch(deleteInquirySuccess(id));
    return id;
  } catch (err) {
    dispatch(actionFailure(err.message));
    throw err;
  }
};

// 8. Export CSV Direct Download
export const exportInquiriesCsv = () => async () => {
  try {
    const res = await safeFetch('/admin/export-csv', {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error('Failed to generate CSV export');

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TheMapleLandscaping-Consultation-Leads-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error('CSV Export Error:', err);
    throw err;
  }
};