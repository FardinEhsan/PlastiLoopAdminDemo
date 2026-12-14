import { Link } from 'react-router-dom';
import { Users, ClipboardList, Clock, CheckCircle2, Inbox } from 'lucide-react';
import { Card, StatCard, EmptyState, ErrorState, Loading, PageHeader } from '../components/ui';
import { useApi } from '../useApi';
import { api } from '../services';
import { fmtDate } from '../utils/format';

export default function Dashboard() {
  const { data, error, loading, reload } = useApi(api.stats);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) return <Loading />;
  const { counts, residents, waiting } = data;

  return (
    <>
      <PageHeader title="Overview" subtitle="A summary of pickup request activity on PlastiLoop" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Registered users" value={residents} hint="Residents on the platform" />
        <StatCard icon={ClipboardList} label="Total pickup requests" value={counts.total} hint="All statuses" to="/requests" />
        <StatCard icon={Clock} accent label="Pending requests" value={counts.pending} hint="Waiting for a decision" to="/requests?status=pending" />
        <StatCard icon={CheckCircle2} label="Approved requests" value={counts.approved} hint="Accepted for pickup" to="/requests?status=approved" />
      </div>

      <div className="mt-6">
        {counts.total === 0 ? (
          <EmptyState icon={Inbox} title="No pickup requests yet" text="When residents submit plastic pickup requests, they will appear here for you to review." />
        ) : (
          <Card title="Waiting longest for review" action={<Link to="/requests?status=pending" className="text-sm font-medium text-brand-700 hover:underline">View pending</Link>}>
            {waiting.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500">All caught up. No requests are waiting for review.</p>
            ) : (
              <div className="-mx-5 -my-5 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm"><tbody className="divide-y divide-gray-100">
                  {waiting.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50/60">
                      <td className="px-5 py-3 font-medium"><Link to={`/requests/${r.id}`} className="text-gray-900 hover:text-brand-700 hover:underline">#{r.id}</Link></td>
                      <td className="px-3 py-3">{r.resident_name}</td>
                      <td className="px-3 py-3 text-gray-600">{r.material_type} · {r.estimated_kg} kg</td>
                      <td className="px-5 py-3 text-gray-500">{fmtDate(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody></table>
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
