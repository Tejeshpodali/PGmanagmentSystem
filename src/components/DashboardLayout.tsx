import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import { logout } from "../store/authSlice";
import { 
  LayoutDashboard, 
  BedDouble, 
  Users, 
  KeyRound, 
  CreditCard, 
  AlertOctagon, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Home
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const isAdmin = user?.role === "ADMIN";

  const adminLinks = [
    { name: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Rooms", path: "/admin/rooms", icon: BedDouble },
    { name: "Customers", path: "/admin/customers", icon: Users },
    { name: "Allocations", path: "/admin/allocations", icon: KeyRound },
    { name: "Payments", path: "/admin/payments", icon: CreditCard },
    { name: "Complaints", path: "/admin/complaints", icon: AlertOctagon },
  ];

  const customerLinks = [
    { name: "Dashboard", path: "/customer/dashboard", icon: LayoutDashboard },
    { name: "My Payments", path: "/customer/payments", icon: CreditCard },
    { name: "My Complaints", path: "/customer/complaints", icon: AlertOctagon },
    { name: "Profile", path: "/customer/profile", icon: UserIcon },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  const getPageTitle = () => {
    const currentLink = links.find(l => l.path === location.pathname);
    return currentLink ? currentLink.name : "StayEase";
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-100 border-r border-slate-800">
        <div className="h-16 flex items-center px-6 gap-3 border-b border-slate-800 bg-slate-950">
          <Home className="h-6 w-6 text-indigo-400" />
          <span className="font-bold text-lg tracking-wider text-white">STAYEASE</span>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
          <div className="px-3 mb-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Main Menu</p>
          </div>
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                }`}
              >
                <Icon className="h-5 w-5" />
                {link.name}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3 mb-4 px-2">
            <img
              src={user?.profileImageUrl}
              alt={user?.name}
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full border border-slate-700 object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            {/* Sidebar */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-64 bg-slate-900 text-slate-100 z-50 flex flex-col md:hidden"
            >
              <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950">
                <div className="flex items-center gap-3">
                  <Home className="h-6 w-6 text-indigo-400" />
                  <span className="font-bold text-lg tracking-wider text-white">STAYEASE</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
                {links.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {link.name}
                    </Link>
                  );
                })}
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-950">
                <div className="flex items-center gap-3 mb-4 px-2">
                  <img
                    src={user?.profileImageUrl}
                    alt={user?.name}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full border border-slate-700 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate capitalize">{user?.role?.toLowerCase()}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight">{getPageTitle()}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-semibold text-slate-800">{user?.name}</span>
              <span className="text-xs font-medium text-indigo-600 capitalize">{user?.role?.toLowerCase()}</span>
            </div>
            <img
              src={user?.profileImageUrl}
              alt={user?.name}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full border border-slate-200 object-cover"
            />
          </div>
        </header>

        {/* Content Panel */}
        <main className="flex-1 overflow-y-auto p-6 max-w-7xl w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
