"use client"

import { useState } from "react"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
import { ArrowLeft, Mail, Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { sendResetLink } from "@/redux/actions/authActions"
import { selectAuth } from "@/redux/slices/authSlice"

export default function ForgotPasswordPage() {
  const dispatch = useDispatch()
  const { resetEmailSent, resetToken } = useSelector(selectAuth)

  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (!email) {
      setError("Please enter your registered admin email address.")
      return
    }

    setLoading(true)
    const result = await dispatch(sendResetLink(email))
    setLoading(false)

    if (result.success) {
      setSubmitted(true)
    } else {
      setError(result.message || "Failed to dispatch recovery link. Verify your address.")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-emerald-500/20 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-emerald-400 transition mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
        </Link>

        <h1 className="font-serif text-2xl font-bold text-white mb-2">Reset Password</h1>
        <p className="text-sm text-slate-400 mb-6">
          Enter your executive email to receive a secure password recovery token.
        </p>

        {submitted || resetEmailSent ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
              <div className="flex items-center gap-2 mb-2 font-semibold">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" /> Link Dispatched
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                If an admin account is registered to <strong className="text-white">{email}</strong>, a reset link valid for 15 minutes has been transmitted.
              </p>
            </div>

            {resetToken && (
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 text-xs">
                <span className="text-slate-400 block mb-1">Development Quick Access:</span>
                <Link
                  href={`/login/reset-password?token=${resetToken}`}
                  className="font-mono text-emerald-400 underline break-all"
                >
                  Click here to proceed directly to reset page
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Registered Work Email
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@maplelandscaping.ae"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Send Recovery Email</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}