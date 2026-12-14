import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, LogOut, Menu, Recycle } from 'lucide-react';
import { Avatar } from './ui';
import { useAuth } from '../auth';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/requests', label: 'Pickup Requests', icon: ClipboardList },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { pathname } = useLocation();
  const title = pathname.startsWith('/requests') ? 'Pickup Requests' : 'Dashboard';
  const link = ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-white/15 text-white' : 'text-brand-100 hover:bg-white/10'}`;

  return (
    <div className="min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 p-4 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8 flex items-center gap-2.5 px-2 pt-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-white"><Recycle size={20} /></span>
          <div><p className="font-bold leading-none text-white">PlastiLoop</p><p className="mt-1 text-xs text-brand-200">Admin console</p></div>
        </div>
        <nav className="flex-1 space-y-1">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={link} onClick={() => setOpen(false)}><n.icon size={18} />{n.label}</NavLink>)}
        </nav>
        <button onClick={logout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-brand-100 hover:bg-white/10"><LogOut size={18} />Logout</button>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/90 px-4 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 hover:bg-gray-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <div className="ml-auto flex items-center gap-2.5">
            <Avatar name={admin.name} />
            <span className="hidden text-sm sm:block"><span className="block max-w-[14rem] truncate font-medium leading-tight">{admin.email}</span><span className="text-xs text-gray-500">Administrator</span></span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8"><Outlet /></main>
      </div>
    </div>
  );
}
