import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Search, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { cap, initials } from '../utils/format';

// ---- Toast messages shown after an action ----
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setItems((i) => [...i, { id, message, type }]);
    setTimeout(() => setItems((i) => i.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2" role="status">
        {items.map((t) => (
          <div key={t.id} className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
            {t.type === 'error' ? <AlertCircle size={16} className="text-red-400" /> : <CheckCircle2 size={16} className="text-emerald-400" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ---- Basic building blocks ----
const variants = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800',
  secondary: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-gray-600 hover:bg-gray-100',
};
export const Button = ({ variant = 'primary', size = 'md', className = '', ...p }) => (
  <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'} ${variants[variant]} ${className}`} />
);

export const Card = ({ title, action, children, className = '' }) => (
  <section className={`rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}>
    {title && <header className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5"><h2 className="text-sm font-semibold text-gray-900">{title}</h2>{action}</header>}
    <div className="p-5">{children}</div>
  </section>
);

export function StatCard({ icon: Icon, label, value, hint, accent, to }) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${accent ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-700'}`}><Icon size={18} /></span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </>
  );
  const cls = 'block rounded-xl border border-gray-200 bg-white p-5 shadow-sm';
  return to ? <Link to={to} className={`${cls} hover:border-brand-200`}>{body}</Link> : <div className={cls}>{body}</div>;
}

const toneCls = { approved: 'bg-brand-50 text-brand-700 ring-brand-200', pending: 'bg-amber-50 text-amber-700 ring-amber-200', rejected: 'bg-red-50 text-red-700 ring-red-200' };
export const Badge = ({ status }) => <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneCls[status]}`}>{cap(status)}</span>;

export const Avatar = ({ name }) => <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">{initials(name)}</span>;

export function Modal({ title, onClose, children, footer }) {
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-gray-900/40 p-4" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-xl bg-white shadow-xl" onMouseDown={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4"><h3 className="font-semibold text-gray-900">{title}</h3><button onClick={onClose} aria-label="Close" className="rounded p-1 text-gray-400 hover:bg-gray-100"><X size={18} /></button></header>
        <div className="p-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

export const Field = ({ label, children }) => <div><dt className="text-xs text-gray-500">{label}</dt><dd className="mt-0.5 break-words text-sm font-medium text-gray-900">{children}</dd></div>;

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-xl font-bold tracking-tight text-gray-900">{title}</h1>{subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}</div>{children}
  </div>
);

export const SearchBox = ({ value, onChange, placeholder }) => (
  <label className="relative block w-full sm:w-64">
    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm" />
  </label>
);

// ---- Loading, empty and error states ----
export const Loading = () => <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500"><Loader2 size={18} className="animate-spin" />Loading…</div>;

export const EmptyState = ({ icon: Icon, title, text }) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon size={22} /></span>
    <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-gray-500">{text}</p>
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
    <AlertCircle className="text-red-500" />
    <p className="mt-3 text-sm text-red-800">{message}</p>
    <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>Try again</Button>
  </div>
);
