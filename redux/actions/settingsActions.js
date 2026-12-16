import {
  fetchSettingsStart,
  fetchSettingsSuccess,
  fetchSettingsFailure,
  updateStart,
  updateCompanyProfileSuccess,
  updateNotificationsSuccess,
  updatePricingRulesSuccess,
  updateSecuritySuccess,
  updateAllSuccess,
  updateFailure,
} from '../slices/settingsSlice';

const API_BASE = '/api/v1/settings';
const FALLBACK_BASE = 'http://127.0.0.1:5001/api/v1/settings';

const getAuthHeaders = () => {
  let token = '';
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('adminToken') || localStorage.getItem('token') || sessionStorage.getItem('adminToken') || sessionStorage.getItem('token') || '';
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

export const fetchAdminSettings = () => async (dispatch) => {
  dispatch(fetchSettingsStart());
  try {
    let res = await safeFetch('/admin', { headers: getAuthHeaders() });
    if (res.status === 404) res = await safeFetch('/', { headers: getAuthHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch system settings');
    const payload = data.data || data;
    dispatch(fetchSettingsSuccess(payload));
    return payload;
  } catch (err) {
    dispatch(fetchSettingsFailure(err.message));
    throw err;
  }
};

export const saveCompanyProfile = (profileData) => async (dispatch) => {
  dispatch(updateStart());
  try {
    const res = await safeFetch('/profile', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ companyProfile: profileData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update company profile');
    if (data.data?.settings) dispatch(updateAllSuccess(data.data.settings));
    else dispatch(updateCompanyProfileSuccess(data.data));
    return data.data;
  } catch (err) {
    dispatch(updateFailure(err.message));
    throw err;
  }
};

export const saveNotifications = (notifData) => async (dispatch) => {
  dispatch(updateStart());
  try {
    const res = await safeFetch('/notifications', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ notifications: notifData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update notifications');
    if (data.data?.settings) dispatch(updateAllSuccess(data.data.settings));
    else dispatch(updateNotificationsSuccess(data.data));
    return data.data;
  } catch (err) {
    dispatch(updateFailure(err.message));
    throw err;
  }
};

export const savePricingRules = (pricingData) => async (dispatch) => {
  dispatch(updateStart());
  try {
    const res = await safeFetch('/pricing', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ pricingRules: pricingData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update pricing rules');
    if (data.data?.settings) dispatch(updateAllSuccess(data.data.settings));
    else dispatch(updatePricingRulesSuccess(data.data));
    return data.data;
  } catch (err) {
    dispatch(updateFailure(err.message));
    throw err;
  }
};

export const saveSecurity = (securityData) => async (dispatch) => {
  dispatch(updateStart());
  try {
    const res = await safeFetch('/security', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ security: securityData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update security policies');
    if (data.data?.settings) dispatch(updateAllSuccess(data.data.settings));
    else dispatch(updateSecuritySuccess(data.data));
    return data.data;
  } catch (err) {
    dispatch(updateFailure(err.message));
    throw err;
  }
};