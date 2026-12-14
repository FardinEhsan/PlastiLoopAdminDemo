import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Check, X, Inbox, SearchX } from 'lucide-react';
import { PageHeader, SearchBox, Badge, Button, EmptyState, ErrorState, Loading } from '../components/ui';
import ReviewDialog from '../components/ReviewDialog';
import { useApi } from '../useApi';
import { api } from '../services';
import { fmtDate, cap } from '../utils/format';

const TABS = ['all', 'pending', 'approved', 'rejected'];

export default function Requests() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams(); // the selected tab is kept in the URL (?status=pending)
  const status = TABS.includes(params.get('status')) ? params.get('status') : 'all';
  const [q, setQ] = useState('');
  const [review, setReview] = useState(null);    // { request, decision } while the confirmation dialog is open

  const { data: rows, error, loading, reload } = useApi(
    () => api.requests({ ...(status !== 'all' && { status }), ...(q.trim() && { search: q.trim() }) }),
    [status, q],
  );

  const actions = (r) => (
    <div className="flex flex-wrap gap-1.5">
      <Button size="sm" variant="secondary" onClick={() => navigate(`/requests/${r.id}`)}><Eye size={14} />View</Button>
      {r.status === 'pending' && <>
        <Button size="sm" onClick={() => setReview({ request: r, decision: 'approved' })}><Check size={14} />Approve</Button>
        <Button size="sm" variant="ghost" onClick={() => setReview({ request: r, decision: 'rejected' })}><X size={14} />Reject</Button>
      </>}
    </div>
  );

  let content;
  if (error) content = <ErrorState message={error} onRetry={reload} />;
  else if (loading && !rows) content = <Loading />;
  else if (rows.length === 0) {
    const filtering = status !== 'all' || q.trim();
    content = filtering
      ? <EmptyState icon={SearchX} title="No matching requests" text="Try a different status or search term." />
      : <EmptyState icon={Inbox} title="No pickup requests yet" text="When residents submit plastic pickup requests, they will appear here for you to review." />;
  } else {
    content = (
      <>
        {/* Wide screens: table */}
        <div className="hidden overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500">
              <tr><th className="px-4 py-3">Request</th><th className="px-4 py-3">Resident</th><th className="px-4 py-3">Material</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50/60">
                  <td className="px-4 py-3 font-medium"><Link to={`/requests/${r.id}`} className="text-gray-900 hover:text-brand-700 hover:underline">#{r.id}</Link></td>
                  <td className="px-4 py-3">{r.resident_name}</td>
                  <td className="px-4 py-3">{r.material_type}</td>
                  <td className="px-4 py-3">{r.estimated_kg} kg</td>
                  <td className="px-4 py-3 text-gray-500">{fmtDate(r.created_at)}</td>
                  <td className="px-4 py-3"><Badge status={r.status} /></td>
                  <td className="px-4 py-3">{actions(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Phones: one card per request */}
        <ul className="space-y-3 md:hidden">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div><Link to={`/requests/${r.id}`} className="font-semibold text-gray-900">#{r.id} · {r.resident_name}</Link><p className="mt-0.5 text-sm text-gray-600">{r.material_type} · {r.estimated_kg} kg</p></div>
                <Badge status={r.status} />
              </div>
              <p className="mt-2 text-xs text-gray-500">Submitted {fmtDate(r.created_at)}</p>
              <div className="mt-3">{actions(r)}</div>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Resident requests" subtitle="Approve or reject plastic pickup requests from residents">
        <SearchBox value={q} onChange={setQ} placeholder="Search requests" />
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button key={t} onClick={() => setParams(t === 'all' ? {} : { status: t })}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${status === t ? 'bg-brand-700 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-100'}`}>{cap(t)}</button>
        ))}
      </div>
      {content}
      {review && <ReviewDialog {...review} onClose={() => setReview(null)} onDone={reload} />}
    </>
  );
}
