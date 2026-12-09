import { apiFetch } from "@/lib/api"
import {
  loginStart,
  loginSuccess,
  loginFailure,
  logoutUser,
  setResetEmailSent,
  setPasswordResetSuccess,
  setAuthInitialized,
} from "../slices/authSlice"

export const loginAdmin =
  ({ email, password, rememberMe = false }) =>
  async (dispatch) => {
    dispatch(loginStart())
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, rememberMe }),
      })

      const user = {
        _id: data?._id || data?.id,
        id: data?.id || data?._id,
        name: data?.name || "Administrator",
        email: data?.email || email,
        role: data?.role || "Super Administrator",
        avatar: data?.avatar || "",
        avatarUrl: data?.avatarUrl || data?.avatar || "",
      }

      dispatch(loginSuccess({ user, rememberMe }))

      if (rememberMe) {
        try {
          localStorage.setItem("maple_admin_email", email)
        } catch {}
      } else {
        try {
          localStorage.removeItem("maple_admin_email")
        } catch {}
      }

      return { success: true, message: "Logged in successfully" }
    } catch (err) {
      const msg = err.message || "Invalid email or password"
      dispatch(loginFailure(msg))
      return { success: false, message: msg }
    }
  }

export const fetchCurrentUser = () => async (dispatch) => {
  try {
    const data = await apiFetch("/auth/me", { method: "GET" })
    if (data) {
      const user = {
        _id: data._id || data.id,
        id: data.id || data._id,
        name: data.name || "Administrator",
        email: data.email,
        role: data.role || "Super Administrator",
        avatar: data.avatar || "",
        avatarUrl: data.avatarUrl || data.avatar || "",
      }
      dispatch(loginSuccess({ user, rememberMe: false }))
    } else {
      dispatch(setAuthInitialized(true))
    }
  } catch {
    dispatch(logoutUser())
  } finally {
    dispatch(setAuthInitialized(true))
  }
}

export const logoutAdmin = () => async (dispatch) => {
  try {
    await apiFetch("/auth/logout", { method: "POST" })
  } catch {
    // Ignore network error on logout
  } finally {
    dispatch(logoutUser())
  }
}

export const sendResetLink = (email) => async (dispatch) => {
  try {
    const data = await apiFetch("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    })

    dispatch(
      setResetEmailSent({
        sent: true,
        email,
        resetToken: data?.resetToken || "",
        resetLink: data?.resetUrl || "",
      })
    )
    return { success: true, message: "Reset link dispatched" }
  } catch (err) {
    return { success: false, message: err.message || "Failed to process request" }
  }
}

export const resetPassword =
  ({ token, password, confirmPassword }) =>
  async (dispatch) => {
    try {
      await apiFetch(`/auth/reset-password/${token}`, {
        method: "PUT",
        body: JSON.stringify({ token, password, confirmPassword }),
      })

      dispatch(setPasswordResetSuccess(true))
      return { success: true, message: "Password updated successfully" }
    } catch (err) {
      return { success: false, message: err.message || "Reset failed" }
    }
  }