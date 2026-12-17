import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  dashboard: null,
  loading: false,
  error: null,
  sidebarBadges: {
    products: '',
    orders: '',
    newInquiries: '',
    projects: '',
  },
  notifications: [],
  unreadNotificationsCount: 0,
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    fetchDashboardStart: (state) => {
      state.loading = true
      state.error = null
    },
    fetchDashboardSuccess: (state, action) => {
      state.loading = false
      state.dashboard = action.payload
      if (action.payload?.sidebarBadges) {
        state.sidebarBadges = action.payload.sidebarBadges
      }
      if (action.payload?.notifications) {
        state.notifications = action.payload.notifications
        state.unreadNotificationsCount = action.payload.notifications.filter((n) => !n.isRead).length
      }
    },
    fetchDashboardFailure: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
    fetchSidebarBadgesSuccess: (state, action) => {
      state.sidebarBadges = action.payload
    },
    markInquiryReadSuccess: (state, action) => {
      const id = action.payload
      if (state.dashboard?.recentInquiries) {
        state.dashboard.recentInquiries = state.dashboard.recentInquiries.map((inq) =>
          inq.id === id || inq._id === id ? { ...inq, unread: false, isRead: true } : inq
        )
      }
    },
    markNotificationReadSuccess: (state, action) => {
      const id = action.payload
      state.notifications = state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      )
      state.unreadNotificationsCount = Math.max(0, state.unreadNotificationsCount - 1)
    },
    markAllNotificationsReadSuccess: (state) => {
      state.notifications = state.notifications.map((n) => ({ ...n, isRead: true }))
      state.unreadNotificationsCount = 0
    },
  },
})

// Action Creators
export const {
  fetchDashboardStart,
  fetchDashboardSuccess,
  fetchDashboardFailure,
  fetchSidebarBadgesSuccess,
  markInquiryReadSuccess,
  markNotificationReadSuccess,
  markAllNotificationsReadSuccess,
} = dashboardSlice.actions

// Selectors for AdminHeader & Dashboard components
export const selectDashboard = (state) => state.dashboard?.dashboard || null
export const selectDashboardLoading = (state) => state.dashboard?.loading || false
export const selectDashboardError = (state) => state.dashboard?.error || null
export const selectSidebarBadges = (state) => state.dashboard?.sidebarBadges || { products: '', orders: '', newInquiries: '', projects: '' }
export const selectNotifications = (state) => state.dashboard?.notifications || []
export const selectUnreadNotificationsCount = (state) => state.dashboard?.unreadNotificationsCount || 0

export default dashboardSlice.reducer