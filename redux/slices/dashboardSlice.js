import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  timeframe: 'month',
  metricsByTimeframe: {
    week: null,
    month: null,
    year: null,
  },
  revenueChart: [],
  serviceBreakdown: [],
  recentOrders: [],
  recentInquiries: [],
  notifications: [],
  unreadCount: 0,
  unreadNotificationsCount: 0,
  sidebarBadges: {
    products: '',
    orders: '',
    newInquiries: '',
  },
  kpis: {
    totalOrders: 0,
    totalInquiries: 0,
    activeOrdersCount: 0,
  },
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    setTimeframe: (state, action) => {
      state.timeframe = action.payload;
    },
    fetchDashboardStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDashboardSuccess: (state, action) => {
      state.loading = false;
      const p = action.payload || {};
      if (p.timeframe) state.timeframe = p.timeframe;
      if (p.metricsByTimeframe) state.metricsByTimeframe = { ...state.metricsByTimeframe, ...p.metricsByTimeframe };
      if (p.revenueChart) state.revenueChart = p.revenueChart;
      if (p.serviceBreakdown) state.serviceBreakdown = p.serviceBreakdown;
      if (p.recentOrders) state.recentOrders = p.recentOrders;
      if (p.recentInquiries) state.recentInquiries = p.recentInquiries;
      if (p.notifications) {
        state.notifications = p.notifications;
        state.unreadNotificationsCount = p.notifications.filter(
          (n) => !n.isRead && !n.read
        ).length;
      }
      if (typeof p.unreadCount === 'number') state.unreadCount = p.unreadCount;
      if (p.sidebarBadges) state.sidebarBadges = { ...state.sidebarBadges, ...p.sidebarBadges };
      if (p.kpis) state.kpis = { ...state.kpis, ...p.kpis };
      state.error = null;
    },
    fetchDashboardFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    markInquiryReadSuccess: (state, action) => {
      const id = action.payload;
      state.recentInquiries = state.recentInquiries.map((inq) =>
        inq.id === id ? { ...inq, unread: false } : inq
      );
      state.unreadCount = Math.max(0, state.unreadCount - 1);
      const remaining = state.recentInquiries.filter((i) => i.unread).length;
      state.sidebarBadges.newInquiries = remaining > 0 ? String(remaining) : '';
    },
    markAllNotificationsReadSuccess: (state) => {
      state.notifications = (state.notifications || []).map((n) => ({
        ...n,
        isRead: true,
        read: true,
      }));
      state.unreadNotificationsCount = 0;
    },
    markNotificationReadSuccess: (state, action) => {
      const notifId = action.payload;
      state.notifications = (state.notifications || []).map((n) =>
        n._id === notifId || n.id === notifId ? { ...n, isRead: true, read: true } : n
      );
      state.unreadNotificationsCount = Math.max(0, (state.unreadNotificationsCount || 1) - 1);
    },
    fetchBadgesSuccess: (state, action) => {
      state.sidebarBadges = { ...state.sidebarBadges, ...(action.payload || {}) };
    },
  },
});

export const {
  setTimeframe,
  fetchDashboardStart,
  fetchDashboardSuccess,
  fetchDashboardFailure,
  markInquiryReadSuccess,
  markAllNotificationsReadSuccess,
  markNotificationReadSuccess,
  fetchBadgesSuccess,
} = dashboardSlice.actions;

// Selectors
export const selectDashboard = (state) =>
  state.dashboard || state.dashboards || initialState;

export const selectSidebarBadges = (state) =>
  state.dashboard?.sidebarBadges || initialState.sidebarBadges;

export const selectDashboardLoading = (state) =>
  state.dashboard?.loading || false;

export const selectNotifications = (state) =>
  state.dashboard?.notifications || [];

export const selectUnreadNotificationsCount = (state) =>
  state.dashboard?.unreadNotificationsCount || 0;

export default dashboardSlice.reducer;