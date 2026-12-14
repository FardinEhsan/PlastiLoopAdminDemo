import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X, SearchX } from 'lucide-react';
import { PageHeader, Card, Badge, Button, Field, EmptyState, ErrorState, Loading } from '../components/ui';
import ReviewDialog from '../components/ReviewDialog';
import { useApi } from '../useApi';
import { api } from '../services';
import { fmtDateTime } from '../utils/format';

export default function RequestDetails() {
  const { id } = useParams();
  const { data: r, error, errorStatus, loading, reload } = useApi(() => api.request(id), [id]);
  const [decision, setDecision] = useState(null); // 'approved' | 'rejected' while the confirmation dialog is open

  const back = <Link to="/requests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft size={16} />Back to requests</Link>;

  if (errorStatus === 404) return <>{back}<EmptyState icon={SearchX} title="Request not found" text={`There is no pickup request with the number ${id}.`} /></>;
  if (error) return <>{back}<ErrorState message={error} onRetry={reload} /></>;
  if (!r) return <>{back}<Loading /></>;

  return (
    <>
      {back}
      <PageHeader title={`Request #${r.id}`} subtitle={`Submitted ${fmtDateTime(r.created_at)}`}>
        {r.status === 'pending' && (
          <div className="flex gap-2">
            <Button variant="danger" onClick={() => setDecision('rejected')}><X size={16} />Reject</Button>
            <Button onClick={() => setDecision('approved')}><Check size={16} />Approve</Button>
          </div>
        )}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Request information" className="lg:col-span-2">
          <dl className="grid gap-5 sm:grid-cols-2">
            <Field label="Request ID">#{r.id}</Field>
            <Field label="Current status"><Badge status={r.status} /></Field>
            <Field label="Material type">{r.material_type}</Field>
            <Field label="Estimated quantity">{r.estimated_kg} kg</Field>
            <Field label="Submission date">{fmtDateTime(r.created_at)}</Field>
            <Field label="Notes">{r.notes || 'No notes'}</Field>
            <div className="sm:col-span-2"><Field label="Pickup address">{r.pickup_address}</Field></div>
          </dl>
        </Card>

        <div className="space-y-6">
          <Card title="Resident">
            <dl className="space-y-4">
              <Field label="Name">{r.resident_name}</Field>
              <Field label="Email">{r.resident_email}</Field>
              <Field label="Phone">{r.resident_phone}</Field>
            </dl>
          </Card>
          {r.status !== 'pending' && (
            <Card title="Review outcome">
              <p className="text-sm text-gray-600">
                This request was <span className="font-medium text-gray-900">{r.status}</span>
                {r.reviewed_at ? ` on ${fmtDateTime(r.reviewed_at)}` : ''}{r.reviewed_by_name ? ` by ${r.reviewed_by_name}` : ''}. The decision cannot be changed.
              </p>
            </Card>
          )}
        </div>
      </div>
      {decision && <ReviewDialog request={r} decision={decision} onClose={() => setDecision(null)} onDone={reload} />}
    </>
  );
}
