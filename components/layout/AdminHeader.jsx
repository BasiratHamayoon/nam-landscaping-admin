'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import {
  Menu,
  Bell,
  CheckCheck,
  User,
  LogOut,
  Sparkles,
  ExternalLink,
  ChevronDown
} from 'lucide-react'

import { logoutAdmin } from '@/redux/actions/authActions'
import { selectUser } from '@/redux/slices/authSlice'
import {
  selectDashboard,
  selectNotifications,
  selectUnreadNotificationsCount
} from '@/redux/slices/dashboardSlice'
import { markAllNotificationsRead } from '@/redux/actions/dashboardActions'

export default function AdminHeader({ onOpenSidebar }) {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const dashboard = useSelector(selectDashboard)
  const notifications = useSelector(selectNotifications)
  const unreadCount = useSelector(selectUnreadNotificationsCount)

  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead())
  }

  const handleLogout = () => {
    dispatch(logoutAdmin())
  }

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Burger Menu Icon & Brand Subtitle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900 rounded-lg transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Operations
            </span>
          </div>
        </div>

        {/* Right Actions: Notifications & Admin Profile */}
        <div className="flex items-center gap-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen)
                setUserDropdownOpen(false)
              }}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900 rounded-lg transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-50">
                <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-100">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 text-[10px] font-semibold rounded bg-emerald-500/20 text-emerald-400">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No new operational alerts.
                    </div>
                  ) : (
                    notifications.map((item, idx) => (
                      <div
                        key={item._id || idx}
                        className={`p-3 text-xs transition-colors ${
                          item.isRead ? 'bg-slate-900 text-slate-400' : 'bg-slate-950/60 text-slate-200'
                        }`}
                      >
                        <p className="font-medium text-slate-100 mb-0.5">{item.title || 'System Notification'}</p>
                        <p className="text-slate-400 text-[11px] leading-relaxed">{item.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setUserDropdownOpen(!userDropdownOpen)
                setNotificationsOpen(false)
              }}
              className="flex items-center gap-2 p-1.5 hover:bg-slate-900 rounded-lg transition-colors border border-transparent hover:border-slate-800"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'M'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-slate-200 leading-tight">
                  {user?.name || 'Administrator'}
                </div>
                <div className="text-[10px] text-slate-400 leading-tight">The Maple Landscaping</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1 z-50 text-xs">
                <div className="px-3 py-2 border-b border-slate-800 text-slate-400">
                  Signed in as <strong className="text-slate-200 block truncate">{user?.email || 'admin@themaple.ae'}</strong>
                </div>
                <Link
                  href="/dashboard/settings"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-slate-300 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
                >
                  <User className="w-3.5 h-3.5" /> System Settings
                </Link>
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between px-3 py-2 text-slate-300 hover:text-slate-100 hover:bg-slate-800/60 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5" /> Public Site
                  </span>
                </a>
                <div className="my-1 border-t border-slate-800"></div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}