"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import {
  Bell,
  Search,
  CheckCheck,
  User,
  Settings,
  LogOut,
  ExternalLink,
} from "lucide-react"
import { logoutAdmin } from "@/redux/actions/authActions"
import { selectUser } from "@/redux/slices/authSlice"
import { selectDashboard } from "@/redux/slices/dashboardSlice"
import { markAllNotificationsRead } from "@/redux/actions/dashboardActions"

export default function AdminHeader() {
  const router = useRouter()
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const { notifications, unreadCount } = useSelector(selectDashboard)

  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  const handleLogout = async () => {
    await dispatch(logoutAdmin())
    router.replace("/login")
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      router.push(`/dashboard/orders?q=${encodeURIComponent(searchTerm.trim())}`)
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md hidden sm:block">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
          <Search className="h-4 w-4" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search contracts, leads, client names..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
        />
      </form>

      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-300 hover:border-slate-700 hover:text-white transition"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Notifications
                </span>
                <button
                  onClick={() => dispatch(markAllNotificationsRead())}
                  className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:underline"
                >
                  <CheckCheck className="h-3 w-3" /> Mark all read
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 py-2">
                {notifications && notifications.length > 0 ? (
                  notifications.map((n, i) => (
                    <div key={n._id || i} className="py-2.5 px-1 hover:bg-slate-800/40 rounded-lg transition">
                      <p className="text-xs font-semibold text-slate-200">{n.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.desc || n.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No active executive alerts
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 hover:border-slate-700 transition"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              {user?.name ? user.name[0].toUpperCase() : "A"}
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-slate-200">
              {user?.name?.split(" ")[0] || "Executive"}
            </span>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-48 rounded-xl border border-slate-800 bg-slate-900 py-1.5 shadow-2xl z-50">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-emerald-400 truncate">{user?.email}</p>
              </div>
              <Link
                href="/dashboard/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 transition"
              >
                <Settings className="h-3.5 w-3.5" /> Workspace Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}