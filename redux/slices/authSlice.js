import { createSlice } from "@reduxjs/toolkit"

const initialState = {
  user: null,
  isAuthenticated: false,
  initialized: false,
  loading: false,
  error: null,
  rememberMe: false,
  savedEmail: "",
  resetEmailSent: false,
  resetEmail: "",
  resetToken: "",
  resetLink: "",
  passwordResetSuccess: false,
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true
      state.error = null
    },
    loginSuccess: (state, action) => {
      const { user, rememberMe } = action.payload || {}
      state.loading = false
      state.isAuthenticated = true
      state.initialized = true
      state.user = user || null
      state.error = null
      state.rememberMe = Boolean(rememberMe)
      if (rememberMe && user?.email) {
        state.savedEmail = user.email
      }
    },
    loginFailure: (state, action) => {
      state.loading = false
      state.isAuthenticated = false
      state.error = action.payload || "Login failed"
    },
    logoutUser: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.initialized = true
      state.loading = false
      state.error = null
      state.resetToken = ""
      state.resetLink = ""
      state.passwordResetSuccess = false
    },
    setRememberMe: (state, action) => {
      state.rememberMe = Boolean(action.payload)
    },
    setResetEmailSent: (state, action) => {
      const payload = action.payload || {}
      state.resetEmailSent = Boolean(payload.sent)
      state.resetEmail = payload.email || ""
      state.resetToken = payload.resetToken || ""
      state.resetLink = payload.resetLink || ""
    },
    setPasswordResetSuccess: (state, action) => {
      state.passwordResetSuccess = Boolean(action.payload)
    },
    setAuthInitialized: (state, action) => {
      state.initialized = action.payload !== undefined ? action.payload : true
      state.loading = false
    },
  },
})

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logoutUser,
  setRememberMe,
  setResetEmailSent,
  setPasswordResetSuccess,
  setAuthInitialized,
} = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user

export default authSlice.reducer