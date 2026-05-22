'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Package, QrCode, Scan, Wrench, LogOut, Menu, X, FlaskConical
} from 'lucide-react';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/dashboard',  label: 'Dashboard',    icon: LayoutDashboard, adminOnly: true },
  { href: '/equipment',  label: 'Equipment',     icon: Package, adminOnly: false },
  { href: '/generate',   label: 'Generate Code', icon: QrCode, adminOnly: true },
  { href: '/scan',       label: 'Scanner',       icon: Scan, adminOnly: false },
  { href: '/repairs',    label: 'Repairs',       icon: Wrench, adminOnly: true },
];

export default function Navbar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); router.push('/login'); };
  const handleLogin = () => { router.push('/login'); };

  const isAdminUser = user?.role === 'admin';
  const visibleItems = NAV_ITEMS.filter(item => !item.adminOnly || isAdminUser);

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href={isAdminUser ? "/dashboard" : "/scan"} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
              <FlaskConical size={16} className="text-white" />
            </div>
            <span className="font-bold text-base text-white hidden sm:block">LabTrack</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {visibleItems.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link key={href} href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150
                    ${active
                      ? 'bg-blue-500/15 text-blue-400'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}>
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:block text-xs text-slate-500">
                  {user.username} <span className="text-slate-600">·</span> <span className="text-blue-400 capitalize">{user.role}</span>
                </span>
                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-150">
                  <LogOut size={14} />
                  <span className="hidden sm:block">Logout</span>
                </button>
              </>
            ) : (
              <button onClick={handleLogin}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm bg-blue-600 text-white font-medium hover:bg-blue-500 transition-all">
                Sign In
              </button>
            )}
            {/* Mobile toggle */}
            <button onClick={() => setOpen(o => !o)}
              className="md:hidden p-1.5 text-slate-400 hover:text-white">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/5 px-4 py-3 flex flex-col gap-1">
          {visibleItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${active
                    ? 'bg-blue-500/15 text-blue-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}>
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
}
