import {
  fetchDashboardStart,
  fetchDashboardSuccess,
  fetchDashboardFailure,
  fetchSidebarBadgesSuccess,
  markInquiryReadSuccess,
  markNotificationReadSuccess,
  markAllNotificationsReadSuccess,
} from '../slices/dashboardSlice'

export const fetchDashboard = (timeframe = 'month') => async (dispatch) => {
  try {
    dispatch(fetchDashboardStart())
    const res = await fetch(`/api/v1/dashboard?timeframe=${encodeURIComponent(timeframe)}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Failed to fetch dashboard data')
    }

    dispatch(fetchDashboardSuccess(data.data || data))
  } catch (error) {
    dispatch(fetchDashboardFailure(error.message))
  }
}

export const fetchSidebarBadges = () => async (dispatch) => {
  try {
    const res = await fetch('/api/v1/dashboard/sidebar-badges', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })
    const data = await res.json()
    if (res.ok) {
      dispatch(fetchSidebarBadgesSuccess(data.data || data))
    }
  } catch (error) {
    console.error('Error fetching sidebar badges:', error)
  }
}

export const markInquiryRead = (id) => async (dispatch) => {
  try {
    const res = await fetch(`/api/v1/dashboard/inquiries/${id}/read`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
    })
    const data = await res.json()
    if (res.ok) {
      dispatch(markInquiryReadSuccess(id))
    }
  } catch (error) {
    console.error('Error marking inquiry as read:', error)
  }
}

export const markNotificationRead = (id) => async (dispatch) => {
  try {
    const res = await fetch(`/api/v1/dashboard/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
    })
    if (res.ok) {
      dispatch(markNotificationReadSuccess(id))
    }
  } catch (error) {
    console.error('Error marking notification as read:', error)
  }
}

export const markAllNotificationsRead = () => async (dispatch) => {
  try {
    const res = await fetch('/api/v1/dashboard/notifications/read-all', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
    })
    if (res.ok) {
      dispatch(markAllNotificationsReadSuccess())
    }
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
  }
}