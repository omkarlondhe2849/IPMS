import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Briefcase,
  FileText,
  CalendarClock,
  Award,
  Bell,
  Building2,
  PlusCircle,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
  ShieldAlert,
  Menu,
  X,
  RotateCcw,
  LogOut,
  GraduationCap,
  ClipboardCheck,
  CheckSquare,
} from 'lucide-react';
import { useIPMS } from '../../context/IPMSContext';

const PORTAL_NAV = {
  Student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/profile', label: 'Profile & Resume', icon: UserCheck },
    { to: '/student/opportunities', label: 'Opportunities', icon: Briefcase },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/interviews', label: 'Interviews', icon: CalendarClock },
    { to: '/student/offers', label: 'Offers', icon: Award },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
  ],
  Recruiter: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
    { to: '/recruiter/post-opening', label: 'Post Opening', icon: PlusCircle },
    { to: '/recruiter/applicants', label: 'Applicants', icon: Users },
    { to: '/recruiter/interviews', label: 'Interviews', icon: CalendarClock },
    { to: '/recruiter/offers', label: 'Offers', icon: Award },
  ],
  TPO: [
    { to: '/tpo/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tpo/verifications', label: 'Student Verification', icon: UserCheck },
    { to: '/tpo/companies', label: 'Company Approvals', icon: Building2 },
    { to: '/tpo/openings', label: 'Opening Approvals', icon: CheckSquare },
    { to: '/tpo/drives', label: 'Placement Drives', icon: CalendarDays },
    { to: '/tpo/applications', label: 'Applications & Offers', icon: ClipboardCheck },
    { to: '/tpo/reports', label: 'Reports', icon: BarChart3 },
  ],
  Admin: [
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
  ],
};

const ROLE_DEFAULT_ROUTES = {
  Student: '/student/dashboard',
  Recruiter: '/recruiter/dashboard',
  TPO: '/tpo/dashboard',
  Admin: '/admin/users',
};

export function PortalLayout({ role, title, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const {
    activeStudent,
    activeCompany,
    students,
    companies,
    notifications,
    switchDemoRole,
    setActiveStudentId,
    setActiveCompanyId,
    resetDemoData,
    logout,
  } = useIPMS();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileOpen]);

  const navItems = PORTAL_NAV[role] || [];
  const unreadCount =
    role === 'Student'
      ? notifications.filter((n) => n.userId === activeStudent?.id && !n.read).length
      : 0;

  const displayName =
    role === 'Student'
      ? activeStudent?.name
      : role === 'Recruiter'
      ? activeCompany?.contactName
      : role === 'TPO'
      ? 'Dr. Kavita Kulkarni'
      : 'Ramesh Deshpande';

  const displaySub =
    role === 'Student'
      ? `${activeStudent?.branch} • ${activeStudent?.prn}`
      : role === 'Recruiter'
      ? activeCompany?.name
      : role === 'TPO'
      ? 'Training & Placement Officer'
      : 'System Administrator';

  const initials = (displayName || role)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleRoleSwitch = async (nextRole) => {
    await switchDemoRole(nextRole);
    navigate(ROLE_DEFAULT_ROUTES[nextRole]);
    setMobileOpen(false);
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#002068] text-white select-none">
      <div className="h-[88px] px-5 flex items-center justify-between border-b border-blue-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-[#002068] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-lg font-bold text-white leading-tight">IPMS</p>
            <p className="text-xs text-blue-200 font-medium">{role} Portal</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="md:hidden p-1.5 rounded text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label={`${role} portal navigation`} className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-hide">
        {navItems.map((item) => {
          const Icon = item.icon;
          const showBadge = item.to === '/student/notifications' && unreadCount > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-white motion-safe:transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isActive
                    ? 'border border-white'
                    : 'border border-transparent hover:bg-blue-800'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {showBadge && (
                <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-white text-[#002068]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-blue-800 space-y-2 shrink-0">
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-white border border-blue-400/40 hover:bg-blue-800 motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Reset demo data</span>
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-white hover:bg-blue-800 motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#ebf3ff] font-['Hanken_Grotesk']">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:block fixed top-0 left-0 w-64 h-screen z-50">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[85vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Fixed Topbar */}
      <header className="fixed top-0 left-0 md:left-64 right-0 h-[88px] bg-white border-b border-gray-200 shadow-sm z-40 px-4 md:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden p-2 rounded-lg border border-[#E5E7EB] text-[#002068] hover:bg-[#EEF4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              {role} Portal
            </p>
            <h1 className="text-xl md:text-2xl font-bold text-[#002068] truncate">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Active persona switcher for Student / Recruiter */}
          {role === 'Student' && (
            <div className="hidden lg:flex items-center gap-1.5">
              <label htmlFor="topbar-student-select" className="text-xs font-semibold text-[#64748B]">
                Student:
              </label>
              <select
                id="topbar-student-select"
                value={activeStudent?.id}
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FF] px-2.5 py-1.5 text-xs font-semibold text-[#002068] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.branch} • {s.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'Recruiter' && (
            <div className="hidden lg:flex items-center gap-1.5">
              <label htmlFor="topbar-company-select" className="text-xs font-semibold text-[#64748B]">
                Company:
              </label>
              <select
                id="topbar-company-select"
                value={activeCompany?.id}
                onChange={(e) => setActiveCompanyId(e.target.value)}
                className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FF] px-2.5 py-1.5 text-xs font-semibold text-[#002068] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quick Demo Role Switcher */}
          <div className="hidden sm:flex items-center gap-1.5">
            <label htmlFor="topbar-role-select" className="text-xs font-semibold text-[#64748B]">
              Role:
            </label>
            <select
              id="topbar-role-select"
              value={role}
              onChange={(e) => handleRoleSwitch(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] bg-[#EEF4FF] px-2.5 py-1.5 text-xs font-semibold text-[#002068] focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="Student">Student</option>
              <option value="Recruiter">Recruiter</option>
              <option value="TPO">TPO</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          {role === 'Student' && (
            <button
              type="button"
              onClick={() => navigate('/student/notifications')}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative p-2 rounded-xl border border-[#E7EAF0] bg-white text-[#002068] hover:bg-[#EEF4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          <div className="flex items-center gap-2.5 pl-2 border-l border-[#E7EAF0]">
            <div className="w-10 h-10 rounded-[12px] bg-[#002068] text-white flex items-center justify-center text-sm font-bold shrink-0">
              {initials}
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-sm font-bold text-[#002068] truncate max-w-[140px]">
                {displayName}
              </p>
              <p className="text-xs text-[#64748B] truncate max-w-[160px]">
                {displaySub}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="md:ml-64 pt-[88px] min-h-screen">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
