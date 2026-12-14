import { useState } from 'react';
import { Modal, Button, useToast } from './ui';
import { api } from '../services';

// Asks for confirmation, then approves or rejects a request. Used by the list page and the details page.
export default function ReviewDialog({ request, decision, onClose, onDone }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const approving = decision === 'approved';

  async function confirm() {
    setBusy(true);
    try {
      await api.review(request.id, decision);
      toast(`Request #${request.id} ${decision}`);
    } catch (err) {
      toast(err.message, 'error');
    }
    onDone(); // tell the page to reload its data
    onClose();
  }

  return (
    <Modal
      title={approving ? 'Approve this request?' : 'Reject this request?'}
      onClose={busy ? () => {} : onClose}
      footer={<>
        <Button variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button variant={approving ? 'primary' : 'danger'} disabled={busy} onClick={confirm}>{busy ? 'Saving…' : approving ? 'Approve request' : 'Reject request'}</Button>
      </>}
    >
      <p className="text-sm text-gray-600">
        Request #{request.id} from <span className="font-medium text-gray-900">{request.resident_name}</span> will be marked as {decision}. This cannot be changed afterwards.
      </p>
    </Modal>
  );
}
