import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  loading: true,
  timeframe: "year",
  metricsByTimeframe: {
    week: {},
    month: {},
    year: {},
  },
  revenueChart: [],
  serviceBreakdown: [],
  recentOrders: [],
  recentInquiries: [],
  notifications: [],
  unreadCount: 0,
  sidebarBadges: {
    products: "",
    orders: "",
    newInquiries: "",
  },
  kpis: {},
}

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setDashboardLoading: (state, action) => {
      state.loading = Boolean(action.payload)
    },
    setDashboardData: (state, action) => {
      Object.assign(state, action.payload || {})
      state.loading = false
    },
    setTimeframe: (state, action) => {
      state.timeframe = action.payload || "year"
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((n) => {
        n.read = true
      })
      state.unreadCount = 0
    },
    markInquiryRead: (state, action) => {
      const id = action.payload
      const target = state.recentInquiries.find((inq) => inq.id === id)
      if (target && target.unread) {
        target.unread = false
        const current = parseInt(state.sidebarBadges.newInquiries, 10) || 0
        state.sidebarBadges.newInquiries = current > 1 ? String(current - 1) : ""
      }
    },
  },
})

export const {
  setDashboardLoading,
  setDashboardData,
  setTimeframe,
  markAllNotificationsRead,
  markInquiryRead,
} = dashboardSlice.actions

export const selectDashboard = (state) => state.dashboard

export default dashboardSlice.reducer