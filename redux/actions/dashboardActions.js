import {
  fetchDashboardStart,
  fetchDashboardSuccess,
  fetchDashboardFailure,
  markInquiryReadSuccess,
  markAllNotificationsReadSuccess,
  markNotificationReadSuccess,
  fetchBadgesSuccess,
  setTimeframe,
} from '../slices/dashboardSlice';

const API_BASE = '/api/v1/dashboard';
const FALLBACK_BASE = 'http://127.0.0.1:5001/api/v1/dashboard';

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

const safeFetch = async (path, options = {}) => {
  try {
    const res = await fetch(`${API_BASE}${path}`, options);
    if (res.ok || (res.status !== 404 && res.status !== 502)) return res;
    return await fetch(`${FALLBACK_BASE}${path}`, options);
  } catch {
    return await fetch(`${FALLBACK_BASE}${path}`, options);
  }
};

// 1. Fetch Dashboard Telemetry & Matrix
export const fetchDashboard = (timeframe = 'month') => async (dispatch) => {
  dispatch(fetchDashboardStart());
  dispatch(setTimeframe(timeframe));
  try {
    const res = await safeFetch(`/?timeframe=${timeframe}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch dashboard overview');
    const payload = data.data || {};
    dispatch(fetchDashboardSuccess(payload));
    if (payload.sidebarBadges) dispatch(fetchBadgesSuccess(payload.sidebarBadges));
    return payload;
  } catch (err) {
    dispatch(fetchDashboardFailure(err.message));
    throw err;
  }
};

// 2. Fetch Live Sidebar Badges
export const fetchSidebarBadges = () => async (dispatch) => {
  try {
    const res = await safeFetch('/sidebar-badges', { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch badges');
    dispatch(fetchBadgesSuccess(data.data || {}));
    return data.data;
  } catch (err) {
    console.error('Sidebar badges error:', err.message);
    return null;
  }
};

// 3. Mark Single Inquiry Read
export const markInquiryRead = (id) => async (dispatch) => {
  dispatch(markInquiryReadSuccess(id));
  try {
    const res = await safeFetch(`/inquiries/${id}/read`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Failed to mark inquiry read');
    dispatch(fetchSidebarBadges());
    return data.data;
  } catch (err) {
    console.error('markInquiryRead:', err.message);
    return null;
  }
};

// 4. Mark All Notifications as Read (Required by AdminHeader.jsx)
export const markAllNotificationsRead = () => async (dispatch) => {
  // Optimistic UI update in Redux store
  dispatch(markAllNotificationsReadSuccess());

  try {
    // Attempt backend sync across common notification endpoints
    let res = await safeFetch('/notifications/read-all', {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });

    if (!res.ok) {
      res = await fetch('/api/v1/notifications/read-all', {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
    }

    const data = await res.json().catch(() => ({}));
    return data;
  } catch (err) {
    // Silently continue since UI state has already been marked as read
    console.warn('markAllNotificationsRead sync skipped:', err.message);
  }
};

// 5. Mark Single Notification as Read
export const markNotificationRead = (id) => async (dispatch) => {
  dispatch(markNotificationReadSuccess(id));
  try {
    await safeFetch(`/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
  } catch (err) {
    console.warn('markNotificationRead sync skipped:', err.message);
  }
};