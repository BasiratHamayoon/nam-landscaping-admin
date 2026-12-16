import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  companyProfile: {
    companyName: 'The Maple Landscaping LLC',
    licenseNumber: '',
    trnNumber: '',
    vatRate: 5,
    email: '',
    supportHotline: '',
    headquarters: '',
    freeDeliveryThreshold: 500,
    topBannerText: '',
  },
  notifications: {
    emailVipLeads: true,
    smsHighValueOrders: true,
    weeklyExecutiveDigest: true,
    lowStockAlerts: true,
  },
  pricingRules: {
    minContractValue: 15000,
    defaultPaymentTerms: '40% Advance / 40% Progress / 20% Handover',
  },
  security: {
    require2FA: false,
    sessionTimeoutMinutes: 60,
  },
  loading: false,
  actionLoading: false,
  error: null,
  lastUpdated: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    fetchSettingsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSettingsSuccess: (state, action) => {
      state.loading = false;
      const p = action.payload || {};
      if (p.companyProfile) state.companyProfile = { ...state.companyProfile, ...p.companyProfile };
      if (p.notifications) state.notifications = { ...state.notifications, ...p.notifications };
      if (p.pricingRules) state.pricingRules = { ...state.pricingRules, ...p.pricingRules };
      if (p.security) state.security = { ...state.security, ...p.security };
      if (p.updatedAt) state.lastUpdated = p.updatedAt;
      state.error = null;
    },
    fetchSettingsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateStart: (state) => {
      state.actionLoading = true;
      state.error = null;
    },
    updateCompanyProfileSuccess: (state, action) => {
      state.actionLoading = false;
      if (action.payload) {
        const data = action.payload.companyProfile || action.payload;
        state.companyProfile = { ...state.companyProfile, ...data };
      }
      state.lastUpdated = new Date().toISOString();
    },
    updateNotificationsSuccess: (state, action) => {
      state.actionLoading = false;
      if (action.payload) {
        const data = action.payload.notifications || action.payload;
        state.notifications = { ...state.notifications, ...data };
      }
      state.lastUpdated = new Date().toISOString();
    },
    updatePricingRulesSuccess: (state, action) => {
      state.actionLoading = false;
      if (action.payload) {
        const data = action.payload.pricingRules || action.payload;
        state.pricingRules = { ...state.pricingRules, ...data };
      }
      state.lastUpdated = new Date().toISOString();
    },
    updateSecuritySuccess: (state, action) => {
      state.actionLoading = false;
      if (action.payload) {
        const data = action.payload.security || action.payload;
        state.security = { ...state.security, ...data };
      }
      state.lastUpdated = new Date().toISOString();
    },
    updateAllSuccess: (state, action) => {
      state.actionLoading = false;
      const p = action.payload || {};
      if (p.companyProfile) state.companyProfile = { ...state.companyProfile, ...p.companyProfile };
      if (p.notifications) state.notifications = { ...state.notifications, ...p.notifications };
      if (p.pricingRules) state.pricingRules = { ...state.pricingRules, ...p.pricingRules };
      if (p.security) state.security = { ...state.security, ...p.security };
      state.lastUpdated = p.updatedAt || new Date().toISOString();
    },
    updateFailure: (state, action) => {
      state.actionLoading = false;
      state.error = action.payload;
    },
    clearSettingsError: (state) => {
      state.error = null;
    },
  },
});

export const {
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
  clearSettingsError,
} = settingsSlice.actions;

export const selectCompanyProfile = (s) => s.settings?.companyProfile || initialState.companyProfile;
export const selectNotificationSettings = (s) => s.settings?.notifications || initialState.notifications;
export const selectPricingRules = (s) => s.settings?.pricingRules || initialState.pricingRules;
export const selectSecuritySettings = (s) => s.settings?.security || initialState.security;
export const selectSettingsLoading = (s) => s.settings?.loading || false;
export const selectSettingsActionLoading = (s) => s.settings?.actionLoading || false;
export const selectSettingsError = (s) => s.settings?.error || null;
export const selectSettingsLastUpdated = (s) => s.settings?.lastUpdated || null;

export default settingsSlice.reducer;