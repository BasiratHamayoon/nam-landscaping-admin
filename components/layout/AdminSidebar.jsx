// components/layout/AdminSidebar.jsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  Trees,
  Briefcase,
  MapPin,
  ClipboardList,
  ShoppingCart,
  MessageSquare,
  Settings,
  LogOut,
  Sparkles,
  X,
} from "lucide-react";
import { logoutAdmin } from "@/redux/actions/authActions";
import { selectUser } from "@/redux/slices/authSlice";
import { selectSidebarBadges, selectDashboard } from "@/redux/slices/dashboardSlice";

const navigation = [
  { name: "Executive Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Orders & Contracts", href: "/dashboard/orders", icon: ShoppingCart, badgeKey: "orders" },
  { name: "Consultations & Leads", href: "/dashboard/inquiries", icon: ClipboardList, badgeKey: "newInquiries" },
  { name: "Plant Catalog & Store", href: "/dashboard/products", icon: Trees, badgeKey: "products" },
  { name: "Services & Pillars", href: "/dashboard/services", icon: Briefcase },
  { name: "Operational Sectors", href: "/dashboard/areas", icon: MapPin },
  // { name: "WhatsApp Enquiries", href: "/dashboard/whatsapp", icon: MessageSquare },
  { name: "System Settings", href: "/dashboard/settings", icon: Settings },
];

export default function AdminSidebar({ mobileOpen = false, onCloseMobile }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  // Safe fallback-proof selector for sidebar badges
  const sidebarBadgesState = useSelector(selectSidebarBadges);
  const dashboardData = useSelector(selectDashboard);
  const sidebarBadges = sidebarBadgesState || dashboardData?.sidebarBadges || {};

  // Close mobile drawer on route navigation
  useEffect(() => {
    if (onCloseMobile) onCloseMobile();
  }, [pathname]);

  const handleLogout = async () => {
    await dispatch(logoutAdmin());
    router.replace("/login");
  };

  const getInitials = (name) => {
    if (!name) return "AD";
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Reusable Sidebar Body Content
  const SidebarBody = () => (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-20 items-center justify-between px-6 border-b border-slate-800/80">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md shadow-emerald-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-serif text-base font-bold tracking-tight text-white">
              The Maple
            </h1>
            <p className="text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
              Landscaping UAE
            </p>
          </div>
        </Link>

        {/* Close button on Mobile Drawer */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
          Workspace Navigation
        </p>
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const badgeValue = item.badgeKey ? sidebarBadges?.[item.badgeKey] : null;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 font-semibold shadow-sm border border-emerald-500/20"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={`h-4 w-4 transition ${
                    isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300"
                  }`}
                />
                <span>{item.name}</span>
              </div>
              {badgeValue ? (
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                    item.badgeKey === "newInquiries"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                      : "bg-slate-800 text-slate-300 border border-slate-700"
                  }`}
                >
                  {badgeValue}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Admin User Footer */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between rounded-xl bg-slate-900/80 p-3 border border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-9 w-9 rounded-full object-cover border border-emerald-500/30 flex-shrink-0"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white flex-shrink-0">
                {getInitials(user?.name)}
              </div>
            )}
            <div className="overflow-hidden min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user?.name || "Admin"}</p>
              <p className="truncate text-[10px] text-emerald-400">{user?.role || "Super Admin"}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition flex-shrink-0"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Persistent Sidebar (lg:flex) */}
      <aside className="hidden w-72 flex-col border-r border-slate-800 bg-slate-950/90 lg:flex backdrop-blur-md h-full flex-shrink-0">
        <SidebarBody />
      </aside>

      {/* 2. Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* 3. Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:hidden transform transition-transform duration-300 ease-in-out shadow-2xl border-r border-slate-800 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarBody />
      </div>
    </>
  );
}