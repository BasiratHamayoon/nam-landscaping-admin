import { apiFetch } from "@/lib/api"
import {
  setDashboardLoading,
  setDashboardData,
  markAllNotificationsRead as markAllReadState,
  markInquiryRead as markInquiryReadState,
} from "../slices/dashboardSlice"

export const fetchDashboard =
  (timeframe = "year") =>
  async (dispatch) => {
    dispatch(setDashboardLoading(true))
    try {
      const data = await apiFetch(`/dashboard?timeframe=${encodeURIComponent(timeframe)}`, {
        method: "GET",
      })
      dispatch(setDashboardData(data))
      return { success: true, data }
    } catch (err) {
      dispatch(setDashboardLoading(false))
      return { success: false, message: err.message }
    }
  }

export const refreshSidebarBadges = () => async (dispatch) => {
  try {
    const badges = await apiFetch("/dashboard/sidebar-badges", { method: "GET" })
    dispatch(setDashboardData({ sidebarBadges: badges }))
  } catch {}
}

export const markInquiryRead = (id) => async (dispatch) => {
  dispatch(markInquiryReadState(id))
  try {
    await apiFetch(`/dashboard/inquiries/${id}/read`, { method: "PATCH" })
  } catch {}
}

export const markAllNotificationsRead = () => async (dispatch) => {
  dispatch(markAllReadState())
  try {
    await apiFetch("/notifications/mark-all-read", { method: "PATCH" })
  } catch {}
}