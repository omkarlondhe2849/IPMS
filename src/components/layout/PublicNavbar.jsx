import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export function PublicNavbar() {
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Home & Sign In' },
    { to: '/register', label: 'Student Registration' },
    { to: '/forgot-password', label: 'Reset Access' },
  ];

  return (
    <header className="sticky top-0 h-20 bg-[#F8F9FF] border-b border-[#C4C5D5] z-50">
      <div className="max-w-7xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] rounded-lg px-1 py-1"
        >
          <div className="w-10 h-10 rounded-xl bg-[#002068] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-bold text-[#002068] tracking-tight">
              IPMS Portal
            </span>
            <span className="block text-xs font-medium text-[#64748B]">
              B.Tech Computer Engineering Cell
            </span>
          </div>
        </Link>

        <nav aria-label="Public navigation" className="hidden md:flex items-center gap-6">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-[18px] font-semibold text-[#052A90] px-2 py-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3] ${
                  active ? 'underline underline-offset-8 decoration-2' : 'hover:text-[#002068]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/register"
            className="text-sm font-semibold text-[#052A90] px-3 py-1.5 rounded border border-[#C4C5D5] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0037b3]"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
